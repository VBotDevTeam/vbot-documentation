---
outline: deep
---

# Hướng dẫn sử dụng

Từ phiên bản **2.0.0**, toàn bộ thao tác gọi thoại tổng đài, gọi thoại/video 1-1, **Cuộc gọi nhóm** và **Phòng họp trực tuyến** trên iOS sử dụng chung một bề mặt API công khai duy nhất qua `VBotPhone.sharedInstance` và `VBotPhoneDelegate` (hỗ trợ cả **Swift** và **Objective-C**).

::: tip Chỉ cần một câu lệnh `import VBotPhoneSDK`
Cho dù dự án tích hợp gói nhẹ (`VBotPhoneSDK` / `'VBotPhoneSDK'`) hay gói đầy đủ (`VBotPhoneMeetSDK` / `'VBotPhoneSDK/Meet'`), mọi luồng tích hợp chuẩn (**Layer 1**) đều **chỉ cần `import VBotPhoneSDK`** (hoặc `@import VBotPhoneSDK;` trong Objective-C).
:::

## 1. Cấu hình dự án Xcode

### Quyền nền & Thông báo đẩy

1. Chọn **Xcode Project** → **Signing & Capabilities**.
2. Thêm **Background Modes** và **Push Notifications**.
3. Trong **Background Modes**, bật **Audio, AirPlay, and Picture in Picture** | **Voice over IP** | **Remote notifications**.

### Quyền truy cập trong `Info.plist`

Mở tệp `Info.plist` và khai báo các khóa quyền sau:

```xml
<key>NSMicrophoneUsageDescription</key>
<string>Microphone access is necessary to be able to make calls.</string>
<!-- Bổ sung khi dùng tính năng gọi thoại/video 1-1, Cuộc gọi nhóm hoặc Phòng họp -->
<key>NSCameraUsageDescription</key>
<string>Camera access is necessary for video calls and meetings.</string>
```

> **Lưu ý lỗi build Xcode:** Nếu khi chạy dự án Xcode báo lỗi `"Sandbox: rsync.samba (...) deny(1) file-write-create"`, hãy vào **Build Settings**, tìm **User Script Sandboxing** và chuyển thành **No**.

## 2. Khởi tạo, Kết nối & Tài khoản

### Tham số cấu hình `VBotConfig`

| Tham số | Kiểu (Swift) | Mặc định | Mô tả |
| --- | --- | --- | --- |
| `includesCallsInRecents` | `Bool` | `false` | Lưu lịch sử cuộc gọi vào ứng dụng Điện thoại của iOS |
| `iconTemplateImageData` | `Data?` | `nil` | Ảnh biểu tượng hiển thị trên màn hình cuộc gọi hệ thống |
| `environment` | `VBotEnvironment` | `.production` | Môi trường kết nối API (`.production`, `.staging`, `.sandbox`) |
| `customBaseUrl` | `String?` | `nil` | URL API tùy chỉnh (ghi đè `environment`) |
| `enableMeet` | `Bool` | `true` | Tự động kích hoạt gọi thoại/video 1-1, Cuộc gọi nhóm và Phòng họp khi dự án hỗ trợ |
| `useCustomUI` | `Bool` | `false` | `false`: SDK tự mở màn hình mặc định cho cả tổng đài lẫn 1-1/nhóm & phòng họp; `true`: tắt toàn bộ màn hình UI của SDK để ứng dụng tự dựng giao diện |

::: warning Quy định giao thức `https://` cho `customBaseUrl`
Trong bản phát hành (`Release`), `customBaseUrl` **bắt buộc phải sử dụng giao thức `https://`** (không dùng `http://`; riêng `http://localhost` hoặc `http://127.0.0.1` chỉ được phép trong bản `DEBUG` để kiểm thử cục bộ).
:::

| Giá trị `VBotEnvironment` | URL API |
| --- | --- |
| `.production` _(mặc định)_ | `https://open-api-h01.vbot.vn/v3.0` |
| `.staging` | `https://open-api-staging.vbot.vn/v3.0` |
| `.sandbox` | `https://apivbottest.vpmedia.vn/open-api-v3` |

### Khởi tạo (`setup`), Kết nối (`connect`), Hotline & Ngắt kết nối (`disconnect`)

Gọi `VBotPhone.sharedInstance.setup(with: config)` một lần khi ứng dụng khởi động, đăng ký `VBotPhoneDelegate` qua `addDelegate(_:)`, cấu hình thông báo đẩy, sau đó gọi `connect(token:pushkitToken:completion:)`. Khi `enableMeet = true` (mặc định), SDK tự động kích hoạt tính năng gọi thoại/video 1-1, Cuộc gọi nhóm và Phòng họp mà không cần bước đăng nhập riêng.

```swift
import AVFAudio
import PushKit
import UIKit
import VBotPhoneSDK

@main
class AppDelegate: UIResponder, UIApplicationDelegate {
    var voipRegistry: PKPushRegistry?

    func application(
        _ application: UIApplication,
        didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?
    ) -> Bool {
        let config = VBotConfig(
            includesCallsInRecents: true,
            iconTemplateImageData: UIImage(named: "call-icon")?.pngData(),
            environment: .production,
            customBaseUrl: nil,
            enableMeet: true,
            useCustomUI: false
        )

        VBotPhone.sharedInstance.setup(with: config)
        VBotPhone.sharedInstance.addDelegate(self)

        let registry = PKPushRegistry(queue: .main)
        registry.desiredPushTypes = [.voIP]
        registry.delegate = self
        self.voipRegistry = registry

        application.registerForRemoteNotifications()
        return true
    }

    func signIn(vbotToken: String, voipToken: String) {
        VBotPhone.sharedInstance.connect(token: vbotToken, pushkitToken: voipToken) { displayName, error in
            if let error = error as NSError? {
                print("Kết nối thất bại (\(error.code)): \(error.localizedDescription)")
                return
            }
            print("Đã kết nối tài khoản: \(displayName ?? "")")
            let meetReady = VBotPhone.sharedInstance.isMeetAvailable()
            print("Sẵn sàng gọi video / Cuộc gọi nhóm / Phòng họp: \(meetReady)")
        }
    }

    func fetchHotlines() {
        VBotPhone.sharedInstance.getHotlines { hotlines, error in
            if let error = error as NSError? {
                print("Lỗi lấy danh sách hotline (\(error.code)): \(error.localizedDescription)")
                return
            }
            for hotline in hotlines ?? [] {
                print("\(hotline.name) - \(hotline.phoneNumber)")
            }
        }
    }

    func signOut() {
        VBotPhone.sharedInstance.disconnect { error in
            if let error = error as NSError? {
                print("Đăng xuất máy chủ thất bại (\(error.code)): \(error.localizedDescription)")
                return
            }
            print("Đã ngắt kết nối và xóa phiên đăng nhập")
        }
    }
}
```

