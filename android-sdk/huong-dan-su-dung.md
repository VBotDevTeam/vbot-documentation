---
outline: deep
---

# Hướng dẫn sử dụng

Từ phiên bản **2.0.0**, toàn bộ thao tác gọi thoại tổng đài, gọi thoại/video 1-1, **Cuộc gọi nhóm** và **Phòng họp trực tuyến** sử dụng chung một bề mặt API duy nhất qua `VBotClient` và `ClientListener` (hỗ trợ cả **Kotlin** và **Java thuần**).

> Trước khi thao tác gọi hoặc tham gia phòng họp, đảm bảo bạn đã cấu hình quyền, gọi `setup(VBotConfig(...))` và `connect(...)` (trừ `joinAsGuest(...)` không yêu cầu đăng nhập). Xem chi tiết tại [Khởi tạo SDK](/android-sdk/khoi-tao-sdk).

## 1. Đăng ký lắng nghe sự kiện (`ClientListener`)

`ClientListener` (`com.vpmedia.sdkvbot.client.ClientListener`) là `open class` duy nhất cho mọi sự kiện tài khoản, cuộc gọi tổng đài, cuộc gọi 1-1/nhóm, phòng họp và lỗi từ SDK. Tất cả callback đều được gọi trên **Android Main thread**.

::: code-group

```kotlin [Kotlin]
private val listener = object : ClientListener() {
    // Trạng thái kết nối tài khoản tổng đài (Progress, Ok, Error, None)
    override fun onAccountRegistrationState(status: AccountRegistrationState, reason: String) {}

    // Kết nối tài khoản thành công qua connect()
    override fun onUserConnected(displayName: String) {}

    // Thiết bị mất kết nối mạng
    override fun onNetworkUnreachable() {}

    // Có cuộc gọi đến (áp dụng cho cả tổng đài lẫn gọi thoại/video 1-1 và Cuộc gọi nhóm)
    override fun onIncomingCall(callerName: String, video: Boolean) {}

    // Nhận externalCallId khi có cuộc gọi đến — dùng để ánh xạ với hệ thống của bạn
    override fun onExternalCallId(externalCallId: String) {}

    // Trạng thái cuộc gọi thay đổi: Null, Calling, Incoming, Early, Connecting, Confirmed, Disconnected
    override fun onCallState(state: CallState) {}

    // Cuộc gọi 1-1 đã thêm người tham gia và mở rộng thành Cuộc gọi nhóm
    override fun onCallUpgradedToGroup(callId: String, roomCode: String?) {}

    // Nguyên nhân và bên kết thúc cuộc gọi (chỉ có 1 chữ ký 2 tham số từ v2.0.0)
    override fun onCallEnded(reason: VBotEndCallReason, endedBy: VBotCallEndParty) {
        // reason.code / reason.key / reason.description
        // endedBy: caller, callee, system, server, carrier hoặc unknown
    }

    // Trạng thái micro thay đổi (muted == true nghĩa là micro đang tắt)
    override fun onCallMuteStateChanged(muted: Boolean) {}

    // Trạng thái loa ngoài thay đổi (speakerOn == true nghĩa là đang bật loa ngoài)
    override fun onCallSpeakerStateChanged(speakerOn: Boolean) {}

    // Người dùng thu nhỏ / đóng cửa sổ giao diện cuộc gọi mặc định (PiP) khi phiên vẫn đang chạy
    override fun onActiveUiDismissed() {
        // Có thể hiển thị nút "Quay lại cuộc gọi" để gọi lại client.openActiveCallUI(activity)
    }

    // Tham gia phòng họp thành công (chỉ phát cho luồng Phòng họp)
    override fun onMeetingJoined(roomCode: String, isHost: Boolean) {}

    // Rời phòng họp (chỉ phát cho luồng Phòng họp — KHÔNG phát cho Cuộc gọi nhóm)
    override fun onMeetingLeft(roomCode: String, reason: VBotEndCallReason, error: VBotError?) {}

    // Chủ phòng đã kết thúc phòng họp cho tất cả người tham gia (chỉ phát cho luồng Phòng họp)
    override fun onMeetingEndedForAll(roomCode: String) {}

    // Lỗi phát sinh từ SDK hoặc máy chủ
    override fun onErrorCode(code: Int, message: String) {}
}

// Đăng ký lắng nghe sự kiện
client.addListener(listener)

// Hủy đăng ký trong onDestroy() để tránh rò rỉ bộ nhớ
client.removeListener(listener)
```

