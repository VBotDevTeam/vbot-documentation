---
outline: deep
---

# Hướng dẫn sử dụng

Hướng dẫn sử dụng VBot iOS SDK.

## Cấu hình dự án

### Bật Voip trong dự án Xcode

Chọn **Xcode Project → Capabilities**

Thêm **Background Modes** và **Push Notifications**

Ở **Background Modes,** Bật **Audio, AirPlay, and Picture in Picture |** **Voice over IP | Background Fetch | Remote Notifications**

Mở tệp **info.plist** và thêm key sau

```xml
<key>NSMicrophoneUsageDescription</key>
<string>Microphone access is necessary to be able to make calls.</string>
<!-- Bổ sung nếu dùng tính năng gọi video / phòng họp (v2.0.0 Beta) -->
<key>NSCameraUsageDescription</key>
<string>Camera access is necessary for video calls and meetings.</string>
```

Lưu ý:

Khi khởi chạy dự án mà Xcode trả về lỗi

“Sandbox: rsync.samba (13105) deny(1) file-write-create”

Thực hiện chỉnh sửa sau:

Trong **Build Settings**, tìm **User Script Sandboxing**: Chọn **No**

## Sử dụng SDK

### AppDelegate.swift

#### Khởi tạo

Trong hàm **application didFinishLaunchingWithOptions**, gọi hàm khởi tạo `VBotPhone`, cấu hình `voipRegistry` và (ở `v2.0.0` Beta) gọi `application.registerForRemoteNotifications()` để nhận thêm thông báo đẩy cho cuộc gọi thoại/video:

```swift
import UIKit
import PushKit
import VBotPhoneSDK
#if canImport(VBotPhoneMeet)
import VBotPhoneMeet // SwiftPM (`VBotPhoneMeetSDK`); với CocoaPods chỉ cần `import VBotPhoneSDK`
#endif

// Khởi tạo đầy đủ với các cấu hình tùy chọn
let config = VBotConfig(
    supportPopupCall: false,            // Mặc định: false. Cho phép hiển thị popup cuộc gọi.
    includesCallsInRecents: true,       // Mặc định: false. Cho phép lưu lịch sử cuộc gọi vào nhật ký cuộc gọi hệ thống qua CallKit.
    iconTemplateImageData: UIImage(named: "callkit-icon")?.pngData(), // Ảnh icon hiển thị trên giao diện CallKit.
    environment: .production,           // Môi trường API. Mặc định là .production.
    customBaseUrl: nil,                 // URL API tùy chỉnh nếu muốn cấu hình thủ công (ghi đè cấu hình môi trường).
    // Tham số từ v2.0.0 (Dự kiến / Beta):
    enableMeet: true,                   // Mặc định: true. Tự động bật Zero-Config SSO cho gọi thoại/video & phòng họp.
    customMeetBaseUrl: nil,             // URL tùy chỉnh (tùy chọn).
    meetTokenProvider: nil              // Provider cấp token tùy chỉnh (tùy chọn, mặc định nil dùng Zero-Config SSO).
)

VBotPhone.sharedInstance.setup(with: config)

voipRegistry = PKPushRegistry(queue: .main)
voipRegistry!.desiredPushTypes = [.voIP]
voipRegistry!.delegate = self

// Bắt buộc thêm từ v2.0.0 Beta nếu dùng gọi thoại/video & Cuộc gọi nhóm:
application.registerForRemoteNotifications()
```

Trong đó:

