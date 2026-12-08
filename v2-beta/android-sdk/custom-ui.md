---
outline: deep
---

# Tùy biến giao diện

> **Beta · Staging:** Áp dụng cho Android SDK `2.0.0` trên môi trường `VBotEnvironment.STAGING`. Tắt giao diện mặc định để ứng dụng tự xây dựng UI bằng Compose hoặc XML.

Hướng dẫn tắt toàn bộ màn hình mặc định của VBot SDK để ứng dụng tự xây dựng giao diện (Custom UI) trên Android, kết hợp `VBotClient` cho cuộc gọi tổng đài và `VBotPhoneMeet.from(client)` cho gọi 1-1, Cuộc gọi nhóm và Phòng họp.

::: info Phiên bản áp dụng
Tài liệu này áp dụng cho `v2.0.0` với module `com.github.VBotDevTeam:VBotPhoneSDKAndroid-Meet:2.0.0` (`minSdk 24`). Nếu chỉ tích hợp thoại tổng đài với `VBotPhoneSDKAndroid-Public:2.0.0`, ứng dụng chỉ cần dùng `VBotClient` + `ClientListener`.
:::

## 1. Phân tách API khi bật Custom UI

Khi bật Custom UI, SDK vẫn xử lý toàn bộ vòng đời kết nối, âm thanh, video và thông báo đẩy cuộc gọi đến, nhưng **không tự mở bất kỳ màn hình UI nào của thư viện**:

| Luồng nghiệp vụ | API điều khiển & quan sát chính | Hành vi khi bật Custom UI |
| --- | --- | --- |
| **Cuộc gọi tổng đài (Hotline)** | `VBotClient` + `ClientListener` (`onIncomingCall`, `onCallState`) | **Không tạo `CallSession`.** Toàn bộ cuộc gọi tổng đài được nhận và điều khiển trực tiếp qua `VBotClient` (`answerCall`, `declineCall`, `endCall`, `setMuted`, `setSpeakerEnabled`, `sendDTMF`, `getDuration`, `callerName`). `openActiveCallUI(...)` trả về `false`. |
| **Gọi 1-1 / Cuộc gọi nhóm** | `VBotPhoneMeet.from(client)` → `CallSession` (và `MeetingRoom` khi chuyển sang Cuộc gọi nhóm) | SDK vẫn hiển thị thông báo cuộc gọi đến ở thanh trạng thái (tắt `fullScreenIntent`), bỏ qua màn hình đến/trong cuộc gọi của thư viện và phát `CallSession` qua `incomingCallSessionFlow` / `activeCallSessionFlow`. |
| **Phòng họp (Meeting)** | `VBotPhoneMeet.from(client)` → `MeetingRoom` | Bỏ qua màn hình chuẩn bị (PreJoin) và màn hình phòng họp mặc định. Nếu gọi `createMeeting` với `showPreJoin = true` khi đang tắt UI, SDK tự bỏ qua bước PreJoin và trả `roomCode` ngay. |

::: tip Đồng bộ hai chiều giữa `VBotClient` và `CallSession` / `MeetingRoom`
Bạn vẫn có thể gọi các hàm điều khiển trên `VBotClient` (`answerCall()`, `declineCall()`, `endCall()`, `setMuted()`, `setSpeakerEnabled()`, `leaveMeeting()`, `endMeetingForAll()`). SDK tự đồng bộ xuống phiên đang hoạt động trên `CallSession` / `MeetingRoom`, đồng thời vẫn kích hoạt callback trên `ClientListener`.
:::

## 2. Kích hoạt chế độ Custom UI

Bạn có thể tắt giao diện mặc định ở mức **toàn cục** khi khởi tạo SDK hoặc **theo từng phiên gọi/họp**.

### Bật toàn cục qua `VBotConfig`

Đặt `useCustomUI = true` trong `VBotConfig`:

::: code-group

```kotlin [Kotlin]
val config = VBotConfig(
    environment = VBotEnvironment.STAGING,
    customBaseUrl = null,
    enableMeet = true,
    useCustomUI = true
)

val client = VBotClient(applicationContext)
if (!client.isSetup()) {
    client.setup(config)
}
```

