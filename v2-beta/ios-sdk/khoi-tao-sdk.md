---
outline: deep
---

# Khởi tạo & Kết nối

> **Beta · Staging:** Áp dụng cho iOS SDK `2.0.0` trên môi trường `VBotEnvironment.staging`. Xem bản ổn định tại [iOS SDK (1.x)](/ios-sdk/huong-dan-su-dung).

Hướng dẫn cấu hình quyền Xcode, tham số `VBotConfig`, khởi tạo `VBotPhone.sharedInstance`, kết nối tài khoản, tiếp nhận push và gọi lại từ lịch sử iOS.

## 1. Cấu hình dự án Xcode

### Quyền nền & Thông báo đẩy

1. Chọn <span class="highlight-text">Xcode Project</span> → <span class="highlight-text">Signing & Capabilities</span>.
2. Thêm <span class="highlight-text">Background Modes</span> và <span class="highlight-text">Push Notifications</span>.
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

## 2. Tham số cấu hình (`VBotConfig` & `VBotEnvironment`)

| Tham số | Kiểu (Swift) | Mặc định | Mô tả |
| --- | --- | --- | --- |
| `includesCallsInRecents` | `Bool` | `false` | Lưu lịch sử cuộc gọi vào ứng dụng Điện thoại của iOS |
| `iconTemplateImageData` | `Data?` | `nil` | Ảnh biểu tượng hiển thị trên màn hình cuộc gọi hệ thống |
| `environment` | `VBotEnvironment` | `.production` | Môi trường kết nối API (`.production`, `.staging`, `.sandbox`) |
| `customBaseUrl` | `String?` | `nil` | URL API tùy chỉnh (ghi đè `environment`) |
| `enableMeet` | `Bool` | `true` | Tự động kích hoạt gọi thoại/video 1-1, Cuộc gọi nhóm và Phòng họp khi dự án hỗ trợ |
| `useCustomUI` | `Bool` | `false` | `false`: SDK tự mở màn hình mặc định; `true`: tắt toàn bộ UI của SDK để ứng dụng tự dựng giao diện |

::: warning Quy định giao thức `https://` cho `customBaseUrl`
Trong bản phát hành (`Release`), `customBaseUrl` **bắt buộc phải sử dụng giao thức `https://`** (không dùng `http://`; riêng `http://localhost` hoặc `http://127.0.0.1` chỉ được phép trong bản `DEBUG` để kiểm thử cục bộ).
:::

| Giá trị `VBotEnvironment` | Objective-C | URL API |
| --- | --- | --- |
| `.production` _(mặc định)_ | `VBotEnvironmentProduction` | `https://open-api-h01.vbot.vn/v3.0` |
| `.staging` _(khuyên dùng cho Beta)_ | `VBotEnvironmentStaging` | `https://open-api-staging.vbot.vn/v3.0` |
| `.sandbox` | `VBotEnvironmentSandbox` | `https://apivbottest.vpmedia.vn/open-api-v3` |

## 3. Khởi tạo (`setup`), Kết nối (`connect`) & Hotline

Gọi `VBotPhone.sharedInstance.setup(with: config)` một lần khi ứng dụng khởi động, đăng ký `VBotPhoneDelegate` qua `addDelegate(_:)`, cấu hình thông báo đẩy, sau đó gọi `connect(token:pushkitToken:completion:)`. Khi `enableMeet = true` (mặc định), SDK tự động kích hoạt gọi thoại/video 1-1, Cuộc gọi nhóm và Phòng họp mà không cần bước đăng nhập riêng.

- **`token`**: Token định danh thành viên *(bắt buộc)* — cấp phát từ backend đối tác ([Cấp phát Token từ Backend](/web/backend-provisioning)) hoặc sao chép từ cổng quản trị (`Cài đặt nhóm → Thành viên → Lấy Token SDK`) khi kiểm thử Staging.
- **`pushkitToken`**: Chuỗi hex token từ `PKPushRegistry` (VoIP Push) để nhận cuộc gọi đến.

::: code-group