- **supportPopupCall**: Cho phép hoặc từ chối hiển thị popup cuộc gọi của SDK.
- **includesCallsInRecents**: Hiển thị lịch sử cuộc gọi trong app Điện thoại của iOS.
- **iconTemplateImageData**: Icon được hiển thị trong màn hình cuộc gọi CallKit.
- **environment**: Chỉ định môi trường kết nối API (`.production`, `.staging`, `.sandbox`).
- **customBaseUrl**: Đường dẫn API URL tùy chọn nếu bạn muốn kết nối trực tiếp đến endpoint riêng. Ghi đè cấu hình từ `environment`.
- **enableMeet** *(v2.0.0 Beta)*: Bật/tắt tự động đồng bộ tính năng gọi thoại/video, Cuộc gọi nhóm và Phòng họp khi `connect()`.
- **customMeetBaseUrl** & **meetTokenProvider** *(v2.0.0 Beta)*: Tùy biến URL hoặc cơ chế cấp token riêng cho Meet khi cần.

#### iOS History Call handle

Nếu trong VBotConfig có set **includesCallsInRecents** là true thì trong app Phone của iOS sẽ hiển thị lịch sử cuộc gọi.

Khi khách hàng tap vào 1 lịch sử cuộc gọi, app sẽ mở ra.
Hãy dùng code sau để handle

```swift
import Intents

func application(_ application: UIApplication, continue userActivity: NSUserActivity, restorationHandler: @escaping ([UIUserActivityRestoring]?) -> Void) -> Bool {

        switch userActivity.activityType {
        case "INStartAudioCallIntent":
            return handleStartCallIntent(
                INStartAudioCallIntent.self,
                userActivity: userActivity,
                contacts: \.contacts,
            )

        case "INStartCallIntent":
            if #available(iOS 13.0, *) {
                return handleStartCallIntent(
                    INStartCallIntent.self,
                    userActivity: userActivity,
                    contacts: \.contacts,
                )
            } else {
                return false
            }

        default:
            return false
        }
    }

private func handleStartCallIntent<T: INIntent>(
        _ intentType: T.Type,
        userActivity: NSUserActivity,
        contacts: KeyPath<T, [INPerson]?>,
    ) -> Bool {
        let intent = userActivity.interaction?.intent

        guard let intent = intent as? T else {
            return false
        }

        if let person =  intent[keyPath: contacts]?.first {
            let displayName = person.displayName

            let result = VBotPhone.sharedInstance.getCallIntentFromUserActivity(displayName)
            // result này chứa name và number của người gọi. Từ đây app có thể dùng hàm startOutgoingCall để thực hiện cuộc gọi đi
        }

        return true
    }
```

#### Cuộc gọi đến (PushKit & APNs)

Thêm hàm lắng nghe sự kiện của PushKit (Thông báo cuộc gọi) và chuyển tiếp thông báo đẩy APNs trong `AppDelegate` (bắt buộc với gọi video & Cuộc gọi nhóm ở `v2.0.0` Beta):