```java [Java]
VBotConfig config = new VBotConfig(
        VBotEnvironment.STAGING,
        null, // customBaseUrl
        true, // enableMeet
        true  // useCustomUI
);

VBotClient client = new VBotClient(getApplicationContext());
if (!client.isSetup()) {
    client.setup(config);
}
```

:::

### Bật theo từng phiên gọi hoặc phòng họp (`presentUI = false`)

Nếu ứng dụng dùng UI mặc định của SDK ở hầu hết màn hình nhưng muốn tự dựng UI cho một luồng riêng, hãy giữ `useCustomUI = false` và truyền `presentUI = false` vào `VBotCallOptions`, `VBotMeetingOptions` hoặc `VBotGuestOptions`:

```kotlin
// Gọi 1-1 không mở màn hình SDK
client.startCall(
    context,
    VBotCallOptions(
        externalUserId = "ext_user_02",
        callerName = "Nguyễn Văn A",
        video = true,
        presentUI = false
    )
) { _, error ->
    if (error != null) {
        // Xử lý error.code / error.message
    }
}

// Tạo phòng họp và tham gia không mở PreJoin hay màn hình phòng họp SDK
client.createMeeting(
    context,
    VBotMeetingOptions(
        title = "Họp dự án",
        showPreJoin = true, // Tự động bỏ qua PreJoin khi presentUI = false
        presentUI = false
    )
) { roomCode, error ->
    // roomCode trả về ngay khi khởi tạo thành công
}
```

Với Java, sử dụng `Builder` tương ứng (ví dụ `VBotCallOptions.builder().externalUserId("ext_user_02").presentUI(false).build()`).

## 3. Cấu hình AndroidManifest & `onNewIntent` cho thông báo cuộc gọi đến

Khi `useCustomUI = true`, SDK vẫn tạo thông báo đẩy cuộc gọi đến kèm nút nghe / từ chối trực tiếp, nhưng chuyển hướng về launcher `Activity` của ứng dụng thay vì mở màn hình nội bộ của thư viện.

Để xử lý mượt cả khi ứng dụng khởi động nóng (warm start), đặt `android:launchMode="singleTop"` cho launcher `Activity` trong `AndroidManifest.xml` và chuyển tiếp `intent` mới trong `onNewIntent`:

```xml
<activity
    android:name=".MainActivity"
    android:exported="true"
    android:launchMode="singleTop">
    <intent-filter>
        <action android:name="android.intent.action.MAIN" />
        <category android:name="android.intent.category.LAUNCHER" />
    </intent-filter>
</activity>
```

```kotlin
override fun onNewIntent(intent: Intent) {
    super.onNewIntent(intent)
    setIntent(intent)
}
```

Sau khi người dùng bấm nút nghe trên thông báo hoặc từ giao diện tự dựng gọi `session.accept()` (hoặc `client.answerCall()`), ứng dụng chỉ cần quan sát `VBotPhoneMeet.from(client)` để cập nhật UI tương ứng.

## 4. Truy cập phiên gọi & phòng họp qua `VBotPhoneMeet`

Import facade `com.vpmedia.sdkvbot.meet.VBotPhoneMeet` từ module `VBotPhoneSDKAndroid-Meet`. Luôn kiểm tra `VBotPhoneMeet.isSupported(client)` (hoặc `client.isMeetAvailable()`) trước khi truy xuất trong trường hợp ứng dụng có cấu hình tắt tính năng gọi video/phòng họp:

