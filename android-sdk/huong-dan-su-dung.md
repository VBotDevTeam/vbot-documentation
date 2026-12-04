---
outline: deep
---

# Hướng dẫn sử dụng

Hướng dẫn tích hợp VBot SDK trên Android.

## Lắng nghe các sự kiện (Listener)

Kế thừa `ClientListener` (open class), override phương thức cần dùng rồi `addListener`:

```kotlin
private var listener = object : ClientListener() {
    // Kết nối tài khoản thành công
    override fun onUserConnected(displayName: String) {
    }

    // Lắng nghe trạng thái đăng ký tài khoản
    override fun onAccountRegistrationState(status: AccountRegistrationState, reason: String) {
        // status: None, Ok, Error, Progress
    }

    // Lắng nghe các trạng thái cuộc gọi thay đổi
    override fun onCallState(state: CallState) {
        // state: Null, Calling, Incoming, Early, Connecting, Confirmed, Disconnected
    }

    // Nguyên nhân và bên kết thúc cuộc gọi
    override fun onCallEnded(reason: VBotEndCallReason, endedBy: VBotCallEndParty) {
        // reason.code / reason.key / reason.description
        // endedBy: caller, callee, system, server, carrier hoặc unknown
    }

    // Fire khi có cuộc gọi ĐẾN — dùng để map cuộc gọi với hệ thống của bạn
    override fun onExternalCallId(externalCallId: String) {
    }

    // Trạng thái mic thay đổi
    override fun onCallMuteStateChanged(muted: Boolean) {
    }

    // Mất kết nối socket
    override fun onNetworkUnreachable() {
    }

    // Lắng nghe lỗi phát sinh
    override fun onErrorCode(erCode: Int, message: String) {
    }
}

// Đăng ký lắng nghe sự kiện
client.addListener(listener)

// Hủy đăng ký lắng nghe sự kiện khi giải phóng
client.removeListener(listener)
```

`addListener`/`removeListener` an toàn thread. Có thể đăng ký nhiều listener.

## Hotline

```kotlin
// Lấy danh sách hotline (Hàm suspend, cần chạy trong CoroutineScope)
val hotlines = client.getHotlines()   // null → xem onErrorCode

// Trả về danh sách Hotline bao gồm:
// - name: Tên hotline
// - phoneNumber: Số điện thoại hotline
```

## Gọi đi

Để thực hiện cuộc gọi đi, sử dụng hàm `startOutgoingCall`:

```kotlin
val externalCallId = generateId() // tuỳ chọn, tối đa 32 ký tự [a-z0-9], để map với hệ thống của bạn
client.startOutgoingCall(hotline = "1900xxxx", phone = "0901234567", externalCallId = externalCallId) { _, error ->
    if (error != null) {
        // thất bại trước khi đổ chuông (vd: anotherCallInProgress)
    }
}
```

Trong đó:

- **hotline**: Số hotline được sử dụng làm tổng đài gọi đi (có thể để rỗng nếu không dùng đầu số).
- **phone**: Số điện thoại cần gọi.
- **externalCallId**: id tuỳ chọn, gửi kèm header `X-exc-id`.
- Completion `VBotCompletion<Unit>` là **tuỳ chọn** — có overload không completion.

<div class="note">
<strong>Lưu ý về giá trị <code>externalCallId</code>:</strong><br/>
Giá trị <code>externalCallId</code> được truyền vào cần thỏa mãn các điều kiện sau:
<ul>
  <li>Độ dài tối đa: <strong>32 ký tự</strong>.</li>
  <li>Chỉ sử dụng các ký tự chữ thường (<code>a</code>–<code>z</code>) và chữ số (<code>0</code>–<code>9</code>).</li>
  <li><strong>Không</strong> chứa các ký tự đặc biệt, chữ in hoa hoặc khoảng trắng.</li>
</ul>
</div>

## Gọi đến

Khi nhận được payload cuộc gọi từ Firebase Cloud Messaging (FCM), bạn chuyển giao payload này cho SDK để hiển thị cuộc gọi đến (xem chi tiết ở mục Push Notification).

```kotlin
// Đẩy payload cuộc gọi đến cho SDK xử lý (payload cần chứa key "transId" và "offCall")
client.notificationCall(payloadHashMap)

// Chấp nhận / Trả lời cuộc gọi đến
client.answerCall()

// Từ chối cuộc gọi đến (true = báo bận / Busy Here)
client.declineIncomingCall(isBusy = true)
```

## Thao tác trong cuộc gọi