```swift
import PushKit

extension AppDelegate: PKPushRegistryDelegate {
    nonisolated func pushRegistry(_ registry: PKPushRegistry, didUpdate pushCredentials: PKPushCredentials, for type: PKPushType) {

            guard let token = registry.pushToken(for: .voIP) else {
                // Không lấy được token
                return
            }

            let pushToken = token.map { String(format: "%.2hhx", $0) }.joined()

            // Lưu token này lại, dùng khi connect account
            // savePushToken(pushToken)


    }

    nonisolated func pushRegistry(_ registry: PKPushRegistry, didReceiveIncomingPushWith payload: PKPushPayload, for type: PKPushType, completion: @escaping () -> Void) {

        // Nếu payload có loại là .voIP thì gọi hàm startIncomingCall để khởi tạo cuộc gọi
        if type == .voIP {
            VBotPhone.sharedInstance.startIncomingCall(
                payload: payload,
                completion: completion
            )

        } else {
            completion()
        }

    }

}

// Bổ sung từ v2.0.0 Beta: đăng ký và chuyển tiếp APNs Push cho gọi video & Cuộc gọi nhóm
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

### Connect SDK (Zero-Config SSO)

```swift
VBotPhone.sharedInstance.connect(token: token, pushkitToken: pushKitToken) { displayName, error in
    if let error = error as NSError? {
        // login error
        return
    }
    // login successful
    // (v2.0.0 Beta) Nếu enableMeet = true và dự án bật Meet, SDK tự kích hoạt phiên gọi thoại/video & phòng họp:
    let meetReady = VBotPhone.sharedInstance.isMeetAvailable()
}
```

<!-- | SIP                                 | endedBy   |
| ----------------------------------- | --------- |
| 400–402, 405–408, 412–413, 416, 500 | `server`  |
| 403, 409, 411, 486, 603             | `callee`  |
| 404, 410, 414, 480, 502             | `carrier` |
| 415                                 | `system`  |
| 487                                 | `caller`  | -->

Trong đó:

- **token**: Token SDK của tài khoản VBot <br>
- **pushkitToken**: Pushkit token đã lưu từ bước trước <br>
- **error**: Lỗi trả về khi đăng nhập không thành công

### Disconnect SDK

```SWIFT
VBotPhone.sharedInstance.disconnect { error in
	if let error = error as NSError? {
		// logout error
		return
	}
	 // logout error
}
```

### Lấy danh sách hotline

```SWIFT
VBotPhone.sharedInstance.getHotlines { hotlines, error in
	if error != nil {
		// get hotline error
		return
	}
	// get hotline successful
}
```

### Gọi đi

```swift
VBotPhone.sharedInstance.startOutgoingCall(
    displayName: "Nguyễn Văn A",
    number: "0901234567",
    hotline: "1900xxxx",
    externalCallId: "ext-call-123"  // Mã định danh cuộc gọi từ hệ thống ngoài (Tùy chọn)
) { success, error in
    if success {
        // Bắt đầu cuộc gọi đi thành công
    } else {
        // Lỗi khởi tạo cuộc gọi đi (lỗi nằm trong biến error)
    }
}
```

Trong đó:

- **displayName**: Tên người nhận hiển thị trên CallKit.
- **number**: Số điện thoại cần gọi.
- **hotline**: Số hotline sử dụng.
- **externalCallId** _(tùy chọn)_: Mã cuộc gọi từ hệ thống bên ngoài, dùng để liên kết dữ liệu cuộc gọi.

  <div class="note">
  <strong>Giá trị <code>externalCallId</code> phải thỏa các điều kiện sau:</strong>
  <ul>
    <li>Độ dài tối đa: <strong>32 ký tự</strong>.</li>
    <li>Ký tự hợp lệ: chữ thường (<code>a</code>–<code>z</code>) và chữ số (<code>0</code>–<code>9</code>).</li>
    <li><strong>Không</strong> chứa ký tự đặc biệt, chữ in hoa hoặc khoảng trắng.</li>
  </ul>
  </div>

### Gác máy

```SWIFT
// Tắt call
VBotPhone.sharedInstance.endCall { error in
	if let error = error as NSError? {
		return
	}
}
```

### Các hành động khác trong cuộc gọi

```SWIFT
// Bật tắt mic
VBotPhone.sharedInstance.muteCall()

// Bật tắt loa ngoài
VBotPhone.sharedInstance.onOffSpeaker()
```

## Lắng nghe các sự kiện (Delegate)

Đăng ký nhận các sự kiện cuộc gọi:

```swift
// Đăng ký nhận delegate
VBotPhone.sharedInstance.addDelegate(self)

// Hủy đăng ký nhận delegate
deinit {
    VBotPhone.sharedInstance.removeDelegate(self)
}
```

Các delegate method được cung cấp bởi `VBotPhoneDelegate`:

```swift
protocol VBotPhoneDelegate {
    // Trạng thái cuộc gọi thay đổi
    func callStateChanged(state: VBotCallState)

    // Cuộc gọi đi đã bắt đầu
    func callStarted()

    // Cuộc gọi đến được chấp nhận (Khi user chọn chấp nhận cuộc gọi)
    func callAccepted()

    // Cuộc gọi kết thúc, đi kèm nguyên nhân và bên kết thúc cuộc gọi
    func callEnded(reason: VBotEndCallReason, endedBy: VBotCallEndParty)