| Thành phần (`VBotPhoneMeet`) | Kiểu dữ liệu | Mô tả |
| --- | --- | --- |
| `VBotPhoneMeet.isSupported(client)` | `Boolean` | Kiểm tra `VBotClient` đã có sẵn module Meet và đã kết nối thành công tính năng gọi 1-1/nhóm & phòng họp. |
| `VBotPhoneMeet.from(client)` | `VBotPhoneMeet` | Trả về facade `VBotPhoneMeet` gắn với instance `VBotClient` hiện tại. |
| `activeCallSession` | `CallSession?` | Phiên gọi 1-1 / Cuộc gọi nhóm đang hoạt động tại thời điểm hiện tại. |
| `activeCallSessionFlow` | `StateFlow<CallSession?>` | Luồng trạng thái phát khi có phiên gọi mới, thay đổi hoặc kết thúc (`null`). |
| `incomingCallSessionFlow` | `SharedFlow<CallSession>` | Luồng sự kiện phát ngay khi có cuộc gọi 1-1 hoặc lời mời Cuộc gọi nhóm đến đang đổ chuông. |
| `activeMeetingRoom` | `MeetingRoom?` | Phiên **Phòng họp** độc lập đang hoạt động (chỉ áp dụng cho `createMeeting`, `joinMeeting`, `joinAsGuest`). Với **Cuộc gọi nhóm** sau khi thêm người từ gọi 1-1, hãy đọc `activeCallSession?.meetingRoom`. |
| `activeMeetingRoomFlow` | `StateFlow<MeetingRoom?>` | Luồng trạng thái phát khi tham gia hoặc rời một **Phòng họp** độc lập (`createMeeting`, `joinMeeting`, `joinAsGuest`). |
| `meetClient` | `VBotMeetClient?` | Client phiên gọi/phòng họp ở cấp phiên đăng nhập (trả về `null` nếu chưa kết nối). |

::: warning Tránh trùng tên `CallState`
`com.vpmedia.sdkvbot.en.CallState` dùng cho cuộc gọi tổng đài trên `ClientListener.onCallState`, trong khi `vn.vbot.meet.core.call.CallState` dùng cho `CallSession.state`. Khi import cả hai trong cùng một file Kotlin, hãy đặt alias:

```kotlin
import com.vpmedia.sdkvbot.en.CallState as HotlineCallState
import vn.vbot.meet.core.call.CallState as MeetCallState
```
:::

## 5. Tham chiếu `CallSession` (Gọi 1-1 & Cuộc gọi nhóm)

`vn.vbot.meet.core.call.CallSession` quản lý toàn bộ trạng thái và thao tác cho cuộc gọi 1-1 cũng như quá trình thêm người sang **Cuộc gọi nhóm**.

### Vòng đời trạng thái phiên gọi (`CallState`)

```text
IDLE ──▶ CALLING / DIALING (gọi đi) ──▶ CONNECTING ──▶ CONNECTED ──▶ ENDED
 │                                                      │    ▲
 └──▶ RINGING (cuộc gọi đến) ───────────────────────────┘    │
                                                         RECONNECTING
  Khi mời thêm người trong cuộc gọi 1-1:
  CONNECTED ──▶ UPGRADING ("Đang chuyển sang cuộc gọi nhóm...") ──▶ ESCALATED ──▶ ENDED
```

### Thuộc tính & `StateFlow` công khai