```kotlin
// Kết thúc cuộc gọi hiện tại
client.endCall()

// Bật/Tắt micro (Mute)
client.muteCall(enable = true)
client.isCallMute()              // trạng thái mic

// Bật/Tắt loa ngoài (Speaker)
client.onOffSpeaker(enable = true)
client.isSpeakerOn()             // trạng thái loa

// Gửi phím DTMF
client.sendDTMF("1")

// Thời lượng cuộc gọi (giây) hoặc null
client.getDuration()

// Lấy thông tin URI/Tên người gọi đến
val remoteName = client.callName()

// Kiểm tra đang có cuộc gọi hoạt động không
client.hasActiveCall()
```

## Gọi thoại/video 1-1, Cuộc gọi nhóm & Phòng họp (`v2.0.0` Beta)

::: info Yêu cầu artifact & trạng thái phiên bản
Tính năng dưới đây thuộc **`VBotPhoneSDKAndroid-Meet:2.0.0`** (**Dự kiến / Beta**, yêu cầu `minSdk 24`, `compileSdk 35`, Java 17) và tự động kích hoạt sau khi `client.connect(...)` thành công (qua Zero-Config SSO khi `VBotConfig.enableMeet = true`). SDK tự động kiểm soát loại trừ lẫn nhau giữa cuộc gọi tổng đài và cuộc gọi thoại/video hoặc phòng họp: nếu một bên đang bận, thao tác phía còn lại trả lỗi `VBotEndCallReason.anotherCallInProgress` (`2011`).
:::

Kiểm tra khả năng sẵn sàng trước khi thao tác:

```kotlin
if (client.isMeetAvailable()) {
    val meet = client.meet // tương đương VBotPhoneMeet.from(client)
}
```

### Lắng nghe sự kiện (`VBotPhoneMeetListener`)

`VBotPhoneMeetListener` được khai báo là `open class` giúp cả Kotlin lẫn Java chỉ cần override các callback quan tâm (tất cả callback trả về trên Android Main thread):

```kotlin
val meet = client.meet

val meetListener = object : VBotPhoneMeetListener() {
    override fun onIncomingMeetCall(session: CallSession) {}
    override fun onCallStateChanged(session: CallSession, state: vn.vbot.meet.core.call.CallState) {}
    override fun onGroupCallUpgraded(session: CallSession, room: MeetingRoom) {
        // Cuộc gọi 1-1 đã được nâng cấp thành Cuộc gọi nhóm
    }
    override fun onMeetingConnected(room: MeetingRoom) {}
    override fun onMeetingDisconnected(room: MeetingRoom, reason: MeetingDisconnectReason?, error: VBotError?) {}
    override fun onActiveUiDismissed() {
        // Người dùng đóng cửa sổ thu nhỏ (PiP): phiên gọi vẫn chạy, có thể hiện nút "Quay lại cuộc gọi"
    }
    override fun onMeetError(error: VBotError) {}
}
meet.addListener(meetListener)
```

### Sử dụng trong Kotlin (Callback & Coroutine `*Await`)

```kotlin
val meet = client.meet

// 1. Gọi thoại/video 1-1 (khi thêm người trong cuộc gọi, trải nghiệm tiếp tục là Cuộc gọi nhóm)
meet.startCall(
    context = this,
    options = VBotMeetCallOptions(
        targetId = "ext-user-123",
        isExternalId = true,
        callerName = "Nguyễn Văn A",
        video = true,
        presentUi = true
    )
) { session, error ->
    if (error != null) {
        // error.code / error.message
    }
}

// 2. Tạo & tham gia phòng họp (hoặc dùng suspend *Await trong coroutine)
lifecycleScope.launch {
    try {
        val room = meet.createAndJoinMeetingAwait(
            context = this@MainActivity,
            options = VBotMeetRoomOptions(
                title = "Họp định kỳ",
                waitingRoomEnabled = false,
                usePreJoin = true
            )
        )
    } catch (e: VBotPhoneMeetException) {
        // e.error.code / e.error.message
    }
}

// 3. Tham gia phòng họp bằng mã
meet.joinMeeting(
    context = this,
    codeOrId = "ROOM-CODE",
    options = VBotMeetRoomOptions(usePreJoin = true, presentUi = true)
)

// 4. Tham gia không cần tài khoản (Guest Join — hoạt động cả khi chưa connect() hoặc sau disconnect())
meet.joinAsGuest(
    context = this,
    code = "ROOM-CODE",
    displayName = "Khách mời",
    options = VBotMeetGuestOptions(micEnabled = true, cameraEnabled = true, usePreJoin = false)
)

// 5. Mở lại giao diện cuộc gọi / phòng họp đang hoạt động (sau khi thu nhỏ PiP hoặc bấm từ notification)
val reopened = meet.openActiveCallOrMeetingUi(this)

// 6. Kết thúc cuộc gọi hoặc rời phòng họp bằng code
meet.endActiveCall()
meet.leaveActiveMeeting()
```

### Sử dụng trong Java thuần (Không cần Kotlin / Compose)