    // Trạng thái quyền truy cập microphone
    func microphonePermission(status: AVAudioSession.RecordPermission)

    // Trạng thái tắt/mở âm microphone thay đổi
    func callMuteStateDidChange(muted: Bool)

    // Nhận externalCallId (chỉ gọi 1 lần duy nhất khi bắt đầu cuộc gọi có chứa ID này, nếu không nil hoặc không rỗng)
    func didReceiveExternalCallId(_ externalCallId: String)

    // Yêu cầu hiển thị giao diện cuộc gọi
    func showCallVC()

    // Yêu cầu quay lại giao diện cuộc gọi
    func returnToCallVC()

    // Yêu cầu ẩn giao diện cuộc gọi
    func hideCallVC()

    // Mất kết nối mạng
    func networkIsUnreachable()

    // Kết nối mạng thay đổi
    func internetConnectionChanged()
}
```

---

## Gọi Video, Cuộc gọi nhóm & Phòng họp (`iOS 15.0+` — `v2.0.0` Beta)

::: info Yêu cầu phiên bản & module import
Tính năng gọi thoại/video 1-1, **Cuộc gọi nhóm** và **Phòng họp trực tuyến** khả dụng từ `iOS 15.0+` khi cài đặt **`VBotPhoneMeetSDK`** (SwiftPM) hoặc **`pod 'VBotPhoneSDK/Meet'`** (CocoaPods), và tự động đồng bộ phiên đăng nhập sau khi gọi `VBotPhone.sharedInstance.connect(token:pushkitToken:)` với `enableMeet: true`.
- **SwiftPM:** cần import cả `VBotPhoneSDK` và `VBotPhoneMeet`.
- **CocoaPods:** chỉ cần `import VBotPhoneSDK`.
:::

### Kiểm tra khả dụng

```swift
import UIKit
import VBotPhoneSDK
#if canImport(VBotPhoneMeet)
import VBotPhoneMeet
#endif

guard #available(iOS 15.0, *),
      VBotPhone.sharedInstance.isMeetAvailable(),
      let meet = VBotPhone.sharedInstance.meet else {
    return
}
```

### Gọi thoại/video 1-1 & mở rộng thành Cuộc gọi nhóm

Khi người dùng đang trong cuộc gọi 1-1 và thêm người, cuộc gọi tiếp tục diễn ra liền mạch dưới dạng **Cuộc gọi nhóm**:

```swift
// Gọi theo userId nội bộ (âm thanh hoặc video)
meet.startCall(userId: "user_123", video: true, from: self) { callVC, error in
    if let error {
        print("Không thể thực hiện cuộc gọi: \(error.localizedDescription)")
    }
}

// Gọi theo externalUserId (từ hệ thống đối tác)
meet.startCall(
    externalUserId: "ext_456",
    callerName: "Nguyễn Văn A",
    video: true,
    from: self
) { callVC, error in
    // Xử lý kết quả cuộc gọi
}
```

### Phòng họp trực tuyến

```swift
// 1. Tạo và tham gia phòng họp mới
meet.createAndJoinMeeting(
    title: "Họp giao ban",
    waitingRoomEnabled: false,
    showPreJoin: true,
    from: self
) { roomVC, roomCode, error in
    if let roomCode {
        print("Mã phòng họp: \(roomCode)")
    }
}

// 2. Tham gia phòng họp đã có bằng mã
meet.joinMeeting(code: "abc-def-ghi", showPreJoin: true, from: self) { roomVC, error in
    if let error {
        print("Không thể vào phòng họp: \(error.localizedDescription)")
    }
}

// 3. Tham gia phòng họp với tư cách khách (không cần đăng nhập tài khoản)
meet.joinAsGuest(
    code: "abc-def-ghi",
    displayName: "Khách mời",
    showPreJoin: true,
    from: self
) { roomVC, error in
    if let error {
        print("Không thể tham gia phòng họp: \(error.localizedDescription)")
    }
}
```

### Lắng nghe sự kiện (`VBotPhoneMeetDelegate`) & điều khiển trạng thái

```swift
meet.delegate = self