| Thành phần | Kiểu dữ liệu | Ý nghĩa |
| --- | --- | --- |
| `id` | `String` | Định danh phiên cục bộ ổn định cho UI list/key. |
| `direction` | `CallDirection` | Hướng cuộc gọi (`CallDirection.INCOMING`, `CallDirection.OUTGOING`). |
| `callId` | `StateFlow<String>` | Mã định danh cuộc gọi từ hệ thống. |
| `state` | `StateFlow<CallState>` | Trạng thái phiên: `IDLE`, `CALLING`, `DIALING`, `RINGING`, `CONNECTING`, `CONNECTED`, `RECONNECTING`, `UPGRADING`, `ESCALATED`, `ENDED`. |
| `callerName` | `StateFlow<String?>` | Tên hiển thị của người gọi / đối phương. |
| `peerUserId` | `StateFlow<String?>` | ID thành viên VBot phía đối phương (nếu có). |
| `fromExternalUserId`, `toExternalUserId` | `StateFlow<String?>` | Định danh người dùng hệ thống đối tác (external ID) hai đầu cuộc gọi. |
| `video` | `StateFlow<Boolean>` | `true` nếu cuộc gọi có video, `false` nếu chỉ thoại. |
| `roomName`, `meetingId` | `StateFlow<String?>` | Mã/ID phiên Cuộc gọi nhóm sau khi nâng cấp (từ trạng thái `UPGRADING` trở đi). |
| `connectionQuality` | `StateFlow<VBotConnectionQuality>` | Chất lượng mạng hiện tại (`EXCELLENT`, `GOOD`, `POOR`, `LOST`, `UNKNOWN`). |
| `isMicEnabled` | `StateFlow<Boolean>` | Trạng thái bật/tắt micro cục bộ. |
| `isCameraEnabled` | `StateFlow<Boolean>` | Trạng thái bật/tắt camera cục bộ. |
| `isFrontCamera` | `StateFlow<Boolean>` | `true` nếu đang dùng camera trước. |
| `isSpeakerEnabled` | `StateFlow<Boolean>` | `true` nếu đang phát ra loa ngoài. |
| `isScreenShareEnabled` | `StateFlow<Boolean>` | Trạng thái chia sẻ màn hình (chỉ khả dụng khi đã sang Cuộc gọi nhóm). |
| `shouldPresentGroupCallUi` | `StateFlow<Boolean>` | Mặc định là `true` khi hiển thị giao diện Cuộc gọi nhóm (chỉ `false` khi vẫn ở chế độ gọi 1-1). Luôn kiểm tra đồng thời với `state == CallState.ESCALATED` (hoặc `meetingRoom != null`) khi hiển thị giao diện **Cuộc gọi nhóm**, và với `state == CallState.UPGRADING` khi hiển thị `"Đang chuyển sang cuộc gọi nhóm..."`. |
| `meetingRoom` | `StateFlow<MeetingRoom?>` | Khác `null` khi cuộc gọi đã chuyển sang Cuộc gọi nhóm để đọc danh sách thành viên (`remoteParticipants`) và thao tác nhóm. |
| `callStartedAtMillis` | `StateFlow<Long?>` | Mốc thời gian bắt đầu kết nối (ms) để hiển thị bộ đếm thời lượng. |
| `error` | `StateFlow<VBotMeetException?>` | Lỗi gần nhất của phiên gọi (nếu có). |
| `events` | `SharedFlow<CallSessionEvent>` | Luồng sự kiện vòng đời phiên gọi. |

### Phương thức điều khiển

| Phương thức | Mô tả |
| --- | --- |
| `suspend fun accept()` | Chấp nhận cuộc gọi đến (hoặc lời mời tham gia Cuộc gọi nhóm). |
| `suspend fun reject(reason: String? = null)` | Từ chối cuộc gọi đến. |
| `fun cancel()` | Hủy cuộc gọi đi khi chưa bắt máy. |
| `suspend fun hangup()` | Rời hoặc kết thúc cuộc gọi hiện tại. |
| `suspend fun endForAll()` | Kết thúc cuộc gọi cho tất cả người tham gia. |
| `suspend fun setMicrophoneEnabled(enabled: Boolean? = null): Boolean` | Bật/tắt micro (truyền `null` để đảo trạng thái) và trả về trạng thái mới. |
| `suspend fun setCameraEnabled(enabled: Boolean? = null): Boolean` | Bật/tắt camera (truyền `null` để đảo trạng thái) và trả về trạng thái mới. |
| `suspend fun switchCamera()` | Chuyển đổi giữa camera trước và camera sau. |
| `fun setSpeakerEnabled(enabled: Boolean? = null): Boolean` | Bật/tắt loa ngoài (truyền `null` để đảo trạng thái). |
| `suspend fun setScreenShareEnabled(enabled: Boolean, permissionData: Intent? = null): Boolean` | Bật/tắt chia sẻ màn hình (chỉ áp dụng khi đã sang Cuộc gọi nhóm; cần truyền `Intent` xin quyền ghi màn hình của Android). |
| `fun inviteParticipant(userId: String? = null, externalUserId: String? = null)` | Mời thêm người vào cuộc gọi hiện tại (tự động chuyển sang **Cuộc gọi nhóm**). |
| `fun addObserver(handler: (CallSessionEvent) -> Unit): () -> Unit` | Đăng ký lắng nghe sự kiện và trả về hàm hủy đăng ký. |