Truy vấn trạng thái tài khoản & khả năng hỗ trợ:

```swift
let isConfigured: Bool = VBotPhone.sharedInstance.isSetup()
let isConnected: Bool = VBotPhone.sharedInstance.isUserConnected()
let displayName: String? = VBotPhone.sharedInstance.userDisplayName()
let token: String? = VBotPhone.sharedInstance.userToken()
let meetReady: Bool = VBotPhone.sharedInstance.isMeetAvailable() // false trên iOS 14, gói nhẹ hoặc enableMeet = false
```

> Phân biệt: `endCall()` chỉ kết thúc cuộc gọi đang chạy; `disconnect()` đăng xuất hẳn tài khoản và xóa dữ liệu phiên cục bộ. Trước khi gọi `connect(...)` hoặc sau khi `disconnect(...)`, tính năng tham gia phòng họp tư cách khách `joinAsGuest(...)` vẫn hoạt động bình thường.

#### Cuộc gọi đến (`VoIP Push & APNs`)

Chuyển tiếp cả **VoIP Push** và **APNs** vào `VBotPhone.sharedInstance` để nhận cuộc gọi tổng đài, cuộc gọi thoại/video 1-1 và lời mời **Cuộc gọi nhóm** khi ứng dụng ở chế độ nền hoặc đã đóng (xem hướng dẫn tạo chứng chỉ và hành vi khi `useCustomUI = true` tại [Push Notification](/ios-sdk/push-notification)):

```swift
extension AppDelegate: PKPushRegistryDelegate {
    func pushRegistry(
        _ registry: PKPushRegistry,
        didUpdate pushCredentials: PKPushCredentials,
        for type: PKPushType
    ) {
        guard type == .voIP, let token = registry.pushToken(for: .voIP) else { return }
        let pushToken = token.map { String(format: "%02x", $0) }.joined()

        // Cập nhật ngay cho SDK và lưu lại để truyền vào connect(token:pushkitToken:completion:)
        VBotPhone.sharedInstance.pushKitToken = pushToken
    }

    func pushRegistry(
        _ registry: PKPushRegistry,
        didReceiveIncomingPushWith payload: PKPushPayload,
        for type: PKPushType,
        completion: @escaping () -> Void
    ) {
        guard type == .voIP else {
            completion()
            return
        }
        VBotPhone.sharedInstance.startIncomingCall(payload: payload, completion: completion)
    }
}

extension AppDelegate {
    func application(
        _ application: UIApplication,
        didRegisterForRemoteNotificationsWithDeviceToken deviceToken: Data
    ) {
        VBotPhone.sharedInstance.registerAPNsDeviceToken(deviceToken)
    }

    func application(
        _ application: UIApplication,
        didReceiveRemoteNotification userInfo: [AnyHashable: Any],
        fetchCompletionHandler completionHandler: @escaping (UIBackgroundFetchResult) -> Void
    ) {
        VBotPhone.sharedInstance.handleRemoteNotification(userInfo) {
            completionHandler(.newData)
        }
    }
}
```

#### Xử lý khi người dùng nhấn từ lịch sử Điện thoại iOS (`includesCallsInRecents`)

Khi `includesCallsInRecents: true`, lịch sử cuộc gọi được lưu vào ứng dụng Điện thoại của iOS. Khi người dùng chạm vào một mục lịch sử để gọi lại, iOS mở ứng dụng thông qua `NSUserActivity`:

```swift
import Intents

func application(
    _ application: UIApplication,
    continue userActivity: NSUserActivity,
    restorationHandler: @escaping ([UIUserActivityRestoring]?) -> Void
) -> Bool {
    switch userActivity.activityType {
    case "INStartAudioCallIntent":
        return handleStartCallIntent(
            INStartAudioCallIntent.self,
            userActivity: userActivity,
            contacts: \.contacts
        )
    case "INStartCallIntent":
        return handleStartCallIntent(
            INStartCallIntent.self,
            userActivity: userActivity,
            contacts: \.contacts
        )
    default:
        return false
    }
}

private func handleStartCallIntent<T: INIntent>(
    _ intentType: T.Type,
    userActivity: NSUserActivity,
    contacts: KeyPath<T, [INPerson]?>
) -> Bool {
    guard let intent = userActivity.interaction?.intent as? T,
          let person = intent[keyPath: contacts]?.first,
          let result = VBotPhone.sharedInstance.getCallIntentFromUserActivity(person.displayName) else {
        return false
    }

    VBotPhone.sharedInstance.startCall(
        number: result.number,
        hotline: "",
        displayName: result.name
    ) { error in
        if let error {
            print("Không thể gọi lại (\(error.code)): \(error.localizedDescription)")
        }
    }
    return true
}
```

## 3. Cuộc gọi hợp nhất (`startCall` & Điều khiển)

SDK tự động kiểm soát loại trừ lẫn nhau trên mọi kênh (tổng đài, gọi 1-1/Cuộc gọi nhóm, Phòng họp). Nếu đang có phiên hoạt động mà bạn khởi tạo cuộc gọi hoặc phòng họp mới, SDK trả ngay lỗi `VBotEndCallReason.anotherCallInProgress` (`2011`).

### 3.1. Gọi thoại tổng đài ra SĐT

```swift
VBotPhone.sharedInstance.startCall(
    number: "0901234567",
    hotline: "1900xxxx",        // Truyền "" nếu không chỉ định đầu số
    displayName: "Nguyễn Văn A",
    externalCallId: "extcall123" // Tùy chọn, tối đa 32 ký tự [a-z0-9]
) { error in
    if let error {
        print("Không thể gọi tổng đài (\(error.code)): \(error.localizedDescription)")
    }
}
```

<div class="note">
<strong>Lưu ý về giá trị <code>externalCallId</code>:</strong>
<ul>
  <li>Độ dài tối đa: <strong>32 ký tự</strong>.</li>
  <li>Chỉ sử dụng chữ thường (<code>a</code>–<code>z</code>) và chữ số (<code>0</code>–<code>9</code>).</li>
  <li><strong>Không</strong> chứa ký tự đặc biệt, dấu gạch ngang, chữ in hoa hoặc khoảng trắng.</li>
