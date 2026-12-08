---
outline: deep
---

# Cuộc gọi

> **Beta · Staging:** Áp dụng cho Android SDK `2.0.0` trên môi trường `VBotEnvironment.STAGING`. Xem bản ổn định tại [Android SDK (1.x)](/android-sdk/huong-dan-su-dung).

Từ phiên bản `2.0.0`, toàn bộ thao tác thực hiện, điều khiển và lắng nghe sự kiện cho **gọi thoại tổng đài**, **gọi thoại/video 1-1** và **Cuộc gọi nhóm** đều sử dụng thống nhất trên `VBotClient` và `ClientListener`.

SDK tự động kiểm soát loại trừ lẫn nhau trên mọi kênh. Nếu đang có một cuộc gọi hoặc phòng họp hoạt động mà bạn khởi tạo phiên mới, SDK trả ngay lỗi `VBotEndCallReason.anotherCallInProgress` (`2011`).

## 1. Gọi thoại tổng đài ra số điện thoại

Sử dụng `startCall(phone, hotline, externalCallId, completion)` hoặc `startCallAwait(...)` (lấy danh sách đầu số hotline từ `client.getHotlines` / `client.getHotlinesAwait()`):

::: code-group

```kotlin [Kotlin (Callback & Coroutine)]
val externalCallId = generateId() // Tùy chọn, tối đa 32 ký tự [a-z0-9]

// Cách 1: Callback trên Main thread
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

## 2. Gọi thoại/video 1-1 & Cuộc gọi nhóm (`VBotCallOptions`)

Truyền `Context` và `VBotCallOptions` (`userId` hoặc `externalUserId`, `callerName`, `video`, `presentUI`) vào `startCall(context, options, completion)` hoặc `startCallAwait(context, options)`:

::: code-group

```kotlin [Kotlin (Callback & Coroutine)]
val options = VBotCallOptions(
    externalUserId = "ext-user-123", // Hoặc truyền userId = "user-123"
    callerName = "Nguyễn Văn A",
    video = true,
    presentUI = null                 // null: dùng theo !VBotConfig.useCustomUI; true/false để ghi đè cho cuộc gọi này
)

// Cách 1: Callback
client.startCall(context = this, options = options) { _, error ->
    if (error != null) {
        // error.code / error.message
    }
}

// Cách 2: Coroutine suspend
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

| Tham số `VBotCallOptions` | Kiểu | Mặc định | Mô tả |
| --- | --- | --- | --- |
| `userId` | `String?` | `null` | ID tài khoản VBot người nhận (dùng khi gọi theo ID nội bộ) |
| `externalUserId` | `String?` | `null` | ID người dùng phía hệ thống đối tác (cần truyền `userId` hoặc `externalUserId`) |
| `callerName` | `String?` | `null` | Tên hiển thị cho cuộc gọi |
| `video` | `Boolean` | `false` | `true`: gọi video; `false`: chỉ gọi thoại |
| `presentUI` | `Boolean?` | `null` | `null`: dùng theo `!VBotConfig.useCustomUI`; `true`/`false`: ghi đè cho cuộc gọi này |

> Nếu ứng dụng chỉ cài gói `VBotPhoneSDKAndroid-Public` hoặc cấu hình `enableMeet = false`, lời gọi `startCall(context, options)` trả về lỗi `VBotEndCallReason.featureUnavailable` (`2045`).

## 3. Điều khiển cuộc gọi & Âm thanh

Các hàm điều khiển dưới đây tự định tuyến đồng nhất cho cả **cuộc gọi tổng đài**, **cuộc gọi 1-1** và **Cuộc gọi nhóm**:

::: code-group

```kotlin [Kotlin]
// Kiểm tra trạng thái phiên đang chạy
val active: Boolean = client.hasActiveCall()

// Nghe cuộc gọi đến đang đổ chuông
client.answerCall { _, error ->
    if (error != null) { /* error.code / error.message */ }
}

// Từ chối cuộc gọi đến đang đổ chuông (isBusy = true báo bận 486, false báo từ chối 603)
client.declineCall(isBusy = true)

// Kết thúc cuộc gọi đang diễn ra (có bản endCallAwait())
client.endCall { _, error ->
    if (error != null) { /* error.code / error.message */ }
}

// Mở lại màn hình cuộc gọi đang thu nhỏ (trả false nếu useCustomUI = true hoặc không có phiên chạy)
val reopened: Boolean = client.openActiveCallUI(this)

// Tắt / mở micro (true = tắt mic, false = mở mic)
client.setMuted(true)
val muted: Boolean = client.isMuted()

// Bật / tắt loa ngoài (true = loa ngoài, false = tai nghe/mặc định)
client.setSpeakerEnabled(true)
val speakerOn: Boolean = client.isSpeakerOn()

// Gửi phím DTMF (chỉ tác dụng với cuộc gọi tổng đài; no-op an toàn ở gọi 1-1/nhóm)
client.sendDTMF("123#")

// Thời lượng cuộc gọi (giây): null khi idle, ở phòng họp hoặc gọi 1-1 chưa kết nối; 0 khi tổng đài đang đổ chuông
val durationSec: Int? = client.getDuration()

// Tên hiển thị người bên kia / tiêu đề cuộc gọi hiện tại (hoặc null)
val remoteName: String? = client.callerName()
```