::: info Xử lý khi mời thêm người vào cuộc gọi 1-1
Khi đang gọi 1-1 và gọi `inviteParticipant(...)` (hoặc nhận thông báo đối phương vừa mời thêm người), `CallSession.state` lần lượt chuyển qua `UPGRADING` → `ESCALATED`, `shouldPresentGroupCallUi` mang giá trị `true` và `meetingRoom` có giá trị khác `null`. Trong giao diện tự dựng, hãy giữ thống nhất ngữ cảnh **Cuộc gọi nhóm** (`"Cuộc gọi nhóm"`, `"Đang chuyển sang cuộc gọi nhóm..."`, `"Trong cuộc gọi"`, `"Rời cuộc gọi"`, `"Kết thúc cuộc gọi"`) và không hiển thị thuật ngữ phòng họp ở luồng này.
:::

## 6. Tham chiếu `MeetingRoom` (Phòng họp & Thành viên nhóm)

`vn.vbot.meet.core.meeting.MeetingRoom` đại diện cho phiên Phòng họp (khi gọi `createMeeting` / `joinMeeting` / `joinAsGuest`) hoặc phiên sau khi cuộc gọi 1-1 đã chuyển sang **Cuộc gọi nhóm** (`callSession.meetingRoom`).

### Thuộc tính & `StateFlow` công khai

| Thành phần | Kiểu dữ liệu | Ý nghĩa |
| --- | --- | --- |
| `meetingId`, `roomName` | `StateFlow<String>`, `StateFlow<String?>` | Mã định danh và mã/tên phòng của cuộc họp. |
| `meeting` | `Meeting?` | Thông tin chi tiết phiên họp hiện tại (từ `state.value.meeting`). |
| `identity`, `displayName` | `StateFlow<String?>` | Định danh và tên hiển thị của bản thân trong phiên. |
| `isConnected` | `StateFlow<Boolean>` | Đã kết nối hoàn tất vào phiên hay chưa. |
| `isGuest`, `isHost` | `StateFlow<Boolean>` | Phân biệt khách mời / người chủ trì phiên họp. |
| `isChatMuted` | `StateFlow<Boolean>` | Trạng thái khóa/mở nhắn tin của phiên. |
| `waitingRoomStatus` | `StateFlow<WaitingRoomStatus>` | Trạng thái phòng chờ (`IDLE`, `KNOCKING`, `ADMITTED`, `REJECTED`, `TIMEOUT`, `CANCELLED`, `ERROR`). |
| `remoteParticipants` | `StateFlow<List<MeetingParticipantInfo>>` | Danh sách thành viên từ xa (`id`, `identity`, `name`, `isLocal`, `isSpeaking`, `isMicEnabled`, `isCameraEnabled`, `isScreenShareEnabled`). |
| `activeSpeakers` | `StateFlow<List<MeetingParticipantInfo>>` | Danh sách thành viên đang phát biểu. |
| `localConnectionQuality` | `StateFlow<VBotConnectionQuality>` | Chất lượng kết nối cục bộ. |
| `isMicEnabled`, `isCameraEnabled`, `isScreenShareEnabled`, `isSpeakerEnabled` | `StateFlow<Boolean>` | Trạng thái micro, camera, chia sẻ màn hình và loa ngoài cục bộ. |
| `availableAudioRoutes`, `selectedAudioRoute` | `StateFlow<List<AudioRouteInfo>>`, `StateFlow<AudioRouteInfo?>` | Danh sách thiết bị âm thanh khả dụng và thiết bị đang chọn (tai nghe, loa ngoài, Bluetooth...). |
| `captionLang`, `captionSegments` | `StateFlow<String>`, `StateFlow<List<RawCaptionSegment>>` | Ngôn ngữ phụ đề đang chọn và các đoạn phụ đề thời gian thực. |
| `pendingKnocks` | `StateFlow<List<KnockRequest>>` | Danh sách yêu cầu xin vào phòng chờ chủ trì duyệt. |
| `chat`, `captions` | `MeetingChatFacade`, `MeetingCaptionsFacade` | Bộ API quản lý tin nhắn và phụ đề trong phiên. |
| `events` | `SharedFlow<MeetingRoomEvent>` | Luồng sự kiện thời gian thực trong phòng. |