</ul>
</div>

### 3.2. Gọi thoại/video 1-1 & Cuộc gọi nhóm (`VBotCallOptions`)

SDK hỗ trợ gọi 1-1 theo `userId`, `externalUserId` hoặc qua `VBotCallOptions`. Khi người dùng đang trong cuộc gọi 1-1 và thêm người tham gia, cuộc gọi tự động mở rộng liền mạch thành **Cuộc gọi nhóm**:

```swift
// Cách 1: Gọi theo userId nội bộ
VBotPhone.sharedInstance.startCall(userId: "user_123", video: true, from: self) { error in
    if let error {
        print("Không thể gọi (\(error.code)): \(error.localizedDescription)")
    }
}

// Cách 2: Gọi theo externalUserId (từ hệ thống đối tác)
VBotPhone.sharedInstance.startCall(
    externalUserId: "ext_456",
    callerName: "Nguyễn Văn A",
    video: true,
    from: self
) { error in
    if let error {
        print("Không thể gọi (\(error.code)): \(error.localizedDescription)")
    }
}

// Cách 3: Gọi qua VBotCallOptions (hỗ trợ ghi đè presentUI cho riêng cuộc gọi này)
let callOptions = VBotCallOptions(
    userId: "user_123",
    externalUserId: nil,
    callerName: "Nguyễn Văn A",
    video: true,
    presentUI: nil // nil: dùng theo !config.useCustomUI; true/false: ghi đè theo từng cuộc gọi
)
VBotPhone.sharedInstance.startCall(options: callOptions, from: self) { error in
    if let error {
        print("Không thể gọi (\(error.code)): \(error.localizedDescription)")
    }
}
```

> Nếu ứng dụng chỉ cài gói nhẹ (`VBotPhoneSDK` / `'VBotPhoneSDK/SIP'`), cấu hình `enableMeet: false`, hoặc chạy trên thiết bị dưới iOS 15.0, các hàm gọi thoại/video 1-1 trả về lỗi `VBotEndCallReason.featureUnavailable` (`2045`).

### 3.3. Nghe, Từ chối, Kết thúc & Mở lại giao diện PiP

Các thao tác dưới đây dùng chung cho cả **cuộc gọi tổng đài**, **cuộc gọi 1-1/Cuộc gọi nhóm** và **Phòng họp** (khi phù hợp):

```swift
// Kiểm tra có cuộc gọi hoặc phòng họp đang hoạt động hay không
let active: Bool = VBotPhone.sharedInstance.hasActiveCall()

// Nghe cuộc gọi đến đang đổ chuông (tổng đài hoặc 1-1/nhóm)
VBotPhone.sharedInstance.answerCall { error in
    if let error {
        print("Không thể nhận cuộc gọi (\(error.code)): \(error.localizedDescription)")
    }
}

// Từ chối cuộc gọi đến đang đổ chuông (isBusy: true báo bận 486, false từ chối 603)
VBotPhone.sharedInstance.declineCall(isBusy: true) { error in
    if let error {
        print("Không thể từ chối (\(error.code)): \(error.localizedDescription)")
    }
}

// Kết thúc cuộc gọi đang diễn ra (tổng đài hoặc 1-1/nhóm)
VBotPhone.sharedInstance.endCall { error in
    if let error {
        print("Lỗi kết thúc cuộc gọi (\(error.code)): \(error.localizedDescription)")
    }
}

// Mở lại màn hình cuộc gọi / phòng họp mặc định đang thu nhỏ PiP
// Trả về false nếu useCustomUI = true hoặc không có phiên nào đang chạy
let reopened: Bool = VBotPhone.sharedInstance.openActiveCallUI(from: self)
```

### 3.4. Điều khiển âm thanh & Thông tin cuộc gọi

```swift
// Tắt / mở micro: true = tắt mic, false = mở mic (dùng chung tổng đài, 1-1/nhóm & phòng họp)
VBotPhone.sharedInstance.setMuted(true)
let muted: Bool = VBotPhone.sharedInstance.isMuted()

// Bật / tắt loa ngoài: true = loa ngoài, false = tai nghe/mặc định
VBotPhone.sharedInstance.setSpeakerEnabled(true)
let speakerOn: Bool = VBotPhone.sharedInstance.isSpeakerOn()

// Giữ cuộc gọi và gửi DTMF (áp dụng cho cuộc gọi tổng đài; an toàn trên 1-1/nhóm)
VBotPhone.sharedInstance.holdCall { error in }
let onHold: Bool = VBotPhone.sharedInstance.isCallHold()
VBotPhone.sharedInstance.sendDTMF(digit: "1") { error in }

// Thời lượng hiện tại tính bằng giây (nil khi nhàn rỗi; 0 khi chưa kết nối/đang đổ chuông hoặc đang trong Phòng họp độc lập)
let durationSec: Int? = VBotPhone.sharedInstance.getDuration()

// Tên hiển thị người bên kia / tiêu đề cuộc gọi hiện tại (hoặc nil)
let remoteName: String? = VBotPhone.sharedInstance.callerName()
```

## 4. Phòng họp trực tuyến (`Meeting` & `Guest`)

Các thao tác **Phòng họp** nằm trực tiếp trên `VBotPhone.sharedInstance` qua `VBotMeetingOptions` và `VBotGuestOptions`. Nếu ứng dụng chỉ cài gói nhẹ (`VBotPhoneSDK` / `'VBotPhoneSDK/SIP'`), cấu hình `enableMeet: false`, hoặc chạy trên iOS 14, các hàm phòng họp trả về `VBotEndCallReason.featureUnavailable` (`2045`).

### Tham số `VBotMeetingOptions` & `VBotGuestOptions`