```java [Java]
private final ClientListener listener = new ClientListener() {
    @Override
    public void onUserConnected(@NonNull String displayName) {
    }

    @Override
    public void onIncomingCall(@NonNull String callerName, boolean video) {
    }

    @Override
    public void onCallState(@NonNull CallState state) {
    }

    @Override
    public void onCallUpgradedToGroup(@NonNull String callId, @Nullable String roomCode) {
    }

    @Override
    public void onCallEnded(@NonNull VBotEndCallReason reason, @NonNull VBotCallEndParty endedBy) {
    }

    @Override
    public void onMeetingJoined(@NonNull String roomCode, boolean isHost) {
    }

    @Override
    public void onMeetingLeft(@NonNull String roomCode, @NonNull VBotEndCallReason reason, @Nullable VBotError error) {
    }

    @Override
    public void onMeetingEndedForAll(@NonNull String roomCode) {
    }

    @Override
    public void onErrorCode(int code, @NonNull String message) {
    }
};

client.addListener(listener);
// Khi giải phóng:
// client.removeListener(listener);
```

:::

`addListener` / `removeListener` an toàn đa luồng và cho phép đăng ký nhiều listener cùng lúc.

::: info Tách bạch vòng đời Cuộc gọi nhóm và Phòng họp
- Khi cuộc gọi 1-1 thêm người tham gia, SDK phát `onCallUpgradedToGroup(callId, roomCode)` và giữ nguyên ngữ cảnh **Cuộc gọi nhóm**. Khi cuộc gọi nhóm kết thúc (dù tự tắt hay bị người tạo kết thúc cho tất cả), SDK **chỉ phát `onCallEnded(reason, endedBy)`** — tuyệt đối **không** phát `onMeetingJoined`, `onMeetingLeft` hay `onMeetingEndedForAll`.
- Các callback `onMeetingJoined`, `onMeetingLeft`, `onMeetingEndedForAll` **chỉ** kích hoạt khi ứng dụng chủ động đi vào luồng **Phòng họp** (`createMeeting`, `joinMeeting`, `joinAsGuest`).
:::

## 2. Cuộc gọi hợp nhất (`startCall` & Điều khiển)

SDK tự động kiểm soát loại trừ lẫn nhau trên mọi kênh (tổng đài, gọi 1-1/nhóm, phòng họp). Nếu đang có phiên hoạt động mà bạn khởi tạo cuộc gọi hoặc phòng họp mới, SDK trả ngay lỗi `VBotEndCallReason.anotherCallInProgress` (`2011`).

### 2.1. Gọi thoại tổng đài ra SĐT

Sử dụng `startCall(phone, hotline, externalCallId, completion)` hoặc `startCallAwait(...)` (lấy danh sách đầu số hotline từ `client.getHotlines` / `client.getHotlinesAwait()`):

::: code-group

```kotlin [Kotlin (Callback & Coroutine)]
val externalCallId = generateId() // Tùy chọn, tối đa 32 ký tự [a-z0-9]

// Cách 1: Callback
client.startCall(
    phone = "0901234567",
    hotline = "1900xxxx",         // Có thể truyền rỗng "" nếu không chỉ định đầu số
    externalCallId = externalCallId
) { _, error ->
    if (error != null) {
        // Thất bại trước khi đổ chuông (vd: anotherCallInProgress = 2011)
    }
}

// Cách 2: Coroutine suspend
lifecycleScope.launch {
    try {
        client.startCallAwait(
            phone = "0901234567",
            hotline = "1900xxxx",
            externalCallId = externalCallId
        )
    } catch (e: VBotException) {
        // e.error.code / e.error.message
    }
}
```

```java [Java]
client.startCall("0901234567", "1900xxxx", externalCallId, (res, error) -> {
    if (error != null) {
        int code = error.getCode();
        String message = error.getMessage();
    }
});
```

:::