### Phương thức điều khiển

| Phương thức | Mô tả |
| --- | --- |
| `suspend fun setMicrophoneEnabled(enabled: Boolean)` | Bật/tắt micro cục bộ. |
| `suspend fun setCameraEnabled(enabled: Boolean)` | Bật/tắt camera cục bộ. |
| `suspend fun switchCamera()` | Chuyển camera trước/sau. |
| `fun availableAudioRoutes(): List<AudioRouteInfo>` / `fun selectedAudioRoute(): AudioRouteInfo?` | Đọc nhanh danh sách và tuyến âm thanh đang phát. |
| `fun selectAudioRoute(route: AudioRouteInfo)` / `fun setSpeakerEnabled(enabled: Boolean)` | Chuyển tuyến âm thanh hoặc bật/tắt loa ngoài. |
| `suspend fun setScreenShareEnabled(enabled: Boolean, mediaProjectionPermissionResultData: Intent? = null)` | Bật/tắt chia sẻ màn hình. |
| `suspend fun muteParticipant(identity: String, trackSid: String? = null, kind: MuteTrackKind? = null): MuteParticipantResponse` | Tắt micro/camera của thành viên khác (dành cho chủ trì). |
| `suspend fun removeParticipant(identity: String, ban: Boolean = false): RemoveParticipantResponse` | Mời thành viên ra khỏi phiên (tùy chọn `ban = true` để chặn vào lại). |
| `suspend fun listKnocks(): List<KnockRequest>` / `suspend fun admitKnock(knockId: String): KnockActionResponse` / `suspend fun rejectKnock(knockId: String): KnockActionResponse` | Lấy danh sách, chấp nhận hoặc từ chối người đang đợi ở phòng chờ. |
| `fun watchHostKnocks(pollIntervalMillis: Long = 5_000L): () -> Unit` | Theo dõi tự động danh sách phòng chờ (trả về hàm dừng theo dõi). |
| `suspend fun switchCaptionLanguage(lang: String)` / `fun getVisibleCaptions(lang: String? = null): List<RawCaptionSegment>` | Chuyển ngôn ngữ phụ đề và lấy các dòng phụ đề đang hiển thị. |
| `suspend fun disconnect()` | Rời phiên hiện tại (hoặc dùng `client.leaveMeeting()`). |
| `suspend fun endMeeting(): MessageResponse` | Kết thúc phiên cho tất cả mọi người (hoặc dùng `client.endMeetingForAll()`). |
| `fun addObserver(handler: (MeetingRoomEvent) -> Unit): () -> Unit` | Đăng ký lắng nghe sự kiện `MeetingRoomEvent`. |

## 7. Ví dụ hoàn chỉnh (Jetpack Compose & Java)

::: code-group