| Lớp | Tham số (Swift) | Kiểu | Mặc định | Mô tả |
| --- | --- | --- | --- | --- |
| `VBotMeetingOptions` | `title` | `String?` | `nil` | Tiêu đề phòng họp (khi tạo phòng) |
| | `waitingRoomEnabled` | `Bool` | `false` | Bật phòng chờ duyệt trước khi vào phòng |
| | `displayName` | `String?` | `nil` | Tên hiển thị trong phòng họp |
| | `micEnabled` | `Bool` | `true` | Bật micro khi vào phòng |
| | `cameraEnabled` | `Bool` | `true` | Bật camera khi vào phòng |
| | `showPreJoin` | `Bool` | `false` | Hiển thị màn hình xem trước thiết bị trước khi vào phòng |
| | `presentUI` | `Bool?` | `nil` | `nil`: dùng theo `!config.useCustomUI`; `true`/`false`: ghi đè cho phiên này *(Objective-C dùng `presentUIOverride` kiểu `NSNumber *`)* |
| `VBotGuestOptions` | `micEnabled` | `Bool` | `true` | Bật micro khi vào phòng |
| | `cameraEnabled` | `Bool` | `true` | Bật camera khi vào phòng |
| | `showPreJoin` | `Bool` | `false` | Hiển thị màn hình xem trước thiết bị trước khi vào phòng |
| | `presentUI` | `Bool?` | `nil` | `nil`: dùng theo `!config.useCustomUI`; `true`/`false`: ghi đè cho phiên này *(Objective-C dùng `presentUIOverride` kiểu `NSNumber *`)* |

### Tạo, tham gia & kết thúc phòng họp

```swift
// 1. Tạo phòng họp mới và tham gia
let meetingOptions = VBotMeetingOptions(
    title: "Họp giao ban",
    waitingRoomEnabled: false,
    displayName: "Nguyễn Văn A",
    micEnabled: true,
    cameraEnabled: true,
    showPreJoin: true,
    presentUI: nil
)

VBotPhone.sharedInstance.createMeeting(options: meetingOptions, from: self) { roomCode, error in
    if let error {
        print("Không thể tạo phòng họp (\(error.code)): \(error.localizedDescription)")
        return
    }
    if let roomCode {
        print("Mã phòng họp: \(roomCode)")
    }
}

// 2. Tham gia phòng họp đã có bằng mã
let joinOptions = VBotMeetingOptions(showPreJoin: true)
VBotPhone.sharedInstance.joinMeeting(code: "abc-def-ghi", options: joinOptions, from: self) { error in
    if let error {
        print("Không thể vào phòng họp (\(error.code)): \(error.localizedDescription)")
    }
}

// 3. Tham gia phòng họp với tư cách khách (hoạt động cả trước connect() hoặc sau disconnect())
let guestOptions = VBotGuestOptions(
    micEnabled: true,
    cameraEnabled: true,
    showPreJoin: true,
    presentUI: nil
)
VBotPhone.sharedInstance.joinAsGuest(
    code: "abc-def-ghi",
    displayName: "Khách mời",
    options: guestOptions,
    from: self
) { error in
    if let error {
        print("Không thể tham gia phòng họp (\(error.code)): \(error.localizedDescription)")
    }
}

// 4. Rời phòng họp (chỉ riêng mình)
VBotPhone.sharedInstance.leaveMeeting { error in
    if let error {
        print("Lỗi rời phòng họp (\(error.code)): \(error.localizedDescription)")
    }
}

// 5. Kết thúc phòng họp cho tất cả thành viên (chỉ chủ phòng; trả mã 403 nếu không có quyền)
VBotPhone.sharedInstance.endMeetingForAll { error in
    if let error {
        print("Không thể kết thúc phòng họp (\(error.code)): \(error.localizedDescription)")
    }
}
```

::: tip Lưu ý thời điểm hoàn tất khi `showPreJoin = true` và quyền `endMeetingForAll`
- **`createMeeting`**: SDK tạo phòng trên máy chủ và trả về `roomCode` ngay khi mở màn hình xem trước (hoặc ngay khi khởi tạo xong ở chế độ `useCustomUI = true` / `presentUI = false`) để chủ phòng có sẵn mã chia sẻ. Nếu người dùng bấm hủy trên màn hình xem trước, SDK đóng màn hình và phát `meetingDidLeave(roomCode:reason:error:)` với `.callerCanceled` (`487`).
- **`joinMeeting` và `joinAsGuest`**: chỉ kích hoạt completion sau khi đã tham gia phòng thành công (hoặc trả lỗi `VBotEndCallReason.callerCanceled` / `487` nếu người dùng hủy trên màn hình xem trước).
- **`endMeetingForAll`**: nếu người gọi không phải chủ phòng hoặc máy chủ từ chối, phòng họp vẫn giữ nguyên và callback trả lỗi `403` (`VBotEndCallReason.forbidden`).
:::

## 5. Lắng nghe sự kiện (`VBotPhoneDelegate`)

Toàn bộ callback trên `VBotPhoneDelegate` đều là tùy chọn (`@objc optional`) và được gọi trên **Main thread**. Đăng ký bằng `addDelegate(_:)` và hủy đăng ký bằng `removeDelegate(_:)`.

::: info Tách bạch vòng đời Cuộc gọi nhóm và Phòng họp
- Khi cuộc gọi 1-1 thêm người tham gia, SDK phát `callUpgradedToGroupCall(callId:roomCode:)` và giữ nguyên ngữ cảnh **Cuộc gọi nhóm**. Khi cuộc gọi nhóm kết thúc (dù tự tắt hay bị người tạo kết thúc cho tất cả), SDK **chỉ phát `callEnded(reason:endedBy:)`** — tuyệt đối **không** phát `meetingDidJoin`, `meetingDidLeave`, `meetingDidEndForAll` hay `meetingDidRequestInviteParticipant`.
- Các callback `meetingDidJoin`, `meetingDidLeave`, `meetingDidEndForAll` và `meetingDidRequestInviteParticipant` **chỉ** kích hoạt khi ứng dụng chủ động đi vào luồng **Phòng họp** (`createMeeting`, `joinMeeting`, `joinAsGuest`).
:::