if meet.hasActiveCall() {
    meet.endActiveCall { error in
        // Xử lý sau khi kết thúc cuộc gọi
    }
}
```

Các callback tùy chọn trong `VBotPhoneMeetDelegate`:
- `meet(_:didStartCall:video:)` — Cuộc gọi 1-1 vừa bắt đầu
- `meet(_:didChangeCallState:callId:)` — Trạng thái cuộc gọi thay đổi
- `meet(_:didEscalateToGroupCall:callId:)` — Cuộc gọi 1-1 đã chuyển sang **Cuộc gọi nhóm**
- `meet(_:didEndCall:reason:)` — Cuộc gọi kết thúc
- `meet(_:didJoinMeeting:isHost:)`, `meet(_:didLeaveMeeting:)`, `meet(_:didEndMeetingForAll:)` — Vòng đời phòng họp
- `meet(_:didRequestInviteParticipantForCode:from:)`, `meet(_:didRequestMinimizeToPip:)`, `meetDidReceiveIncomingCallUI(_:viewController:callerName:isVideo:)`
- `meet(_:didFailWithError:)` — Lỗi phát sinh (domain `"vn.vbot.phone.meet"`)

::: warning Loại trừ lẫn nhau giữa cuộc gọi tổng đài và gọi video/phòng họp
Nếu một cuộc gọi tổng đài đang diễn ra, thao tác gọi video / vào phòng họp (và ngược lại) sẽ trả về lỗi bận (`VBotEndCallReason.anotherCallInProgress` / `2011`).
:::

## Xem thêm

### VBotEndCallReason

Enum nguyên nhân kết thúc cuộc gọi, nhận qua `callEnded(reason:endedBy:)`. Kiểu `Int` (`@objc`), truy cập giá trị số qua `reason.rawValue`, tên ổn định qua `reason.key` và mô tả qua `reason.description`. `endedBy` là `VBotCallEndParty` (`caller`, `callee`, `system`, `server`, `carrier`, `unknown`). Callback cũ `callEnded(reason:)` vẫn tương thích ngược.

::: warning Lưu ý

- **Cuộc gọi nội bộ VBot:** `VBotEndCallReason` do VBot trực tiếp sinh ra và phản ánh chính xác trạng thái thực tế.
- **Các cuộc gọi thông thường:** Hệ thống chỉ tiếp nhận và truyền tải lại mã do nhà mạng trả về. Hệ thống không nắm được hành động thực tế của người dùng.
- **Đối với trường hợp "Người nhận bật chế độ không làm phiền trên điện thoại":** Cả VBot lẫn nhà mạng đều không thể xác định được trạng thái này để trả về mã phản hồi chính xác. Các dev cần lưu ý khi thiết kế logic xử lý ngoại lệ hoặc hiển thị thông báo phía client.

:::

```swift
func callEnded(reason: VBotEndCallReason, endedBy: VBotCallEndParty) {
    switch reason {
    case .normaly:
        // Cuộc gọi kết thúc bình thường
        break
    case .busy, .decline, .temporarilyUnavailable:
        // Đầu bên kia không nhận cuộc gọi
        break
    default:
        print("Cuộc gọi kết thúc: \(reason.key), bởi \(endedBy.key)")
    }
}
```

| Case                           | rawValue | Ý nghĩa                                             |
| ------------------------------ | -------- | --------------------------------------------------- |
| `normaly`                      | 1000     | Cuộc gọi kết thúc bình thường                       |
| `busy`                         | 1001     | Máy bận                                             |
| `timeOut`                      | 1004     | Hết thời gian chờ kết nối                           |
| `noPushToken`                  | 1018     | Chưa đăng ký push notification                      |
| `notReadyForStartCall`         | 2002     | Chưa sẵn sàng để gọi đi / khởi tạo không thành công |
| `invalidPhoneNumber`           | 2004     | Số điện thoại không hợp lệ                          |
| `noDataFromServer`             | 2005     | Không có dữ liệu từ máy chủ                         |
| `endCallBeforeServerStartCall` | 2006     | Cuộc gọi kết thúc khi chưa kết nối                  |
| `noCallCreated`                | 2007     | Lỗi khi khởi tạo cuộc gọi                           |
| `dataInvalid`                  | 2008     | Dữ liệu không hợp lệ                                |
| `noVBotUser`                   | 2009     | Không tìm thấy thông tin tài khoản                  |
| `authenticatedFailed`          | 2010     | Xác thực thất bại                                   |
| `anotherCallInProgress`        | 2011     | Đang có cuộc gọi khác                               |
| `decline`                      | 2013     | Từ chối cuộc gọi                                    |
| `temporarilyUnavailable`       | 2014     | Không liên lạc được                                 |
| `reportNewIncomingCallFailed`  | 2016     | Không thể tiếp nhận cuộc gọi đến                    |
| `alertDataNotFound`            | 2017     | Dữ liệu thông báo không hợp lệ                      |
| `setupEndpointFailed`          | 2019     | Khởi tạo dịch vụ gọi thất bại                       |
| `requestCallKitActionFailed`   | 2020     | Thực thi hành động cuộc gọi thất bại                |
| `noAccount`                    | 2022     | Tài khoản chưa được cấu hình                        |
| `incomingCallTimeout`          | 2023     | Cuộc gọi đến hết thời gian chờ                      |
| `destinationNotFound`          | 2024     | Không tìm thấy số đích                              |
| `projectExpired`               | 2025     | Dự án đã hết hạn                                    |
| `callerCanceled`               | 2026     | Người gọi đã hủy                                    |
| `connectionError`              | 2027     | Lỗi kết nối                                         |
| `transmissionError`            | 2028     | Lỗi đường truyền                                    |
| `incorrectInformation`         | 2029     | Thông tin không chính xác                           |
| `unauthenticated`              | 2030     | Chưa xác thực                                       |
| `insufficientBalance`          | 2031     | Số dư không đủ                                      |
| `recipientBlocksCalls`         | 2032     | Người nhận chặn cuộc gọi                            |
| `callIntervalNotAllowed`       | 2033     | Không được phép gọi trong khung giờ này             |
| `memberNotActivated`           | 2034     | Thành viên chưa kích hoạt                           |
| `memberNotInProject`           | 2035     | Thành viên không thuộc dự án                        |
| `doNotDisturb`                 | 2036     | Không làm phiền                                     |
| `destinationGone`              | 2037     | Số đích không còn tồn tại                           |
| `recipientAbsent`              | 2038     | Người nhận vắng mặt                                 |
| `packageExpired`               | 2039     | Gói cước đã hết hạn                                 |
| `hotlineTelcoNotSupported`     | 2040     | Hotline không hỗ trợ nhà mạng                       |
| `telcoNotFound`                | 2041     | Không tìm thấy nhà mạng                             |
| `invalidParameter`             | 2042     | Tham số không hợp lệ                                |
| `userNotInGroup`               | 2043     | Thành viên không thuộc nhóm                         |
| `doNotCall`                    | 2044     | Người nhận chặn cuộc gọi tiếp thị/quảng cáo         |
| `unknownError`                 | 9996     | Lỗi chưa xác định                                   |
| `microphonePermissionDenied`   | 9999     | Chưa cấp quyền microphone                           |

<!--
| SIP                                 | endedBy   |
| ----------------------------------- | --------- |
| 400–402, 405–408, 412–413, 416, 500 | `server`  |
| 403, 409, 411, 486, 603             | `callee`  |
| 404, 410, 414, 480, 502             | `carrier` |
| 415                                 | `system`  |
| 487                                 | `caller`  | -->

#### Bảng tổng hợp trạng thái do Nhà mạng viễn thông trả về

| Case                     | rawValue |      endedBy      | Ý nghĩa                                                                 |
| :----------------------- | :------: | :---------------: | :---------------------------------------------------------------------- |
| `destinationNotFound`    |   2024   |    `nhà mạng`     | Không tìm thấy số đích                                                  |
| `destinationGone`        |   2037   |    `nhà mạng`     | Số đích không còn tồn tại                                               |
| `temporarilyUnavailable` |   2014   |    `nhà mạng`     | Không liên lạc được                                                     |
| `transmissionError`      |   2028   |    `nhà mạng`     | Lỗi đường truyền                                                        |
| `busy`                   |   1001   |     `callee`      | Máy bận                                                                 |
| `decline`                |   2013   |     `callee`      | Từ chối cuộc gọi                                                        |
| `recipientAbsent`        |   2038   |     `callee`      | Người nhận vắng mặt                                                     |
| `recipientBlocksCalls`   |   2032   |     `callee`      | Người nhận chặn cuộc gọi                                                |
| `doNotCall`              |   2044   |     `callee`      | Thuê bao từ chối cuộc gọi quảng cáo / thuộc danh sách DNC (Do Not Call) |
| `normaly`                |   1000   | `caller`/`callee` | Cuộc gọi kết thúc bình thường                                           |

Bảng mã trên cũng dùng cho lỗi trả về từ các hàm SDK: lỗi là `NSError` với `code` trùng `rawValue` tương ứng.

```swift
VBotPhone.sharedInstance.startOutgoingCall(
    displayName: "Nguyễn Văn A",
    number: "0901234567",
    hotline: "1900xxxx"
) { success, error in
    guard let error = error else { return }

    if error.code == VBotEndCallReason.anotherCallInProgress.rawValue {
        // Đang có cuộc gọi khác
    }
    print("Gọi đi thất bại: \(error.localizedDescription)")
}
```

::: tip Đối chiếu với Android SDK
Android SDK dùng enum `VBotEndCallReason` với **tên case và mã số giống hoàn toàn** bảng trên, nên logic xử lý mã lỗi dùng chung được cho cả hai nền tảng.
:::

---

## Sử dụng với Objective-C

SDK tương thích hoàn toàn để sử dụng từ dự án Objective-C.

### 1. Import Module

Import module trong tệp `.m` hoặc `.mm` của bạn:

```objc
// SwiftPM (`VBotPhoneMeetSDK`): import cả 2 module
@import VBotPhoneSDK;
@import VBotPhoneMeet;