<div class="note">
<strong>Lưu ý về giá trị <code>externalCallId</code>:</strong>
<ul>
  <li>Độ dài tối đa: <strong>32 ký tự</strong>.</li>
  <li>Chỉ sử dụng chữ thường (<code>a</code>–<code>z</code>) và chữ số (<code>0</code>–<code>9</code>).</li>
  <li><strong>Không</strong> chứa ký tự đặc biệt, chữ in hoa hoặc khoảng trắng.</li>
</ul>
</div>

### 2.2. Gọi thoại/video 1-1 & Cuộc gọi nhóm (`VBotCallOptions`)

Truyền `Context` và `VBotCallOptions` (`userId` hoặc `externalUserId`, `callerName`, `video`, `presentUI`) vào `startCall(context, options, completion)` hoặc `startCallAwait(context, options)`:

::: code-group

```kotlin [Kotlin (Callback & Coroutine)]
val options = VBotCallOptions(
    externalUserId = "ext-user-123", // Hoặc truyền userId = "user-123"
    callerName = "Nguyễn Văn A",
    video = true,
    presentUI = null                 // null: dùng theo !VBotConfig.useCustomUI; true/false để ghi đè cho cuộc gọi này
)

// Callback
client.startCall(context = this, options = options) { _, error ->
    if (error != null) {
        // error.code / error.message
    }
}

// Hoặc Coroutine suspend
lifecycleScope.launch {
    try {
        client.startCallAwait(context = this@MainActivity, options = options)
    } catch (e: VBotException) {
        // e.error.code / e.error.message
    }
}
```

```java [Java]
VBotCallOptions options = VBotCallOptions.builder()
        .externalUserId("ext-user-123") // Hoặc .userId("user-123")
        .callerName("Nguyễn Văn A")
        .video(true)
        .presentUI(true)                // Hoặc null để dùng mặc định theo VBotConfig.useCustomUI
        .build();

client.startCall(this, options, (res, error) -> {
    if (error != null) {
        int code = error.getCode();
        String message = error.getMessage();
    }
});
```

:::

> Nếu ứng dụng chỉ cài gói `VBotPhoneSDKAndroid-Public` (chỉ thoại tổng đài) hoặc cấu hình `enableMeet = false`, lời gọi `startCall(context, options)` trả về lỗi `VBotEndCallReason.featureUnavailable` (`2045`).

### 2.3. Nghe, Từ chối, Kết thúc & Mở lại giao diện PiP

Các thao tác dưới đây dùng chung cho cả **cuộc gọi tổng đài**, **cuộc gọi 1-1/Cuộc gọi nhóm** và **Phòng họp** (khi phù hợp):

::: code-group

```kotlin [Kotlin]
// Kiểm tra có cuộc gọi hoặc phòng họp đang hoạt động hay không
val active: Boolean = client.hasActiveCall()

// Nghe cuộc gọi đến đang đổ chuông (tổng đài hoặc 1-1/nhóm)
client.answerCall { _, error ->
    if (error != null) {
        // error.code / error.message
    }
}

// Từ chối cuộc gọi đến đang đổ chuông (isBusy = true báo bận 486, false báo từ chối 603)
client.declineCall(isBusy = true)

// Kết thúc cuộc gọi đang diễn ra (tổng đài hoặc 1-1/nhóm; có endCallAwait())
client.endCall { _, error ->
    if (error != null) {
        // error.code / error.message
    }
}

// Mở lại màn hình cuộc gọi / phòng họp đang thu nhỏ PiP
// Trả về false nếu useCustomUI = true hoặc không có phiên nào đang chạy
val reopened: Boolean = client.openActiveCallUI(this)
```

```java [Java]
boolean active = client.hasActiveCall();
client.answerCall();
client.declineCall(true);
client.endCall();
boolean reopened = client.openActiveCallUI(this);
```

:::

### 2.4. Điều khiển âm thanh & Thông tin cuộc gọi

Tất cả hàm điều khiển media dưới đây đều định tuyến đồng nhất cho cả cuộc gọi tổng đài, 1-1/nhóm và phòng họp:

::: code-group