```swift
import AVFAudio
import UIKit
import VBotPhoneSDK

// Đăng ký nhận sự kiện
VBotPhone.sharedInstance.addDelegate(self)

// Hủy đăng ký khi giải phóng
// VBotPhone.sharedInstance.removeDelegate(self)

extension AppDelegate: VBotPhoneDelegate {
    // Trạng thái cuộc gọi thay đổi (.null, .calling, .incoming, .early, .connecting, .confirmed, .disconnected)
    func callStateChanged(state: VBotCallState) {
        print("Trạng thái cuộc gọi: \(state.description)")
    }

    // Cuộc gọi đi đã bắt đầu
    func callStarted() {}

    // Cuộc gọi đã được chấp nhận
    func callAccepted() {}

    // Có cuộc gọi đến (cả tổng đài lẫn gọi thoại/video 1-1 và Cuộc gọi nhóm)
    func didReceiveIncomingCall(callerName: String, video: Bool) {
        print("Cuộc gọi đến từ \(callerName), video=\(video)")
    }

    // Cuộc gọi 1-1 đã thêm người tham gia và mở rộng thành Cuộc gọi nhóm
    func callUpgradedToGroupCall(callId: String, roomCode: String?) {
        print("Đã chuyển sang Cuộc gọi nhóm: \(callId)")
    }

    // Cuộc gọi kết thúc (duy nhất 1 chữ ký 2 tham số từ v2.0.0)
    func callEnded(reason: VBotEndCallReason, endedBy: VBotCallEndParty) {
        print("Kết thúc cuộc gọi: \(reason.key) (\(reason.rawValue)), bởi \(endedBy.key)")
    }

    // Trạng thái tắt/mở micro thay đổi (muted == true nghĩa là micro đang tắt)
    func callMuteStateDidChange(muted: Bool) {}

    // Trạng thái loa ngoài thay đổi (speakerOn == true nghĩa là đang bật loa ngoài)
    func callSpeakerStateDidChange(speakerOn: Bool) {}

    // Màn hình cuộc gọi/phòng họp mặc định vừa thu nhỏ (PiP) hoặc đóng khi phiên vẫn chạy
    func activeCallUiDismissed() {
        // Có thể hiển thị nút "Quay lại cuộc gọi" để gọi VBotPhone.sharedInstance.openActiveCallUI(from:)
    }

    // Trạng thái quyền truy cập micro
    func microphonePermission(status: AVAudioSession.RecordPermission) {}

    // Thiết bị mất kết nối mạng
    func networkIsUnreachable() {}

    // Kết nối mạng trên thiết bị thay đổi
    func internetConnectionChanged() {}

    // Nhận externalCallId khi bắt đầu cuộc gọi
    func didReceiveExternalCallId(_ externalCallId: String) {}

    // Tham gia phòng họp thành công (chỉ phát cho luồng Phòng họp)
    func meetingDidJoin(roomCode: String, isHost: Bool) {
        print("Đã tham gia phòng họp \(roomCode), isHost=\(isHost)")
    }

    // Rời phòng họp (chỉ phát cho luồng Phòng họp — KHÔNG phát cho Cuộc gọi nhóm)
    func meetingDidLeave(roomCode: String, reason: VBotEndCallReason, error: NSError?) {
        print("Đã rời phòng họp \(roomCode): \(reason.key)")
    }

    // Chủ phòng đã kết thúc phòng họp cho tất cả thành viên (chỉ phát cho luồng Phòng họp)
    func meetingDidEndForAll(roomCode: String) {
        print("Phòng họp \(roomCode) đã kết thúc cho tất cả")
    }

    // Người dùng bấm nút mời thêm thành viên trên màn hình phòng họp mặc định
    func meetingDidRequestInviteParticipant(roomCode: String, from presentingVC: UIViewController) {
        // Mở danh bạ / màn hình chọn thành viên của ứng dụng để mời vào phòng họp
    }

    // Lỗi phát sinh từ SDK hoặc máy chủ
    func didFailWithError(_ error: NSError) {
        print("Lỗi SDK (\(error.code)): \(error.localizedDescription)")
    }
}
```

## 6. Sử dụng với Objective-C

Toàn bộ API **Layer 1** (`VBotConfig`, `VBotPhone`, `VBotPhoneDelegate`, `VBotCallOptions`, `VBotMeetingOptions`, `VBotGuestOptions`, `VBotEndCallReason`, `VBotCallEndParty`) đều tương thích đầy đủ với Objective-C qua một module duy nhất.

### 6.1. Import Module

Trong tệp `.m` hoặc `.mm` (cả SwiftPM `VBotPhoneSDK` / `VBotPhoneMeetSDK` lẫn CocoaPods `'VBotPhoneSDK'` / `'VBotPhoneSDK/Meet'`):

```objc
@import AVFAudio;
@import UIKit;
@import VBotPhoneSDK;
```

*(Hoặc dùng `#import <VBotPhoneSDK/VBotPhoneSDK-Swift.h>` nếu dự án chưa bật `@import` modules.)*

### 6.2. Khởi tạo & Kết nối trong `AppDelegate`

```objc
- (BOOL)application:(UIApplication *)application didFinishLaunchingWithOptions:(NSDictionary *)launchOptions {
    NSData *iconData = UIImagePNGRepresentation([UIImage imageNamed:@"call-icon"]);

    VBotConfig *config = [[VBotConfig alloc] initWithIncludesCallsInRecents:YES
                                                      iconTemplateImageData:iconData
                                                                environment:VBotEnvironmentProduction
                                                              customBaseUrl:nil
                                                                 enableMeet:YES
                                                                useCustomUI:NO];

    VBotPhone *phone = [VBotPhone sharedInstance];
    [phone setupWith:config];
    [phone addDelegate:self];

    [application registerForRemoteNotifications];
    return YES;
}

- (void)connectWithToken:(NSString *)token voipToken:(NSString *)voipToken {
    [[VBotPhone sharedInstance] connectWithToken:token
                                    pushkitToken:voipToken
                                      completion:^(NSString * _Nullable displayName, NSError * _Nullable error) {
        if (error) {
            NSLog(@"Kết nối thất bại (%ld): %@", (long)error.code, error.localizedDescription);
            return;
        }
        NSLog(@"Đã kết nối: %@, meetAvailable=%d", displayName, [[VBotPhone sharedInstance] isMeetAvailable]);
    }];
}
```

### 6.3. Gọi tổng đài, Gọi 1-1/Nhóm & Điều khiển cuộc gọi