// CocoaPods (`pod 'VBotPhoneSDK/Meet'` hoặc chỉ gọi thoại tổng đài): chỉ cần
// @import VBotPhoneSDK;
```

### 2. Khởi tạo SDK trong AppDelegate

```objc
- (BOOL)application:(UIApplication *)application didFinishLaunchingWithOptions:(NSDictionary *)launchOptions {
    NSData *iconData = UIImagePNGRepresentation([UIImage imageNamed:@"callkit-icon"]);

    // Selector 5 tham số gốc được giữ tương thích ngược (mặc định enableMeet:YES ở v2.0.0 Beta)
    VBotConfig *config = [[VBotConfig alloc] initWithSupportPopupCall:NO
                                               includesCallsInRecents:YES
                                                iconTemplateImageData:iconData
                                                          environment:VBotEnvironmentProduction
                                                        customBaseUrl:nil];

    // Hoặc dùng initializer đầy đủ để cấu hình Meet (v2.0.0 Beta):
    // VBotConfig *config = [[VBotConfig alloc] initWithSupportPopupCall:YES
    //                                            includesCallsInRecents:YES
    //                                             iconTemplateImageData:iconData
    //                                                       environment:VBotEnvironmentProduction
    //                                                     customBaseUrl:nil
    //                                                        enableMeet:YES
    //                                                 customMeetBaseUrl:nil
    //                                                 meetTokenProvider:nil];

    [[VBotPhone sharedInstance] setupWith:config];
    [application registerForRemoteNotifications];
    return YES;
}
```

### 3. Thực hiện cuộc gọi đi (Outgoing Call)

```objc
[[VBotPhone sharedInstance] startOutgoingCallWithDisplayName:@"Nguyễn Văn A"
                                                      number:@"0901234567"
                                                     hotline:@"1900xxxx"
                                              externalCallId:@"ext-call-123" // nil nếu không sử dụng
                                                  completion:^(BOOL success, NSError * _Nullable error) {
        if (success) {
            NSLog(@"Gọi đi thành công");
        } else {
            NSLog(@"Gọi đi thất bại với lỗi: %@", error.localizedDescription);
        }
    }];