```java [Java]
boolean active = client.hasActiveCall();
client.answerCall();
client.declineCall(true);
client.endCall();
boolean reopened = client.openActiveCallUI(this);

client.setMuted(true);
boolean muted = client.isMuted();

client.setSpeakerEnabled(true);
boolean speakerOn = client.isSpeakerOn();

client.sendDTMF("123#");

Integer durationSec = client.getDuration();
String remoteName = client.callerName();
```

:::

## 4. Lắng nghe sự kiện (`ClientListener`)

`ClientListener` (`com.vpmedia.sdkvbot.client.ClientListener`) phát toàn bộ sự kiện trên **Android Main thread**. Phương thức `addListener` / `removeListener` an toàn đa luồng và cho phép đăng ký nhiều listener cùng lúc.

::: code-group

```kotlin [Kotlin]
private val listener = object : ClientListener() {
    // Trạng thái tài khoản tổng đài (Progress, Ok, Error, None)
    override fun onAccountRegistrationState(status: AccountRegistrationState, reason: String) {}

    // Kết nối tài khoản thành công qua connect()
    override fun onUserConnected(displayName: String) {}

    // Thiết bị mất kết nối mạng
    override fun onNetworkUnreachable() {}

    // Có cuộc gọi đến (cả tổng đài lẫn gọi thoại/video 1-1 và Cuộc gọi nhóm)
    override fun onIncomingCall(callerName: String, video: Boolean) {}

    // Nhận externalCallId khi có cuộc gọi đến — dùng để ánh xạ với hệ thống của bạn
    override fun onExternalCallId(externalCallId: String) {}

    // Trạng thái cuộc gọi thay đổi: Null, Calling, Incoming, Early, Connecting, Confirmed, Disconnected
    override fun onCallState(state: CallState) {}

    // Cuộc gọi 1-1 đã thêm người tham gia và chuyển sang Cuộc gọi nhóm
    override fun onCallUpgradedToGroup(callId: String, roomCode: String?) {}

    // Nguyên nhân và bên kết thúc cuộc gọi (chỉ 1 chữ ký 2 tham số từ v2.0.0)
    override fun onCallEnded(reason: VBotEndCallReason, endedBy: VBotCallEndParty) {
        // reason.code / reason.key / reason.description
        // endedBy: caller, callee, system, server, carrier hoặc unknown
    }

    // Trạng thái micro thay đổi (muted == true nghĩa là micro đang tắt)
    override fun onCallMuteStateChanged(muted: Boolean) {}

    // Trạng thái loa ngoài thay đổi (speakerOn == true nghĩa là đang bật loa ngoài)
    override fun onCallSpeakerStateChanged(speakerOn: Boolean) {}

    // Người dùng thu nhỏ màn hình cuộc gọi mặc định khi phiên vẫn đang chạy
    override fun onActiveUiDismissed() {
        // Gọi lại client.openActiveCallUI(activity) khi người dùng bấm quay lại cuộc gọi
    }

    // Lỗi phát sinh từ SDK hoặc máy chủ
    override fun onErrorCode(code: Int, message: String) {}
}

client.addListener(listener)
// Hủy đăng ký trong onDestroy() để tránh rò rỉ bộ nhớ:
// client.removeListener(listener)
```

```java [Java]
private final ClientListener listener = new ClientListener() {
    @Override
    public void onUserConnected(@NonNull String displayName) {}

    @Override
    public void onIncomingCall(@NonNull String callerName, boolean video) {}

    @Override
    public void onCallState(@NonNull CallState state) {}

    @Override
    public void onCallUpgradedToGroup(@NonNull String callId, @Nullable String roomCode) {}

    @Override
    public void onCallEnded(@NonNull VBotEndCallReason reason, @NonNull VBotCallEndParty endedBy) {}

    @Override
    public void onCallMuteStateChanged(boolean muted) {}

    @Override
    public void onCallSpeakerStateChanged(boolean speakerOn) {}

    @Override
    public void onActiveUiDismissed() {}

    @Override
    public void onErrorCode(int code, @NonNull String message) {}
};

client.addListener(listener);
// Khi giải phóng: client.removeListener(listener);
```

:::

::: info Tách bạch vòng đời Cuộc gọi nhóm và Phòng họp
Khi đang trong cuộc gọi 1-1 và mời thêm người tham gia, SDK phát `onCallUpgradedToGroup(callId, roomCode)`. Khi cuộc gọi nhóm kết thúc (dù tự tắt hay bị người tạo kết thúc cho tất cả), SDK **chỉ phát `onCallEnded(reason, endedBy)`** — tuyệt đối **không** phát các sự kiện phòng họp (`onMeetingJoined`, `onMeetingLeft`, `onMeetingEndedForAll`).
:::

## Xem thêm

- [Phòng họp trực tuyến](/v2-beta/android-sdk/phong-hop) — Tạo và tham gia phòng họp (`createMeeting`, `joinMeeting`, `joinAsGuest`)
- [Tùy biến giao diện](/v2-beta/android-sdk/custom-ui) — Xây dựng màn hình cuộc gọi riêng với `CallSession`
- [Mã lỗi & Enum](/v2-beta/android-sdk/ma-loi) — Danh sách đầy đủ mã kết thúc cuộc gọi `VBotEndCallReason`