```objc
// 1. Gọi thoại tổng đài ra SĐT
[[VBotPhone sharedInstance] startCallWithNumber:@"0901234567"
                                        hotline:@"1900xxxx"
                                    displayName:@"Nguyễn Văn A"
                                 externalCallId:@"extcall123" // nil nếu không sử dụng
                                     completion:^(NSError * _Nullable error) {
    if (error) {
        NSLog(@"Không thể gọi tổng đài (%ld): %@", (long)error.code, error.localizedDescription);
    }
}];

// 2. Gọi thoại/video 1-1 với VBotCallOptions (Objective-C dùng presentUIOverride: @YES / @NO / nil)
if (@available(iOS 15.0, *)) {
    VBotCallOptions *options = [[VBotCallOptions alloc] initWithUserId:@"user_123"
                                                        externalUserId:nil
                                                            callerName:@"Nguyễn Văn A"
                                                                 video:YES
                                                     presentUIOverride:nil];

    [[VBotPhone sharedInstance] startCallWithOptions:options
                                                from:self
                                          completion:^(NSError * _Nullable error) {
        if (error) {
            NSLog(@"Không thể gọi (%ld): %@", (long)error.code, error.localizedDescription);
        }
    }];
}

// 3. Điều khiển cuộc gọi dùng chung
VBotPhone *phone = [VBotPhone sharedInstance];
BOOL active = [phone hasActiveCall];
[phone setMuted:YES];
[phone setSpeakerEnabled:YES];
NSNumber *durationSec = [phone getDurationNumber]; // nil khi nhàn rỗi; 0 khi chưa kết nối/đang đổ chuông hoặc trong Phòng họp độc lập
NSString *remoteName = [phone callerName];
BOOL reopened = [phone openActiveCallUIFrom:self];

[phone endCallWithCompletion:^(NSError * _Nullable error) {
    if (error) {
        NSLog(@"Lỗi kết thúc cuộc gọi: %@", error.localizedDescription);
    }
}];
```

> Trong Objective-C, SDK cũng cung cấp các selector rút gọn `startCallWithUserId:video:from:completion:`, `startCallWithExternalUserId:callerName:video:from:completion:`, `answerCallWithCompletion:`, `declineCallWithIsBusy:completion:`, `holdCallWithCompletion:`, `isCallHold`, và `sendDTMFWithDigit:completion:`.

### 6.4. Phòng họp trực tuyến trong Objective-C (`iOS 15.0+`)

```objc
if (@available(iOS 15.0, *)) {
    VBotPhone *phone = [VBotPhone sharedInstance];
    if (![phone isMeetAvailable]) {
        return;
    }

    VBotMeetingOptions *meetingOptions = [[VBotMeetingOptions alloc] initWithTitle:@"Họp giao ban"
                                                                waitingRoomEnabled:NO
                                                                       displayName:@"Nguyễn Văn A"
                                                                        micEnabled:YES
                                                                     cameraEnabled:YES
                                                                       showPreJoin:YES
                                                                 presentUIOverride:nil];

    [phone createMeetingWithOptions:meetingOptions
                               from:self
                         completion:^(NSString * _Nullable roomCode, NSError * _Nullable error) {
        if (error) {
            NSLog(@"Không thể tạo phòng (%ld): %@", (long)error.code, error.localizedDescription);
            return;
        }
        NSLog(@"Mã phòng họp: %@", roomCode);
    }];

    // Tham gia phòng đã có bằng mã
    VBotMeetingOptions *joinOptions = [[VBotMeetingOptions alloc] init];
    joinOptions.showPreJoin = YES;
    [phone joinMeetingWithCode:@"abc-def-ghi"
                       options:joinOptions
                          from:self
                    completion:^(NSError * _Nullable error) {
        if (error) {
            NSLog(@"Không thể vào phòng (%ld): %@", (long)error.code, error.localizedDescription);
        }
    }];

    // Tham gia tư cách khách (không yêu cầu đăng nhập trước)
    VBotGuestOptions *guestOptions = [[VBotGuestOptions alloc] initWithMicEnabled:YES
                                                                    cameraEnabled:YES
                                                                      showPreJoin:YES
                                                                presentUIOverride:nil];
    [phone joinAsGuestWithCode:@"abc-def-ghi"
                   displayName:@"Khách mời"
                       options:guestOptions
                          from:self
                    completion:^(NSError * _Nullable error) {
        if (error) {
            NSLog(@"Không thể vào phòng (%ld): %@", (long)error.code, error.localizedDescription);
        }
    }];

    // Rời phòng họp (chỉ riêng mình) hoặc kết thúc phòng cho tất cả (chỉ chủ phòng)
    [phone leaveMeetingWithCompletion:^(NSError * _Nullable error) {}];
    [phone endMeetingForAllWithCompletion:^(NSError * _Nullable error) {}];
}
```

### 6.5. Lắng nghe sự kiện `VBotPhoneDelegate` trong Objective-C

```objc
@interface CallViewController () <VBotPhoneDelegate>
@end

@implementation CallViewController

- (void)viewDidLoad {
    [super viewDidLoad];
    [[VBotPhone sharedInstance] addDelegate:self];
}

- (void)dealloc {
    [[VBotPhone sharedInstance] removeDelegate:self];
}

#pragma mark - VBotPhoneDelegate

- (void)callStateChangedWithState:(VBotCallState)state {
    NSLog(@"Trạng thái cuộc gọi: %ld", (long)state);
}

- (void)callStarted {
    NSLog(@"Cuộc gọi đi đã bắt đầu");
}

- (void)callAccepted {
    NSLog(@"Cuộc gọi đã được chấp nhận");
}

- (void)didReceiveIncomingCallWithCallerName:(NSString *)callerName video:(BOOL)video {
    NSLog(@"Cuộc gọi đến từ %@, video=%d", callerName, video);
}

- (void)callUpgradedToGroupCallWithCallId:(NSString *)callId roomCode:(NSString * _Nullable)roomCode {
    NSLog(@"Đã chuyển sang Cuộc gọi nhóm: %@", callId);
}

- (void)callEndedWithReason:(VBotEndCallReason)reason endedBy:(VBotCallEndParty)endedBy {
    NSLog(@"Kết thúc cuộc gọi: code=%ld, endedBy=%ld", (long)reason, (long)endedBy);
}

- (void)callMuteStateDidChangeWithMuted:(BOOL)muted {
    NSLog(@"Micro muted=%d", muted);
}

- (void)callSpeakerStateDidChangeWithSpeakerOn:(BOOL)speakerOn {
    NSLog(@"Loa ngoài speakerOn=%d", speakerOn);
}

- (void)activeCallUiDismissed {
    // Người dùng vừa thu nhỏ hoặc đóng giao diện cuộc gọi/phòng họp mặc định
}

- (void)microphonePermissionWithStatus:(AVAudioSessionRecordPermission)status {
    NSLog(@"Quyền micro: %ld", (long)status);
}

- (void)networkIsUnreachable {
    NSLog(@"Thiết bị mất kết nối mạng");
}

- (void)internetConnectionChanged {
    NSLog(@"Kết nối mạng trên thiết bị thay đổi");
}

- (void)didReceiveExternalCallId:(NSString *)externalCallId {
    NSLog(@"Nhận được External Call ID: %@", externalCallId);
}

- (void)meetingDidJoinWithRoomCode:(NSString *)roomCode isHost:(BOOL)isHost {
    NSLog(@"Đã tham gia phòng họp %@, isHost=%d", roomCode, isHost);
}

- (void)meetingDidLeaveWithRoomCode:(NSString *)roomCode
                             reason:(VBotEndCallReason)reason
                              error:(NSError * _Nullable)error {
    NSLog(@"Đã rời phòng họp %@, code=%ld", roomCode, (long)reason);
}

- (void)meetingDidEndForAllWithRoomCode:(NSString *)roomCode {
    NSLog(@"Phòng họp %@ đã kết thúc cho tất cả", roomCode);
}

- (void)meetingDidRequestInviteParticipantWithRoomCode:(NSString *)roomCode
                                                  from:(UIViewController *)presentingVC {
    // Mở màn hình mời thành viên của ứng dụng
}

- (void)didFailWithError:(NSError *)error {
    NSLog(@"Lỗi SDK (%ld): %@", (long)error.code, error.localizedDescription);
}

@end
```