```java
VBotPhoneMeet meet = VBotPhoneMeet.from(client);

VBotMeetCallOptions callOpts = new VBotMeetCallOptions.Builder()
        .targetId("ext-user-123")
        .isExternalId(true)
        .callerName("Nguyễn Văn A")
        .video(true)
        .presentUi(true)
        .build();
meet.startCall(this, callOpts, (session, error) -> {
    if (error != null) {
        showAlert(error.getMessage());
    }
});

VBotMeetRoomOptions roomOpts = new VBotMeetRoomOptions.Builder()
        .title("Phòng họp dự án")
        .waitingRoomEnabled(false)
        .micEnabled(true)
        .cameraEnabled(true)
        .usePreJoin(true)
        .presentUi(true)
        .build();
meet.createAndJoinMeeting(this, roomOpts, (room, error) -> { });
meet.joinMeeting(this, "ROOM-CODE", roomOpts, (room, error) -> { });

VBotMeetGuestOptions guestOpts = new VBotMeetGuestOptions.Builder()
        .micEnabled(true)
        .cameraEnabled(true)
        .usePreJoin(false)
        .presentUi(true)
        .build();
meet.joinAsGuest(this, "ROOM-CODE", "Khách mời", guestOpts, (room, error) -> { });

// Quay lại giao diện đang thu nhỏ
meet.openActiveCallOrMeetingUi(this);
```

## Xem thêm

### VBotEndCallReason

Enum nguyên nhân kết thúc cuộc gọi, nhận qua `onCallEnded(reason, endedBy)`. Truy cập giá trị số qua `reason.code`, tên ổn định qua `reason.key` và mô tả qua `reason.description`. `endedBy` là `VBotCallEndParty` (`caller`, `callee`, `system`, `server`, `carrier`, `unknown`).

::: warning Lưu ý

- **Cuộc gọi nội bộ VBot:** `VBotEndCallReason` do VBot trực tiếp sinh ra và phản ánh chính xác trạng thái thực tế.
- **Các cuộc gọi thông thường:** Hệ thống chỉ tiếp nhận và truyền tải lại mã do nhà mạng trả về. Hệ thống không nắm được hành động thực tế của người dùng.
- **Đối với trường hợp "Người nhận bật chế độ không làm phiền trên điện thoại":** Cả VBot lẫn nhà mạng đều không thể xác định được trạng thái này để trả về mã phản hồi chính xác. Các dev cần lưu ý khi thiết kế logic xử lý ngoại lệ hoặc hiển thị thông báo phía client.

:::

```kotlin
override fun onCallEnded(reason: VBotEndCallReason, endedBy: VBotCallEndParty) {
    when (reason) {
        VBotEndCallReason.normaly -> {
            // Cuộc gọi kết thúc bình thường
        }
        VBotEndCallReason.busy,
        VBotEndCallReason.decline,
        VBotEndCallReason.temporarilyUnavailable -> {
            // Đầu bên kia không nhận cuộc gọi
        }
        else -> {
            Log.d("VBot", "Cuộc gọi kết thúc: ${reason.key}, bởi ${endedBy.key}")
        }
    }
}
```