```kotlin [Kotlin]
// Tắt / mở micro: true = tắt mic, false = mở mic
client.setMuted(true)
val muted: Boolean = client.isMuted()

// Bật / tắt loa ngoài: true = loa ngoài, false = tai nghe/mặc định
client.setSpeakerEnabled(true)
val speakerOn: Boolean = client.isSpeakerOn()

// Gửi phím DTMF (áp dụng cho cuộc gọi tổng đài; no-op an toàn ở 1-1/nhóm)
client.sendDTMF("123#")

// Thời lượng cuộc gọi (giây): null khi không trong cuộc gọi, ở phòng họp hoặc cuộc gọi 1-1 chưa kết nối; 0 khi tổng đài đang đổ chuông
val durationSec: Int? = client.getDuration()

// Tên hiển thị người bên kia / tiêu đề cuộc gọi hiện tại (hoặc null)
val remoteName: String? = client.callerName()
```

```java [Java]
client.setMuted(true);
boolean muted = client.isMuted();

client.setSpeakerEnabled(true);
boolean speakerOn = client.isSpeakerOn();

client.sendDTMF("123#");

Integer durationSec = client.getDuration(); // null khi không trong cuộc gọi, ở phòng họp hoặc cuộc gọi 1-1 chưa kết nối; 0 khi tổng đài đang đổ chuông
String remoteName = client.callerName();
```

:::

## 3. Phòng họp trực tuyến (`Meeting` & `Guest`)

Các thao tác phòng họp được tích hợp trực tiếp trên `VBotClient` qua `VBotMeetingOptions` và `VBotGuestOptions`. Nếu ứng dụng chỉ cài `VBotPhoneSDKAndroid-Public` hoặc đặt `enableMeet = false`, mọi hàm phòng họp trả về `VBotEndCallReason.featureUnavailable` (`2045`).

### Tham số `VBotMeetingOptions` & `VBotGuestOptions`

| Lớp | Tham số | Kiểu | Mặc định | Mô tả |
| --- | --- | --- | --- | --- |
| `VBotMeetingOptions` | `title` | `String?` | `null` | Tiêu đề phòng họp (khi tạo phòng) |
| | `waitingRoomEnabled` | `Boolean` | `false` | Bật phòng chờ duyệt trước khi vào phòng |
| | `displayName` | `String?` | `null` | Tên hiển thị trong phòng họp |
| | `micEnabled` | `Boolean` | `true` | Bật micro khi vào phòng |
| | `cameraEnabled` | `Boolean` | `true` | Bật camera khi vào phòng |
| | `showPreJoin` | `Boolean` | `false` | Hiển thị màn hình xem trước thiết bị trước khi vào phòng |
| | `presentUI` | `Boolean?` | `null` | `null`: dùng theo `!VBotConfig.useCustomUI`; `true`/`false`: ghi đè cho phiên này |
| `VBotGuestOptions` | `micEnabled` | `Boolean` | `true` | Bật micro khi vào phòng |
| | `cameraEnabled` | `Boolean` | `true` | Bật camera khi vào phòng |
| | `showPreJoin` | `Boolean` | `false` | Hiển thị màn hình xem trước thiết bị trước khi vào phòng |
| | `presentUI` | `Boolean?` | `null` | `null`: dùng theo `!VBotConfig.useCustomUI`; `true`/`false`: ghi đè cho phiên này |

### Tạo, tham gia & kết thúc phòng họp

::: code-group

```kotlin [Kotlin (Callback & Coroutine)]
lifecycleScope.launch {
    try {
        // 1. Tạo phòng họp mới và nhận roomCode
        val roomCode: String = client.createMeetingAwait(
            context = this@MainActivity,
            options = VBotMeetingOptions(
                title = "Họp định kỳ",
                waitingRoomEnabled = false,
                displayName = "Nguyễn Văn A",
                micEnabled = true,
                cameraEnabled = true,
                showPreJoin = false,
                presentUI = null
            )
        )

        // 2. Tham gia phòng họp bằng mã (hỗ trợ màn hình xem trước nếu showPreJoin = true)
        client.joinMeetingAwait(
            context = this@MainActivity,
            code = roomCode,
            options = VBotMeetingOptions(showPreJoin = true)
        )

        // 3. Tham gia tư cách khách không cần đăng nhập (hoạt động cả trước connect() hoặc sau disconnect())
        client.joinAsGuestAwait(
            context = this@MainActivity,
            code = roomCode,
            displayName = "Khách mời",
            options = VBotGuestOptions(
                micEnabled = true,
                cameraEnabled = true,
                showPreJoin = false,
                presentUI = null
            )
        )

        // 4. Rời phòng họp (chỉ riêng mình)
        client.leaveMeetingAwait()

        // 5. Hoặc kết thúc phòng cho tất cả mọi người (chỉ chủ phòng; trả lỗi 403 nếu không có quyền)
        // client.endMeetingForAllAwait()
    } catch (e: VBotException) {
        // e.error.code / e.error.message
    }
}
```