```

#### 4. Nhận sự kiện cuộc gọi qua Delegate

```objc
@interface ViewController () <VBotPhoneDelegate>
@end

@implementation ViewController

- (void)viewDidLoad {
    [super viewDidLoad];
    [[VBotPhone sharedInstance] addDelegate:self];
}

- (void)dealloc {
    [[VBotPhone sharedInstance] removeDelegate:self];
}

#pragma mark - VBotPhoneDelegate

- (void)callStateChangedWithState:(enum VBotCallState)state {
    NSLog(@"Trạng thái cuộc gọi thay đổi: %ld", (long)state);
}

- (void)callStarted {
    NSLog(@"Cuộc gọi đi đã bắt đầu");
}

- (void)callAccepted {
    NSLog(@"Cuộc gọi đã được chấp nhận");
}

- (void)callEndedWithReason:(enum VBotEndCallReason)reason
                     endedBy:(enum VBotCallEndParty)endedBy {
    NSLog(@"Cuộc gọi kết thúc: %@, bởi %@", reason.key, endedBy.key);
}

- (void)didReceiveExternalCallId:(NSString *)externalCallId {
    NSLog(@"Nhận được External Call ID: %@", externalCallId);
}

@end
```

### 5. Gọi Video, Cuộc gọi nhóm & Phòng họp trong Objective-C (`iOS 15.0+` — `v2.0.0` Beta)

```objc
@interface CallViewController () <VBotPhoneMeetDelegate>
@end