```swift [Swift]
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
            environment: .staging,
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

```objc [Objective-C]
@import AVFAudio;
@import PushKit;
@import UIKit;
@import VBotPhoneSDK;
// Hoặc dùng #import <VBotPhoneSDK/VBotPhoneSDK-Swift.h> nếu chưa bật @import

- (BOOL)application:(UIApplication *)application didFinishLaunchingWithOptions:(NSDictionary *)launchOptions {
    NSData *iconData = UIImagePNGRepresentation([UIImage imageNamed:@"call-icon"]);

    VBotConfig *config = [[VBotConfig alloc] initWithIncludesCallsInRecents:YES
                                                      iconTemplateImageData:iconData
                                                                environment:VBotEnvironmentStaging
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

:::

Truy vấn trạng thái tài khoản & khả năng hỗ trợ:

```swift
let isConfigured: Bool = VBotPhone.sharedInstance.isSetup()
let isConnected: Bool = VBotPhone.sharedInstance.isUserConnected()
let displayName: String? = VBotPhone.sharedInstance.userDisplayName()
let token: String? = VBotPhone.sharedInstance.userToken()
let meetReady: Bool = VBotPhone.sharedInstance.isMeetAvailable() // false trên iOS 14, gói nhẹ hoặc enableMeet = false
```

> Phân biệt: `endCall()` chỉ kết thúc cuộc gọi đang chạy; `disconnect()` đăng xuất hẳn tài khoản và xóa dữ liệu phiên cục bộ. Trước khi gọi `connect(...)` hoặc sau khi `disconnect(...)`, tính năng tham gia phòng họp tư cách khách `joinAsGuest(...)` vẫn hoạt động bình thường.

## 4. Tiếp nhận VoIP Push, APNs & Lịch sử cuộc gọi iOS

### Chuyển tiếp VoIP Push & APNs

Xem hướng dẫn tạo chứng chỉ VoIP `.p12`, khóa APNs `.p8` và chi tiết `PKPushRegistry` cho cả Swift & Objective-C tại [Thông báo đẩy](/v2-beta/ios-sdk/push-notification). Trong `AppDelegate`, chuyển tiếp đồng thời cả VoIP Push và APNs vào `VBotPhone.sharedInstance`:

```swift
extension AppDelegate: PKPushRegistryDelegate {
    func pushRegistry(
        _ registry: PKPushRegistry,
        didUpdate pushCredentials: PKPushCredentials,
        for type: PKPushType
    ) {
        guard type == .voIP, let token = registry.pushToken(for: .voIP) else { return }
        VBotPhone.sharedInstance.pushKitToken = token.map { String(format: "%02x", $0) }.joined()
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

### Gọi lại từ lịch sử Điện thoại iOS (`includesCallsInRecents`)

Khi `includesCallsInRecents: true`, lịch sử cuộc gọi được lưu vào ứng dụng Điện thoại của iOS. Khi người dùng chạm vào một mục để gọi lại, iOS mở ứng dụng qua `NSUserActivity`:

```swift
import Intents

func application(
    _ application: UIApplication,
    continue userActivity: NSUserActivity,
    restorationHandler: @escaping ([UIUserActivityRestoring]?) -> Void
) -> Bool {
    switch userActivity.activityType {
    case "INStartAudioCallIntent":
        return handleStartCallIntent(INStartAudioCallIntent.self, userActivity: userActivity, contacts: \.contacts)
    case "INStartCallIntent":
        return handleStartCallIntent(INStartCallIntent.self, userActivity: userActivity, contacts: \.contacts)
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

## Bước tiếp theo

- [Cuộc gọi](/v2-beta/ios-sdk/cuoc-goi) — Gọi thoại tổng đài, gọi thoại/video 1-1, Cuộc gọi nhóm & `VBotPhoneDelegate`
- [Phòng họp trực tuyến](/v2-beta/ios-sdk/phong-hop) — Tạo, tham gia và quản lý phòng họp (`createMeeting`, `joinMeeting`, `joinAsGuest`)
- [Thông báo đẩy](/v2-beta/ios-sdk/push-notification) — Cấu hình chứng chỉ VoIP Push và khóa APNs `.p8`