```java [Java]
VBotMeetingOptions meetingOpts = VBotMeetingOptions.builder()
        .title("Họp dự án")
        .waitingRoomEnabled(false)
        .displayName("Chủ phòng")
        .micEnabled(true)
        .cameraEnabled(true)
        .showPreJoin(true)
        .presentUI(true)
        .build();

client.createMeeting(this, meetingOpts, (roomCode, error) -> {
    if (error == null && roomCode != null) {
        // Đã tạo phòng thành công với mã roomCode
    }
});

client.joinMeeting(this, "ROOM-CODE", meetingOpts, (res, error) -> {
    if (error != null) {
        int code = error.getCode();
    }
});

VBotGuestOptions guestOpts = VBotGuestOptions.builder()
        .micEnabled(true)
        .cameraEnabled(true)
        .showPreJoin(false)
        .presentUI(true)
        .build();

client.joinAsGuest(this, "ROOM-CODE", "Khách mời", guestOpts, (res, error) -> { });

// Rời phòng (riêng mình) hoặc kết thúc phòng cho tất cả (chủ phòng)
client.leaveMeeting();
// client.endMeetingForAll((res, error) -> { /* 403 nếu không phải chủ phòng */ });
```

:::

::: tip Lưu ý thời điểm hoàn tất khi `showPreJoin = true` và quyền `endMeetingForAll`
- **`createMeeting`**: SDK tạo phòng trên máy chủ và trả về `roomCode` ngay khi mở màn hình xem trước (hoặc ngay khi khởi tạo xong ở chế độ `useCustomUI = true` / `presentUI = false`) để người tạo có sẵn mã chia sẻ. Nếu người dùng bấm hủy trên màn hình xem trước, SDK đóng màn hình và phát `onMeetingLeft(roomCode, VBotEndCallReason.callerCanceled, null)`.
- **`joinMeeting` và `joinAsGuest`**: chỉ kích hoạt completion sau khi tham gia phòng thành công (hoặc trả lỗi `VBotEndCallReason.callerCanceled` / `487` nếu người dùng hủy trên màn hình xem trước).
- **`endMeetingForAll`**: nếu người gọi không phải chủ phòng hoặc máy chủ từ chối, SDK giữ nguyên phòng và trả lỗi `403` (`VBotEndCallReason.forbidden`).
:::

## 4. Tham chiếu Enum, Kết quả Push & Bảng mã lỗi

### `CallState`

Nhận qua `ClientListener.onCallState(state)`:
`Null`, `Calling`, `Incoming`, `Early`, `Connecting`, `Confirmed`, `Disconnected`.

### `AccountRegistrationState`

Nhận qua `client.getStateAccount()` và `ClientListener.onAccountRegistrationState(status, reason)`:
`Progress`, `Ok`, `Error`, `None`.

### `VBotCallEndParty`

Nhận qua `ClientListener.onCallEnded(reason, endedBy)`:

| Giá trị | `code` | `key` | Ý nghĩa |
| --- | --- | --- | --- |
| `caller` | `0` | `"caller"` | Người gọi hủy / kết thúc cuộc gọi |
| `callee` | `1` | `"callee"` | Người nhận từ chối / kết thúc cuộc gọi |
| `unknown` | `2` | `"unknown"` | Không đủ thông tin xác định bên kết thúc |
| `system` | `3` | `"system"` | Hệ thống cục bộ trên thiết bị kết thúc |
| `server` | `4` | `"server"` | Máy chủ VBot kết thúc / trả lỗi |
| `carrier` | `5` | `"carrier"` | Nhà mạng viễn thông kết thúc / trả lỗi |

### `VBotPushDispatchResult`

