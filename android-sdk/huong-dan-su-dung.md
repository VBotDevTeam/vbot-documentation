---
outline: deep
---

# Cuộc gọi

Hướng dẫn lắng nghe sự kiện, lấy danh sách hotline, thực hiện cuộc gọi đi, tiếp nhận cuộc gọi đến và điều khiển trong cuộc gọi trên VBot Android SDK (`1.x`).

## 1. Lắng nghe các sự kiện (`ClientListener`)

Kế thừa `ClientListener` (open class), ghi đè các callback cần dùng rồi đăng ký qua `addListener`:

```kotlin
private val listener = object : ClientListener() {
    // Kết nối tài khoản thành công
    override fun onUserConnected(displayName: String) {
    }

    // Trạng thái đăng ký tài khoản thay đổi (None, Ok, Error, Progress)
    override fun onAccountRegistrationState(status: AccountRegistrationState, reason: String) {
    }

    // Trạng thái cuộc gọi thay đổi (Null, Calling, Incoming, Early, Connecting, Confirmed, Disconnected)
    override fun onCallState(state: CallState) {
    }

    // Nguyên nhân và bên kết thúc cuộc gọi
    override fun onCallEnded(reason: VBotEndCallReason, endedBy: VBotCallEndParty) {
        // reason.code / reason.key / reason.description
        // endedBy: caller, callee, system, server, carrier hoặc unknown
    }

    // Kích hoạt khi có cuộc gọi ĐẾN — dùng để đối soát cuộc gọi với hệ thống của bạn
    override fun onExternalCallId(externalCallId: String) {
    }

    // Trạng thái mic thay đổi
    override fun onCallMuteStateChanged(muted: Boolean) {
    }

    // Mất kết nối cuộc gọi
    override fun onNetworkUnreachable() {
    }

    // Lỗi phát sinh
    override fun onErrorCode(erCode: Int, message: String) {
    }
}

// Đăng ký lắng nghe sự kiện
client.addListener(listener)

// Hủy đăng ký khi giải phóng màn hình / service
client.removeListener(listener)
```

`addListener` / `removeListener` an toàn đa luồng (`thread-safe`), cho phép đăng ký nhiều listener cùng lúc.

## 2. Lấy danh sách Hotline

```kotlin
// Hàm suspend, cần chạy trong CoroutineScope
val hotlines = client.getHotlines() // Trả về null nếu lỗi → xem onErrorCode

// Mỗi phần tử Hotline gồm:
// - name: Tên hotline
// - phoneNumber: Số điện thoại hotline
```

## 3. Thực hiện cuộc gọi đi (`startOutgoingCall`)

```kotlin
val externalCallId = generateId() // Tuỳ chọn, tối đa 32 ký tự [a-z0-9]
client.startOutgoingCall(
    hotline = "1900xxxx",
    phone = "0901234567",
    externalCallId = externalCallId
) { _, error ->
    if (error != null) {
        // Thất bại trước khi đổ chuông (vd: VBotEndCallReason.anotherCallInProgress)
    }
}
```

| Tham số | Bắt buộc | Mô tả |
| --- | --- | --- |
| `hotline` | Có | Số hotline làm đầu số gọi đi (có thể để rỗng nếu không chọn đầu số cụ thể) |
| `phone` | Có | Số điện thoại cần gọi |
| `externalCallId` | Không | Mã đối soát từ hệ thống ngoài, gửi kèm header `X-exc-id` |

- Completion `VBotCompletion<Unit>` là **tuỳ chọn** — SDK có overload không cần truyền completion.

<div class="note">
<strong>Lưu ý về giá trị <code>externalCallId</code>:</strong><br/>
Giá trị <code>externalCallId</code> truyền vào cần thỏa mãn các điều kiện sau:
<ul>
  <li>Độ dài tối đa: <strong>32 ký tự</strong>.</li>
  <li>Chỉ sử dụng chữ thường (<code>a</code>–<code>z</code>) và chữ số (<code>0</code>–<code>9</code>).</li>
  <li><strong>Không</strong> chứa ký tự đặc biệt, chữ in hoa hoặc khoảng trắng.</li>
</ul>
</div>

## 4. Tiếp nhận cuộc gọi đến

Khi nhận được payload cuộc gọi từ Firebase Cloud Messaging (FCM), chuyển tiếp payload đó cho SDK để hiển thị cuộc gọi đến (xem thiết lập đầy đủ tại [Thông báo đẩy](/android-sdk/push-notification)):

```kotlin
// Đẩy payload cuộc gọi đến cho SDK xử lý (cần chứa key "transId" và "offCall")
client.notificationCall(payloadHashMap)

// Chấp nhận / Trả lời cuộc gọi đến
client.answerCall()

// Từ chối cuộc gọi đến (true = báo bận / Busy Here)
client.declineIncomingCall(isBusy = true)
```

## 5. Thao tác trong cuộc gọi

```kotlin
// Kết thúc cuộc gọi hiện tại
client.endCall()

// Bật / Tắt micro (Mute)
client.muteCall(enable = true)
val isMuted = client.isCallMute()

// Bật / Tắt loa ngoài (Speaker)
client.onOffSpeaker(enable = true)
val isSpeaker = client.isSpeakerOn()

// Gửi phím DTMF
client.sendDTMF("1")

// Thời lượng cuộc gọi (giây) hoặc null
val durationSec = client.getDuration()

// Lấy thông tin URI / Tên người gọi đến
val remoteName = client.callName()

// Kiểm tra đang có cuộc gọi hoạt động hay không
val active = client.hasActiveCall()
```

---

**Xem thêm:**
- [Mã lỗi & Enum](/android-sdk/ma-loi) — Danh sách đầy đủ `VBotEndCallReason`, trạng thái nhà mạng và xử lý `VBotError`
- [Thông báo đẩy](/android-sdk/push-notification) — Tích hợp FCM nhận cuộc gọi khi app ở nền hoặc tắt hẳn
- [Changelog](/android-sdk/changelog) — Lịch sử các phiên bản `1.x`