@implementation CallViewController

- (void)startVideoCall {
    if (@available(iOS 15.0, *)) {
        VBotPhone *phone = [VBotPhone sharedInstance];
        if (![phone isMeetAvailable]) {
            return;
        }
        VBotPhoneMeet *meet = phone.meet;
        meet.delegate = self;

        [meet startCallWithUserId:@"user_123"
                            video:YES
                             from:self
                       completion:^(UIViewController * _Nullable callVC, NSError * _Nullable error) {
            if (error) {
                NSLog(@"Không thể thực hiện cuộc gọi: %@", error.localizedDescription);
            }
        }];
    }
}

#pragma mark - VBotPhoneMeetDelegate

- (void)meet:(VBotPhoneMeet *)meet didEscalateToGroupCall:(NSString * _Nullable)roomCode callId:(NSString *)callId API_AVAILABLE(ios(15.0)) {
    NSLog(@"Đã chuyển sang cuộc gọi nhóm: %@", callId);
}

- (void)meet:(VBotPhoneMeet *)meet didEndCall:(NSString *)callId reason:(NSString *)reason API_AVAILABLE(ios(15.0)) {
    NSLog(@"Kết thúc cuộc gọi %@: %@", callId, reason);
}
@end
```

> Trong Objective-C, lưu ý sử dụng selector `startCallWithExternalUserId:callerName:video:from:completion:`, `createAndJoinMeetingWithTitle:waitingRoomEnabled:showPreJoin:from:completion:`, `joinMeetingWithCode:showPreJoin:from:completion:` và `joinAsGuestWithCode:displayName:showPreJoin:from:completion:` cho các luồng tương ứng.