Trả về từ `client.handlePushNotification(data)`:

| Thuộc tính | Kiểu | Mô tả |
| --- | --- | --- |
| `handled` | `Boolean` | `true` nếu SDK đã tiếp nhận xử lý payload; `false` nếu là thông báo nghiệp vụ khác hoặc bị bỏ qua |
| `channel` | `VBotPushDispatchChannel` | `SIP` (cuộc gọi tổng đài), `MEET` (gọi thoại/video 1-1 & Cuộc gọi nhóm), hoặc `IGNORED` |

### `VBotError` & `VBotException`

- Các hàm dùng callback trả lỗi qua `VBotError(val code: Int, val message: String)`.
- Các hàm `suspend *Await` ném `VBotException(val error: VBotError)` khi thất bại.

```kotlin
client.startCall(phone = "0901234567", hotline = "1900xxxx") { _, error ->
    if (error == null) return@startCall

    if (error.code == VBotEndCallReason.anotherCallInProgress.code) {
        // Đang có cuộc gọi hoặc phòng họp khác đang diễn ra
    }
    Log.d("VBot", "Lỗi (${error.code}): ${error.message}")
}
```

### `VBotEndCallReason` (Bảng mã chuẩn theo Server)

Từ `v2.0.0`, `VBotEndCallReason` giữ nguyên **mã gốc của máy chủ** cho cả cuộc gọi tổng đài, API, cuộc gọi 1-1/nhóm và phòng họp (đồng bộ 1:1 tên case và mã số với iOS SDK). Truy cập mã số qua `reason.code`, khóa ổn định qua `reason.key` và mô tả qua `reason.description`.

::: warning Lưu ý khi xử lý nguyên nhân kết thúc cuộc gọi
- **Cuộc gọi nội bộ VBot (1-1 / Cuộc gọi nhóm):** `VBotEndCallReason` do hệ thống VBot trực tiếp sinh ra và phản ánh chính xác trạng thái thực tế.
- **Cuộc gọi ra số điện thoại thông thường:** Hệ thống tiếp nhận và chuyển tiếp lại mã phản hồi từ nhà mạng viễn thông. Với một số trạng thái phía thiết bị nhận (như bật Không làm phiền trên điện thoại), mã trả về phụ thuộc vào nhà mạng.
:::

```kotlin
override fun onCallEnded(reason: VBotEndCallReason, endedBy: VBotCallEndParty) {
    when (reason) {
        VBotEndCallReason.normal -> {
            // Cuộc gọi kết thúc bình thường
        }
        VBotEndCallReason.busy,
        VBotEndCallReason.decline,
        VBotEndCallReason.temporarilyUnavailable -> {
            // Đầu bên kia không nghe máy / bận / từ chối
        }
        else -> {
            Log.d("VBot", "Kết thúc (${reason.code}): ${reason.key}, bởi ${endedBy.key}")
        }
    }
}
```