## 7. Tham chiếu Enum & Bảng mã lỗi chuẩn theo Server

### `VBotCallState`

Nhận qua `VBotPhoneDelegate.callStateChanged(state:)`:
`.null`, `.calling`, `.incoming`, `.early`, `.connecting`, `.confirmed`, `.disconnected`.

### `VBotCallEndParty`

Nhận qua `VBotPhoneDelegate.callEnded(reason:endedBy:)`:

| Case | `rawValue` | `key` | Ý nghĩa |
| --- | --- | --- | --- |
| `.caller` | `0` | `"caller"` | Người gọi hủy / kết thúc cuộc gọi |
| `.callee` | `1` | `"callee"` | Người nhận từ chối / kết thúc cuộc gọi |
| `.unknown` | `2` | `"unknown"` | Không đủ thông tin xác định bên kết thúc |
| `.system` | `3` | `"system"` | Hệ thống cục bộ trên thiết bị kết thúc |
| `.server` | `4` | `"server"` | Máy chủ VBot kết thúc / trả lỗi |
| `.carrier` | `5` | `"carrier"` | Nhà mạng viễn thông kết thúc / trả lỗi |

### Domain lỗi duy nhất (`"VBot"`) & `VBotEndCallReason`

Từ phiên bản **2.0.0**, tất cả `NSError` công khai do SDK trả về (tổng đài, API, cuộc gọi 1-1/nhóm và phòng họp) đều dùng chung **một domain duy nhất: `VBotEndCallReason.domain` (`"VBot"`)**, và giữ nguyên **đúng mã số gốc của máy chủ** cùng bộ mã vòng đời phía thiết bị (đồng bộ 1:1 tên case và mã số với Android SDK).

- Trong Swift, truy cập `reason.rawValue`, `reason.key`, `reason.description` hoặc chuyển đổi từ mã số nguyên bằng `VBotEndCallReason.from(code:)` / `VBotEndCallReason(rawValue:)`.
- Nếu cuộc gọi 1-1 hoặc cuộc gọi nhóm kết thúc do không trả lời: cuộc gọi đến nhỡ trả `incomingCallTimeout` (`2023`, `endedBy: .system`); cuộc gọi đi không có phản hồi trả `temporarilyUnavailable` (`480`) hoặc `timeOut` (`408`).

::: warning Lưu ý khi xử lý nguyên nhân kết thúc cuộc gọi
- **Cuộc gọi nội bộ VBot (1-1 / Cuộc gọi nhóm):** `VBotEndCallReason` do hệ thống VBot trực tiếp sinh ra và phản ánh chính xác trạng thái thực tế.
- **Cuộc gọi ra số điện thoại thông thường:** Hệ thống tiếp nhận và chuyển tiếp lại mã phản hồi từ nhà mạng viễn thông. Với một số trạng thái phía thiết bị nhận (như bật Không làm phiền trên điện thoại), mã trả về phụ thuộc vào nhà mạng.
:::

```swift
func callEnded(reason: VBotEndCallReason, endedBy: VBotCallEndParty) {
    switch reason {
    case .normal:
        // Cuộc gọi kết thúc bình thường
        break
    case .busy, .decline, .temporarilyUnavailable:
        // Đầu bên kia máy bận, từ chối hoặc tạm thời không liên lạc được
        break
    default:
        print("Cuộc gọi kết thúc (\(reason.rawValue)): \(reason.key), bởi \(endedBy.key)")
    }
}

// Kiểm tra mã lỗi trả về từ hàm SDK:
VBotPhone.sharedInstance.startCall(number: "0901234567", hotline: "1900xxxx") { error in
    guard let error else { return }

    if error.domain == VBotEndCallReason.domain,
       error.code == VBotEndCallReason.anotherCallInProgress.rawValue {
        // Đang có cuộc gọi hoặc phòng họp khác đang diễn ra
    }
    print("Gọi đi thất bại (\(error.code)): \(error.localizedDescription)")
}
```