```kotlin [Kotlin + Jetpack Compose]
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.material3.Button
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.rememberCoroutineScope
import com.vpmedia.sdkvbot.client.VBotClient
import com.vpmedia.sdkvbot.meet.VBotPhoneMeet
import kotlinx.coroutines.launch
import vn.vbot.meet.core.call.CallSession
import vn.vbot.meet.core.call.CallState as MeetCallState
import vn.vbot.meet.core.meeting.MeetingRoom

@Composable
fun CustomCallHost(client: VBotClient) {
    if (!VBotPhoneMeet.isSupported(client)) return

    val meet = VBotPhoneMeet.from(client)
    val callSession by meet.activeCallSessionFlow.collectAsState(initial = meet.activeCallSession)
    val meetingRoom by meet.activeMeetingRoomFlow.collectAsState(initial = meet.activeMeetingRoom)

    when {
        callSession != null -> CustomCallOverlay(session = callSession!!)
        meetingRoom != null -> CustomMeetingBadge(room = meetingRoom!!)
    }
}

@Composable
private fun CustomMeetingBadge(room: MeetingRoom) {
    val scope = rememberCoroutineScope()
    val roomName by room.roomName.collectAsState()
    val meetingId by room.meetingId.collectAsState()
    val peers by room.remoteParticipants.collectAsState()

    Column {
        Text("Đang trong phòng họp: ${roomName ?: meetingId}")
        Text("Thành viên từ xa: ${peers.size}")
        Button(onClick = { scope.launch { room.disconnect() } }) {
            Text("Rời phòng họp")
        }
    }
}

@Composable
private fun CustomCallOverlay(session: CallSession) {
    val scope = rememberCoroutineScope()
    val state by session.state.collectAsState()
    val caller by session.callerName.collectAsState()
    val isMicEnabled by session.isMicEnabled.collectAsState()
    val showGroup by session.shouldPresentGroupCallUi.collectAsState()
    val groupRoom by session.meetingRoom.collectAsState()

    Column {
        Text(
            text = when {
                state == MeetCallState.UPGRADING && showGroup -> "Đang chuyển sang cuộc gọi nhóm..."
                (state == MeetCallState.ESCALATED || groupRoom != null) && showGroup -> "Cuộc gọi nhóm"
                else -> caller ?: "Cuộc gọi"
            }
        )

        if (showGroup) {
            groupRoom?.let { room ->
                val peers by room.remoteParticipants.collectAsState()
                Text("Đang tham gia: ${peers.size} người khác")
            }
        }

        if (state == MeetCallState.RINGING) {
            Row {
                Button(onClick = { scope.launch { session.accept() } }) { Text("Trả lời") }
                Button(onClick = { scope.launch { session.reject() } }) { Text("Từ chối") }
            }
        } else {
            Row {
                Button(onClick = { scope.launch { session.setMicrophoneEnabled(!isMicEnabled) } }) {
                    Text(if (isMicEnabled) "Tắt mic" else "Bật mic")
                }
                Button(onClick = { scope.launch { session.hangup() } }) {
                    Text("Kết thúc cuộc gọi")
                }
            }
        }
    }
}
```

```java [Java (Đọc trạng thái & điều khiển qua VBotClient)]
import com.vpmedia.sdkvbot.client.VBotClient;
import com.vpmedia.sdkvbot.meet.VBotPhoneMeet;
import vn.vbot.meet.core.call.CallSession;
import vn.vbot.meet.core.call.CallState;
import vn.vbot.meet.core.meeting.MeetingRoom;

if (VBotPhoneMeet.isSupported(client)) {
    VBotPhoneMeet meet = VBotPhoneMeet.from(client);
    CallSession activeCall = meet.getActiveCallSession();
    MeetingRoom activeRoom = meet.getActiveMeetingRoom();

    if (activeCall != null) {
        String title = activeCall.getCallerName().getValue();
        CallState callState = activeCall.getState().getValue();
        MeetingRoom groupRoom = activeCall.getMeetingRoom().getValue();
        boolean isGroupCall = (callState == CallState.ESCALATED || groupRoom != null)
                && activeCall.getShouldPresentGroupCallUi().getValue();
        // Với các hàm không suspend hoặc điều khiển đồng bộ từ Java:
        // activeCall.setSpeakerEnabled(true);
        // client.setMuted(true);
        // client.endCall((res, err) -> { /* ... */ });
    } else if (activeRoom != null) {
        String meetingId = activeRoom.getMeetingId().getValue();
        // client.leaveMeeting((res, err) -> { /* ... */ });
    }
}
```

:::

## Tài liệu liên quan

- [Cài đặt SDK](/v2-beta/android-sdk/cau-hinh-sdk) — Khai báo `VBotPhoneSDKAndroid-Meet:2.0.0` trong Gradle
- [Cuộc gọi](/v2-beta/android-sdk/cuoc-goi) — API `VBotClient` & `ClientListener` cho cuộc gọi tổng đài, 1-1 và Cuộc gọi nhóm
- [Phòng họp trực tuyến](/v2-beta/android-sdk/phong-hop) — API `createMeeting`, `joinMeeting` và `joinAsGuest`
- [Thông báo đẩy](/v2-beta/android-sdk/push-notification) — Cấu hình FCM để nhận cuộc gọi đến khi tắt UI mặc định
- [Mã lỗi & Enum](/v2-beta/android-sdk/ma-loi) — Danh sách mã lỗi và trạng thái phiên gọi