| Case                           | code | Ý nghĩa                                             |
| ------------------------------ | ---- | --------------------------------------------------- |
| `normaly`                      | 1000 | Cuộc gọi kết thúc bình thường                       |
| `busy`                         | 1001 | Máy bận                                             |
| `timeOut`                      | 1004 | Hết thời gian chờ kết nối                           |
| `noPushToken`                  | 1018 | Chưa đăng ký push notification                      |
| `notReadyForStartCall`         | 2002 | Chưa sẵn sàng để gọi đi / khởi tạo không thành công |
| `invalidPhoneNumber`           | 2004 | Số điện thoại không hợp lệ                          |
| `noDataFromServer`             | 2005 | Không có dữ liệu từ máy chủ                         |
| `endCallBeforeServerStartCall` | 2006 | Cuộc gọi kết thúc khi chưa kết nối                  |
| `noCallCreated`                | 2007 | Lỗi khi khởi tạo cuộc gọi                           |
| `dataInvalid`                  | 2008 | Dữ liệu không hợp lệ                                |
| `noVBotUser`                   | 2009 | Không tìm thấy thông tin tài khoản                  |
| `authenticatedFailed`          | 2010 | Xác thực thất bại                                   |
| `anotherCallInProgress`        | 2011 | Đang có cuộc gọi khác                               |
| `decline`                      | 2013 | Từ chối cuộc gọi                                    |
| `temporarilyUnavailable`       | 2014 | Không liên lạc được                                 |
| `reportNewIncomingCallFailed`  | 2016 | Không thể tiếp nhận cuộc gọi đến                    |
| `alertDataNotFound`            | 2017 | Dữ liệu thông báo không hợp lệ                      |
| `setupEndpointFailed`          | 2019 | Khởi tạo dịch vụ gọi thất bại                       |
| `requestCallKitActionFailed`   | 2020 | Thực thi hành động cuộc gọi thất bại                |
| `noAccount`                    | 2022 | Tài khoản chưa được cấu hình                        |
| `incomingCallTimeout`          | 2023 | Cuộc gọi đến hết thời gian chờ                      |
| `destinationNotFound`          | 2024 | Không tìm thấy số đích                              |
| `projectExpired`               | 2025 | Dự án đã hết hạn                                    |
| `callerCanceled`               | 2026 | Người gọi đã hủy                                    |
| `connectionError`              | 2027 | Lỗi kết nối                                         |
| `transmissionError`            | 2028 | Lỗi đường truyền                                    |
| `incorrectInformation`         | 2029 | Thông tin không chính xác                           |
| `unauthenticated`              | 2030 | Chưa xác thực                                       |
| `insufficientBalance`          | 2031 | Số dư không đủ                                      |
| `recipientBlocksCalls`         | 2032 | Người nhận chặn cuộc gọi                            |
| `callIntervalNotAllowed`       | 2033 | Không được phép gọi trong khung giờ này             |
| `memberNotActivated`           | 2034 | Thành viên chưa kích hoạt                           |
| `memberNotInProject`           | 2035 | Thành viên không thuộc dự án                        |
| `doNotDisturb`                 | 2036 | Không làm phiền                                     |
| `destinationGone`              | 2037 | Số đích không còn tồn tại                           |
| `recipientAbsent`              | 2038 | Người nhận vắng mặt                                 |
| `packageExpired`               | 2039 | Gói cước đã hết hạn                                 |
| `hotlineTelcoNotSupported`     | 2040 | Hotline không hỗ trợ nhà mạng                       |
| `telcoNotFound`                | 2041 | Không tìm thấy nhà mạng                             |
| `invalidParameter`             | 2042 | Tham số không hợp lệ                                |
| `userNotInGroup`               | 2043 | Thành viên không thuộc nhóm                         |
| `doNotCall`                    | 2044 | Người nhận chặn cuộc gọi tiếp thị/quảng cáo         |
| `unknownError`                 | 9996 | Lỗi chưa xác định                                   |
| `microphonePermissionDenied`   | 9999 | Chưa cấp quyền microphone                           |

#### Bảng tổng hợp trạng thái do Nhà mạng viễn thông trả về

| Case                     | code |      endedBy      | Ý nghĩa                                                                 |
| :----------------------- | :--: | :---------------: | :---------------------------------------------------------------------- |
| `destinationNotFound`    | 2024 |    `nhà mạng`     | Không tìm thấy số đích                                                  |
| `destinationGone`        | 2037 |    `nhà mạng`     | Số đích không còn tồn tại                                               |
| `temporarilyUnavailable` | 2014 |    `nhà mạng`     | Không liên lạc được                                                     |
| `transmissionError`      | 2028 |    `nhà mạng`     | Lỗi đường truyền                                                        |
| `busy`                   | 1001 |     `callee`      | Máy bận                                                                 |
| `decline`                | 2013 |     `callee`      | Từ chối cuộc gọi                                                        |
| `recipientAbsent`        | 2038 |     `callee`      | Người nhận vắng mặt                                                     |
| `recipientBlocksCalls`   | 2032 |     `callee`      | Người nhận chặn cuộc gọi                                                |
| `doNotCall`              | 2044 |     `callee`      | Thuê bao từ chối cuộc gọi quảng cáo / thuộc danh sách DNC (Do Not Call) |
| `normaly`                | 1000 | `caller`/`callee` | Cuộc gọi kết thúc bình thường                                           |

### VBotError

Lỗi trả về qua completion của các hàm `connect`, `disconnect`, `startOutgoingCall`:

```kotlin
class VBotError(val code: Int, val message: String)
```

Với `startOutgoingCall`, `code` trùng giá trị `code` trong bảng `VBotEndCallReason` ở trên. Với các hàm gọi API máy chủ, `code` là mã lỗi API trả về.

```kotlin
client.startOutgoingCall(hotline = "1900xxxx", phone = "0901234567") { _, error ->
    if (error == null) return@startOutgoingCall

    if (error.code == VBotEndCallReason.anotherCallInProgress.code) {
        // Đang có cuộc gọi khác
    }
    Log.d("VBot", "Gọi đi thất bại: ${error.message}")
}
```

::: tip Đối chiếu với iOS SDK
`VBotEndCallReason` trên Android dùng **cùng tên case và cùng bộ mã số** với iOS SDK, nên logic xử lý mã lỗi dùng chung được cho cả hai nền tảng.
:::
