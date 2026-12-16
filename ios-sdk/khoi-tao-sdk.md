---
outline: deep
---

# Khởi tạo & Kết nối

Hướng dẫn cấu hình dự án Xcode, tham số `VBotConfig`, khởi tạo `VBotPhone.sharedInstance`, kết nối tài khoản, tiếp nhận PushKit và xử lý gọi lại từ lịch sử cuộc gọi iOS (`1.x`).

## 1. Cấu hình dự án Xcode

### Quyền nền & Thông báo đẩy

1. Chọn <span class="highlight-text">Xcode Project</span> → <span class="highlight-text">Signing & Capabilities</span>.
2. Thêm <span class="highlight-text">Background Modes</span> và <span class="highlight-text">Push Notifications</span>.
3. Trong **Background Modes**, tích chọn: **Audio, AirPlay, and Picture in Picture** | **Voice over IP** | **Background Fetch** | **Remote Notifications**.

![ios1](/iOSSDK/ios1.png)

### Quyền micro trong `Info.plist`

Mở tệp `Info.plist` và thêm khóa yêu cầu quyền truy cập micro:

```xml
<key>NSMicrophoneUsageDescription</key>
<string>Microphone access is necessary to be able to make calls.</string>
```

> **Lưu ý lỗi build Xcode:** Nếu khi chạy dự án Xcode trả về lỗi `"Sandbox: rsync.samba (13105) deny(1) file-write-create"`, hãy vào **Build Settings**, tìm **User Script Sandboxing** và chuyển thành **No**.

## 2. Tham số cấu hình (`VBotConfig`)

| Tham số | Kiểu (Swift) | Mặc định | Mô tả |
| --- | --- | --- | --- |
| `supportPopupCall` | `Bool` | `false` | Cho phép hoặc từ chối hiển thị popup cuộc gọi của SDK |
| `includesCallsInRecents` | `Bool` | `false` | Lưu lịch sử cuộc gọi vào Nhật ký gần đây của ứng dụng Điện thoại iOS |
| `iconTemplateImageData` | `Data?` | `nil` | Ảnh biểu tượng hiển thị trên màn hình cuộc gọi hệ thống iOS |
| `environment` | `VBotEnvironment` | `.production` | Môi trường kết nối API (`.production`, `.staging`, `.sandbox`) |
| `customBaseUrl` | `String?` | `nil` | URL API tùy chỉnh để kết nối đến endpoint riêng (ghi đè `environment`) |

## 3. Khởi tạo (`setup`), Kết nối (`connect`) & Ngắt kết nối (`disconnect`)

Trong `application(_:didFinishLaunchingWithOptions:)`, khởi tạo `VBotPhone.sharedInstance.setup(with: config)` và đăng ký `PKPushRegistry` để nhận VoIP Push token. Sau khi lấy được token thành viên (xem [Cấp phát Token từ Backend](/web/backend-provisioning)) và `pushKitToken`, gọi `connect(...)`.

::: code-group

```swift [Swift]
import PushKit
import VBotPhoneSDK

// 1. Khởi tạo cấu hình & PushRegistry trong didFinishLaunchingWithOptions
let config = VBotConfig(
    supportPopupCall: false,
    includesCallsInRecents: true,
    iconTemplateImageData: UIImage(named: "call-icon")?.pngData(),
    environment: .production,
    customBaseUrl: nil
)

VBotPhone.sharedInstance.setup(with: config)

voipRegistry = PKPushRegistry(queue: .main)
voipRegistry?.desiredPushTypes = [.voIP]
voipRegistry?.delegate = self

// 2. Kết nối tài khoản SDK
VBotPhone.sharedInstance.connect(token: token, pushkitToken: pushKitToken) { displayName, error in
    if let error = error as NSError? {
        // Đăng nhập thất bại
        return
    }
    // Đăng nhập thành công — displayName là tên hiển thị tài khoản
}

// 3. Ngắt kết nối / Đăng xuất
VBotPhone.sharedInstance.disconnect { error in
    if let error = error as NSError? {
        // Đăng xuất thất bại
        return
    }
    // Đăng xuất thành công
}
```

```objc [Objective-C]
@import VBotPhoneSDK;

// 1. Khởi tạo SDK trong AppDelegate
- (BOOL)application:(UIApplication *)application didFinishLaunchingWithOptions:(NSDictionary *)launchOptions {
    NSData *iconData = UIImagePNGRepresentation([UIImage imageNamed:@"call-icon"]);

    VBotConfig *config = [[VBotConfig alloc] initWithSupportPopupCall:NO
                                               includesCallsInRecents:YES
                                                iconTemplateImageData:iconData
                                                          environment:VBotEnvironmentProduction
                                                        customBaseUrl:nil];

    [[VBotPhone sharedInstance] setupWith:config];
    return YES;
}
```

:::

## 4. Tiếp nhận PushKit & Gọi lại từ lịch sử cuộc gọi iOS

### Lắng nghe PushKit (`PKPushRegistryDelegate`)

Lưu lại chuỗi hex `pushToken` khi `didUpdate` để truyền vào `connect(...)`, và chuyển tiếp payload `.voIP` cho SDK qua `startIncomingCall`:

```swift
import PushKit

extension AppDelegate: PKPushRegistryDelegate {
    nonisolated func pushRegistry(
        _ registry: PKPushRegistry,
        didUpdate pushCredentials: PKPushCredentials,
        for type: PKPushType
    ) {
        guard let token = registry.pushToken(for: .voIP) else {
            return
        }

        let pushToken = token.map { String(format: "%.2hhx", $0) }.joined()
        // Lưu pushToken để dùng khi gọi VBotPhone.sharedInstance.connect(...)
    }

    nonisolated func pushRegistry(
        _ registry: PKPushRegistry,
        didReceiveIncomingPushWith payload: PKPushPayload,
        for type: PKPushType,
        completion: @escaping () -> Void
    ) {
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
```

### Xử lý gọi lại từ ứng dụng Điện thoại (`iOS History Call`)

Khi `includesCallsInRecents` được bật (`true`), các cuộc gọi sẽ hiển thị trong nhật ký cuộc gọi của iOS. Khi người dùng chạm vào một mục lịch sử để gọi lại, hãy xử lý `NSUserActivity` trong `AppDelegate`:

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
        if #available(iOS 13.0, *) {
            return handleStartCallIntent(
                INStartCallIntent.self,
                userActivity: userActivity,
                contacts: \.contacts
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
    contacts: KeyPath<T, [INPerson]?>
) -> Bool {
    let intent = userActivity.interaction?.intent
    guard let intent = intent as? T else {
        return false
    }

    if let person = intent[keyPath: contacts]?.first {
        let displayName = person.displayName
        let result = VBotPhone.sharedInstance.getCallIntentFromUserActivity(displayName)
        // result chứa name và number của người nhận để gọi tiếp startOutgoingCall(...)
    }

    return true
}
```

---

**Bước tiếp theo:**
- [Cuộc gọi](/ios-sdk/huong-dan-su-dung) — Lấy hotline, gọi đi, thao tác trong cuộc gọi và `VBotPhoneDelegate`
- [Thông báo đẩy](/ios-sdk/push-notification) — Tạo chứng chỉ VoIP từ Apple Developer và cấu hình trên VBot.vn