| Nhóm | Case (`VBotEndCallReason`) | `rawValue` | `key` | `endedBy` mặc định | Ý nghĩa |
| --- | --- | --- | --- | --- | --- |
| **Server / HTTP / Tổng đài** | `wrongParameter` | `-1` | `wrong_parameter` | — | Sai tham số gửi lên máy chủ |
| | `incorrectInformation` | `400` | `incorrect_information` | `.server` | Dữ liệu / thông tin không hợp lệ |
| | `unauthenticated` | `401` | `unauthenticated` | `.server` | Chưa xác thực hoặc phiên hết hạn |
| | `insufficientBalance` | `402` | `insufficient_balance` | `.server` | Số dư tài khoản không đủ |
| | `forbidden` | `403` | `forbidden` | `.callee` | Người nhận chặn cuộc gọi hoặc không có quyền thực hiện |
| | `destinationNotFound` | `404` | `destination_not_found` | `.carrier` | Không tìm thấy số đích / phòng họp / tài nguyên |
| | `callIntervalNotAllowed` | `405` | `call_interval_not_allowed` | `.server` | Ngoài khung giờ gọi cho phép |
| | `memberNotActivated` | `406` | `member_not_activated` | `.server` | Thành viên chưa được kích hoạt |
| | `memberNotInProject` | `407` | `member_not_in_project` | `.server` | Thành viên không thuộc dự án |
| | `timeOut` | `408` | `time_out` | `.server` | Hết thời gian chờ kết nối |
| | `doNotDisturb` | `409` | `do_not_disturb` | `.callee` | Người nhận đang bật không làm phiền / xung đột trạng thái |
| | `destinationGone` | `410` | `destination_gone` | `.carrier` | Số đích không còn tồn tại |
| | `recipientAbsent` | `411` | `recipient_absent` | `.callee` | Người nhận vắng mặt |
| | `packageExpired` | `412` | `package_expired` | `.server` | Gói cước đã hết hạn |
| | `hotlineTelcoNotSupported` | `413` | `hotline_telco_not_supported` | `.server` | Hotline không hỗ trợ nhà mạng |
| | `telcoNotFound` | `414` | `telco_not_found` | `.carrier` | Không tìm thấy nhà mạng cho số điện thoại |
| | `invalidParameter` | `415` | `invalid_parameter` | `.system` | Tham số không hợp lệ |
| | `projectExpired` | `416` | `project_expired` | `.server` | Dự án đã hết hạn |
| | `userNotInGroup` | `417` | `user_not_in_group` | `.server` | Thành viên không thuộc nhóm |
| | `doNotCall` | `419` | `do_not_call` | `.callee` | Người nhận từ chối cuộc gọi quảng cáo (DNC) |
| | `tooManyRequests` | `429` | `too_many_requests` | `.server` | Vượt quá giới hạn tần suất yêu cầu |
| | `temporarilyUnavailable` | `480` | `temporarily_unavailable` | `.carrier` | Tạm thời không liên lạc được |
| | `busy` | `486` | `busy` | `.callee` | Máy bận |
| | `callerCanceled` | `487` | `caller_canceled` | `.caller` | Người gọi đã hủy cuộc gọi / thao tác bị hủy |
| | `connectionError` | `500` | `connection_error` | `.server` | Lỗi hệ thống / kết nối máy chủ |
| | `transmissionError` | `502` | `transmission_error` | `.carrier` | Lỗi đường truyền |
| | `serviceUnavailable` | `503` | `service_unavailable` | `.server` | Dịch vụ tạm thời không khả dụng |
| | `decline` | `603` | `decline` | `.callee` | Từ chối cuộc gọi |
| **Kết thúc / Trạng thái Client** | `normal` | `1000` | `normal` | — | Kết thúc bình thường / rời cuộc gọi hoặc phòng họp chủ động |
| | `noPushToken` | `1018` | `no_push_token` | — | Chưa đăng ký mã thông báo đẩy cuộc gọi |
| | `notReadyForStartCall` | `2002` | `not_ready_for_start_call` | — | Hệ thống chưa sẵn sàng thực hiện cuộc gọi |
| | `invalidPhoneNumber` | `2004` | `invalid_phone_number` | — | Số điện thoại không hợp lệ |
| | `noDataFromServer` | `2005` | `no_data_from_server` | — | Không nhận được dữ liệu phản hồi từ máy chủ |
| | `endCallBeforeServerStartCall` | `2006` | `end_call_before_server_start_call` | — | Cuộc gọi kết thúc trước khi hoàn tất thiết lập |
| | `noCallCreated` | `2007` | `no_call_created` | — | Không thể khởi tạo cuộc gọi |
| | `dataInvalid` | `2008` | `data_invalid` | — | Dữ liệu không hợp lệ |
| | `noVBotUser` | `2009` | `no_vbot_user` | — | Không tìm thấy thông tin tài khoản |
| | `authenticationFailed` | `2010` | `authentication_failed` | — | Xác thực thất bại |
| | `anotherCallInProgress` | `2011` | `another_call_in_progress` | — | Đang có cuộc gọi hoặc phòng họp khác đang diễn ra |
| | `reportIncomingCallFailed` | `2016` | `report_incoming_call_failed` | — | Không thể tiếp nhận cuộc gọi đến |
| | `alertDataNotFound` | `2017` | `alert_data_not_found` | — | Dữ liệu thông báo cuộc gọi đến không hợp lệ |
| | `setupEndpointFailed` | `2019` | `setup_endpoint_failed` | — | Khởi tạo dịch vụ cuộc gọi thất bại |
| | `callActionFailed` | `2020` | `call_action_failed` | — | Thực thi hành động cuộc gọi thất bại |
| | `noAccount` | `2022` | `no_account` | — | Tài khoản chưa được cấu hình |
| | `incomingCallTimeout` | `2023` | `incoming_call_timeout` | — | Cuộc gọi đến hết thời gian chờ / cuộc gọi nhỡ |
| **Bổ sung v2.0** | `featureUnavailable` | `2045` | `feature_unavailable` | — | Tính năng không có trong gói đã cài hoặc chưa hỗ trợ trên phiên bản iOS hiện tại |
| | `waitingRoomRequired` | `2046` | `waiting_room_required` | — | Phòng họp yêu cầu chờ chủ phòng duyệt |
| | `waitingRoomRejected` | `2047` | `waiting_room_rejected` | — | Yêu cầu tham gia phòng họp bị từ chối |
| | `waitingRoomTimeout` | `2048` | `waiting_room_timeout` | — | Hết thời gian chờ duyệt vào phòng họp |
| | `roomEnded` | `2049` | `room_ended` | — | Phòng họp đã kết thúc / bị chủ phòng đóng cho tất cả |
| | `removedFromRoom` | `2050` | `removed_from_room` | — | Đã bị mời ra khỏi phòng họp |
| | `acceptedElsewhere` | `2051` | `accepted_elsewhere` | — | Cuộc gọi đã được trả lời ở thiết bị khác |
| | `networkError` | `2052` | `network_error` | — | Mất kết nối mạng cục bộ trên thiết bị |
| | `unknownError` | `9996` | `unknown_error` | — | Lỗi chưa xác định |
| | `microphonePermissionDenied` | `9999` | `microphone_permission_denied` | — | Chưa cấp quyền truy cập micro |

## Xem thêm

Nếu ứng dụng cần **tự dựng hoàn toàn giao diện** cuộc gọi và phòng họp (SwiftUI hoặc UIKit) thay cho màn hình tích hợp sẵn của SDK, xem thêm hướng dẫn nâng cao tại [Tùy biến giao diện (Custom UI)](/ios-sdk/custom-ui).