| Nhóm | Case | `code` | Ý nghĩa |
| --- | --- | --- | --- |
| **Server / HTTP / Tổng đài** | `wrongParameter` | `-1` | Sai tham số từ API máy chủ |
| | `incorrectInformation` | `400` | Dữ liệu / thông tin không hợp lệ |
| | `unauthenticated` | `401` | Chưa xác thực / phiên hết hạn |
| | `insufficientBalance` | `402` | Số dư tài khoản không đủ |
| | `forbidden` | `403` | Người nhận chặn cuộc gọi hoặc không có quyền thực hiện |
| | `destinationNotFound` | `404` | Không tìm thấy số đích hoặc phòng họp |
| | `callIntervalNotAllowed` | `405` | Ngoài khung giờ gọi cho phép |
| | `memberNotActivated` | `406` | Thành viên chưa kích hoạt |
| | `memberNotInProject` | `407` | Thành viên không thuộc dự án |
| | `timeOut` | `408` | Hết thời gian chờ kết nối |
| | `doNotDisturb` | `409` | Người nhận đang bật không làm phiền / xung đột trạng thái |
| | `destinationGone` | `410` | Số đích không còn tồn tại |
| | `recipientAbsent` | `411` | Người nhận vắng mặt |
| | `packageExpired` | `412` | Gói cước đã hết hạn |
| | `hotlineTelcoNotSupported` | `413` | Hotline không hỗ trợ nhà mạng |
| | `telcoNotFound` | `414` | Không tìm thấy nhà mạng cho số điện thoại |
| | `invalidParameter` | `415` | Tham số không hợp lệ |
| | `projectExpired` | `416` | Dự án đã hết hạn |
| | `userNotInGroup` | `417` | Thành viên không thuộc nhóm |
| | `doNotCall` | `419` | Người nhận từ chối cuộc gọi quảng cáo (DNC) |
| | `tooManyRequests` | `429` | Vượt quá giới hạn tần suất yêu cầu |
| | `temporarilyUnavailable` | `480` | Tạm thời không liên lạc được |
| | `busy` | `486` | Máy bận |
| | `callerCanceled` | `487` | Người gọi đã hủy / thao tác bị hủy |
| | `connectionError` | `500` | Lỗi hệ thống / kết nối máy chủ |
| | `transmissionError` | `502` | Lỗi đường truyền |
| | `serviceUnavailable` | `503` | Dịch vụ tạm thời không khả dụng |
| | `decline` | `603` | Từ chối cuộc gọi |
| **Kết thúc / Trạng thái Client** | `normal` | `1000` | Kết thúc bình thường / rời cuộc gọi hoặc phòng họp chủ động |
| | `noPushToken` | `1018` | Chưa đăng ký push token |
| | `notReadyForStartCall` | `2002` | Hệ thống chưa sẵn sàng |
| | `invalidPhoneNumber` | `2004` | Số điện thoại không hợp lệ |
| | `noDataFromServer` | `2005` | Không có dữ liệu phản hồi từ máy chủ |
| | `endCallBeforeServerStartCall` | `2006` | Cuộc gọi kết thúc trước khi thiết lập |
| | `noCallCreated` | `2007` | Không thể khởi tạo cuộc gọi |
| | `dataInvalid` | `2008` | Dữ liệu không hợp lệ |
| | `noVBotUser` | `2009` | Không tìm thấy thông tin tài khoản |
| | `authenticationFailed` | `2010` | Xác thực thất bại |
| | `anotherCallInProgress` | `2011` | Đang có cuộc gọi khác đang diễn ra |
| | `reportIncomingCallFailed` | `2016` | Không thể tiếp nhận cuộc gọi đến |
| | `alertDataNotFound` | `2017` | Dữ liệu thông báo cuộc gọi đến không hợp lệ |
| | `setupEndpointFailed` | `2019` | Khởi tạo dịch vụ thất bại |
| | `callActionFailed` | `2020` | Thực thi hành động cuộc gọi thất bại |
| | `noAccount` | `2022` | Tài khoản chưa được cấu hình |
| | `incomingCallTimeout` | `2023` | Cuộc gọi đến hết thời gian chờ / cuộc gọi nhỡ |
| **Bổ sung v2.0** | `featureUnavailable` | `2045` | Tính năng không có trong gói đã cài hoặc chưa kích hoạt |
| | `waitingRoomRequired` | `2046` | Phòng họp yêu cầu chờ duyệt |
| | `waitingRoomRejected` | `2047` | Yêu cầu vào phòng bị từ chối |
| | `waitingRoomTimeout` | `2048` | Hết thời gian chờ duyệt vào phòng |
| | `roomEnded` | `2049` | Phòng họp đã kết thúc / bị chủ phòng đóng cho tất cả |
| | `removedFromRoom` | `2050` | Bị mời ra khỏi phòng họp |
| | `acceptedElsewhere` | `2051` | Cuộc gọi đã được trả lời ở thiết bị khác |
| | `networkError` | `2052` | Lỗi mạng cục bộ trên thiết bị |
| | `unknownError` | `9996` | Lỗi chưa xác định |
| | `microphonePermissionDenied` | `9999` | Chưa cấp quyền microphone |

## Xem thêm

Nếu ứng dụng cần **tự dựng hoàn toàn giao diện** cuộc gọi và phòng họp (Jetpack Compose hoặc XML) thay cho màn hình tích hợp sẵn của SDK, xem thêm hướng dẫn nâng cao tại [Tùy biến giao diện (Custom UI)](/android-sdk/custom-ui).
