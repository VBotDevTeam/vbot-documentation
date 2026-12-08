---
outline: deep
---

# Thông báo đẩy

> **Beta · Staging:** Áp dụng cho iOS SDK `2.0.0` trên môi trường `VBotEnvironment.staging`. Xem bản ổn định tại [iOS SDK (1.x)](/ios-sdk/push-notification).

Hướng dẫn cấu hình nhận thông báo cuộc gọi đến cho VBot iOS SDK qua **VoIP Push** (cuộc gọi thoại tổng đài, gọi thoại/video 1-1, Cuộc gọi nhóm) và **APNs** (cập nhật trạng thái cuộc gọi thoại/video 1-1 & lời mời **Cuộc gọi nhóm** khi ứng dụng ở chế độ nền hoặc đã đóng).

## Các bước thực hiện

1. Bật quyền nền và thông báo đẩy trong dự án Xcode
2. Tạo chứng chỉ VoIP Push (và khóa APNs nếu dùng gọi thoại/video 1-1 & Cuộc gọi nhóm)
3. Cập nhật thông tin lên cổng quản trị VBot.vn
4. Chuyển tiếp token và payload vào `VBotPhone.sharedInstance`

## 1. Bật VoIP trong dự án Xcode

1. Chọn <span class="highlight-text">Xcode Project</span> → <span class="highlight-text">Signing & Capabilities</span>.
2. Thêm <span class="highlight-text">Background Modes</span> và <span class="highlight-text">Push Notifications</span>.
3. Trong <span class="highlight-text">Background Modes</span>, tích chọn:
   - <span class="highlight-text">Audio, AirPlay, and Picture in Picture</span>
   - <span class="highlight-text">Voice over IP</span>
   - <span class="highlight-text">Remote notifications</span>

![ios1](/iOSSDK/ios1.png)

Mở tệp `Info.plist` và thêm các khóa quyền sau:

```xml
<key>NSMicrophoneUsageDescription</key>
<string>Microphone access is necessary to be able to make calls.</string>
<!-- Bổ sung khi dùng tính năng gọi thoại/video 1-1, Cuộc gọi nhóm hoặc Phòng họp -->
<key>NSCameraUsageDescription</key>
<string>Camera access is necessary for video calls and meetings.</string>
```

## 2. Tạo chứng chỉ VoIP

### Tạo tệp CSR

1. Mở ứng dụng <span class="highlight-text">Keychain Access</span> trên macOS.
2. Từ menu chọn <span class="highlight-text">Keychain Access</span> → <span class="highlight-text">Certificate Assistant</span> → <span class="highlight-text">Request a Certificate From a Certificate Authority</span>.

![ios2](/iOSSDK/ios2.png)

3. Nhập tên tệp (ví dụ: `demo_sdk.certSigningRequest`) → Chọn <span class="highlight-text">Saved to disk</span> → <span class="highlight-text">Save</span>.

### Tạo tệp Certificate

1. Truy cập vào <span class="highlight-text">Certificates, Identifiers & Profiles - Apple Developer</span> → <span class="highlight-text">Create a New Certificate</span> → chọn <span class="highlight-text">VoIP Services Certificate</span> → <span class="highlight-text">Continue</span>.

![ios3](/iOSSDK/ios3.png)

2. Chọn <span class="highlight-text">App ID</span> của dự án Xcode → <span class="highlight-text">Continue</span>.

![ios4](/iOSSDK/ios4.png)

3. Tải lên tệp <span class="highlight-text">CSR</span> vừa tạo từ Keychain → sau khi tải lên thành công chọn <span class="highlight-text">Continue</span>.

![ios5](/iOSSDK/ios5.png)

4. Chọn <span class="highlight-text">Download</span>.

![ios6](/iOSSDK/ios6.png)

5. Mở tệp vừa tải xuống để thêm <span class="highlight-text">Certificate</span> vào Keychain, sau đó xuất chứng chỉ định dạng <span class="highlight-text">.p12</span> từ <span class="highlight-text">Keychain Access</span>.

![ios7](/iOSSDK/ios7.png)

6. Xuất 2 tệp <span class="highlight-text">certificate key</span> và <span class="highlight-text">private key</span> từ file <span class="highlight-text">.p12</span> bằng ứng dụng Terminal:

```bash
openssl pkcs12 -in cred.p12 -nokeys -out cert.pem -nodes
```

<div class="note">
<span class="highlight-text">cert.pem</span> là tệp <span class="highlight-text">certificate key</span> của bạn.
</div>

Tiếp tục chạy lệnh sau:

```bash
openssl pkcs12 -in cred.p12 -nocerts -out key.pem -nodes
```

<div class="note">
<span class="highlight-text">key.pem</span> là tệp <span class="highlight-text">private key</span> của bạn.
</div>

Mở 2 tệp vừa tạo bằng trình soạn thảo văn bản, giữ lại nội dung từ `-----BEGIN CERTIFICATE-----` đến `-----END CERTIFICATE-----` và từ `-----BEGIN RSA PRIVATE KEY-----` đến `-----END RSA PRIVATE KEY-----`:

**cert.pem**

```text
-----BEGIN CERTIFICATE-----
ZXJ0aWZpY2F0aW9uIEF1dGhvcmrlgLb1tsHGn6pzNzANBgkqhkiG9w0BAQsFADB1
...
vo+A0PVuYKzbkqF6QK6mMqeIptAn8HM28R8ImNyBID=
-----END CERTIFICATE-----
```

**key.pem**

```text
-----BEGIN RSA PRIVATE KEY-----
ZXJ0aWZpY2F0aW9uIEF1dGhvcmrlgLb1tsHGn6pzNzANBgkqhkiG9w0BAQsFADB1
...
vo+A0PVuYKzbkqF6QK6mMqeIptAn8HM28R8ImNyBID=
-----END RSA PRIVATE KEY-----
```

## 3. Cấu hình trên cổng quản trị VBot.vn

1. Đăng nhập tài khoản Admin trên cổng quản trị [VBot.vn](https://vbot.vn).
2. Chọn <span class="highlight-text">Cài đặt nhóm</span> → <span class="highlight-text">SDK Mobile Push</span> → <span class="highlight-text">+ Thêm mới</span>.
3. Chọn loại chứng chỉ iOS VoIP, dán nội dung `cert.pem` và `key.pem` vào các trường tương ứng và chọn <span class="highlight-text">Lưu</span>.

![ios8](/iOSSDK/ios8.png)

::: tip Cấu hình thêm cho cuộc gọi thoại/video & Cuộc gọi nhóm (`v2.0.0`)
Ngoài bước cấu hình chứng chỉ VoIP cho cuộc gọi tổng đài ở trên, nếu dự án sử dụng thêm tính năng gọi thoại/video 1-1 và lời mời **Cuộc gọi nhóm**, hãy cấu hình thêm **APNs Key (`.p8`)** trong mục **Push Settings** của tổ chức trên cổng quản trị với `identifier` trùng khớp với **Bundle ID** của ứng dụng iOS (ví dụ `com.example.vbotphone`).
:::

## 4. Chuyển tiếp VoIP Push & APNs trong ứng dụng

Từ phiên bản **2.0.0**, ứng dụng chỉ cần chuyển tiếp trực tiếp token và payload của cả **VoIP Push** lẫn **APNs** vào `VBotPhone.sharedInstance`. SDK tự động phân loại và định tuyến cuộc gọi thoại tổng đài, cuộc gọi thoại/video 1-1 và lời mời **Cuộc gọi nhóm**, đồng thời tự khôi phục cấu hình đã lưu khi ứng dụng được đánh thức từ trạng thái đã đóng.

::: code-group

```swift [Swift]
import PushKit
import UIKit
import VBotPhoneSDK

extension AppDelegate {
    func application(
        _ application: UIApplication,
        didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?
    ) -> Bool {
        // ... gọi VBotPhone.sharedInstance.setup(with: config) trước ...

        let registry = PKPushRegistry(queue: .main)
        registry.desiredPushTypes = [.voIP]
        registry.delegate = self
        self.voipRegistry = registry

        application.registerForRemoteNotifications()
        return true
    }

    // 1. APNs Device Token & Remote Notification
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

// 2. VoIP Push Token & Incoming Call Push
extension AppDelegate: PKPushRegistryDelegate {
    func pushRegistry(
        _ registry: PKPushRegistry,
        didUpdate pushCredentials: PKPushCredentials,
        for type: PKPushType
    ) {
        guard type == .voIP, let tokenData = registry.pushToken(for: .voIP) else { return }
        let hexToken = tokenData.map { String(format: "%02x", $0) }.joined()

        // Cập nhật ngay cho SDK và lưu lại để truyền vào connect(token:pushkitToken:completion:)
        VBotPhone.sharedInstance.pushKitToken = hexToken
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
```

```objc [Objective-C]
@import PushKit;
@import UIKit;
@import VBotPhoneSDK;

// Trong AppDelegate.m:
- (void)registerPushServices:(UIApplication *)application {
    PKPushRegistry *registry = [[PKPushRegistry alloc] initWithQueue:dispatch_get_main_queue()];
    registry.desiredPushTypes = [NSSet setWithObject:PKPushTypeVoIP];
    registry.delegate = self;
    self.voipRegistry = registry;

    [application registerForRemoteNotifications];
}

// 1. APNs Device Token & Remote Notification
- (void)application:(UIApplication *)application didRegisterForRemoteNotificationsWithDeviceToken:(NSData *)deviceToken {
    [[VBotPhone sharedInstance] registerAPNsDeviceToken:deviceToken];
}

- (void)application:(UIApplication *)application
didReceiveRemoteNotification:(NSDictionary *)userInfo
      fetchCompletionHandler:(void (^)(UIBackgroundFetchResult))completionHandler {
    [[VBotPhone sharedInstance] handleRemoteNotification:userInfo completion:^{
        completionHandler(UIBackgroundFetchResultNewData);
    }];
}

// 2. VoIP Push Token & Incoming Call Push
- (void)pushRegistry:(PKPushRegistry *)registry
didUpdatePushCredentials:(PKPushCredentials *)pushCredentials
             forType:(PKPushType)type {
    if (![type isEqualToString:PKPushTypeVoIP]) {
        return;
    }
    NSData *tokenData = [registry pushTokenForType:PKPushTypeVoIP];
    if (tokenData.length == 0) {
        return;
    }
    const unsigned char *bytes = (const unsigned char *)tokenData.bytes;
    NSMutableString *hexToken = [NSMutableString stringWithCapacity:tokenData.length * 2];
    for (NSUInteger i = 0; i < tokenData.length; i++) {
        [hexToken appendFormat:@"%02x", bytes[i]];
    }
    [VBotPhone sharedInstance].pushKitToken = hexToken;
}

- (void)pushRegistry:(PKPushRegistry *)registry
didReceiveIncomingPushWithPayload:(PKPushPayload *)payload
             forType:(PKPushType)type
withCompletionHandler:(void (^)(void))completion {
    if (![type isEqualToString:PKPushTypeVoIP]) {
        completion();
        return;
    }
    [[VBotPhone sharedInstance] startIncomingCallWithPayload:payload completion:completion];
}
```

:::

::: info Hành vi khi bật chế độ Custom UI (`useCustomUI = true`)
Khi khởi tạo `VBotConfig(..., useCustomUI: true)`, **VoIP Push** và giao diện cuộc gọi đến của hệ thống iOS vẫn được định tuyến và hiển thị bình thường để người dùng nghe hoặc từ chối (kể cả khi màn hình khóa), đồng thời callback `didReceiveIncomingCall(callerName:video:)` vẫn được phát đầy đủ (và phiên `customUI.onIncomingCallSession` sẽ được phát đối với cuộc gọi 1-1 / Cuộc gọi nhóm). Tuy nhiên, SDK **không tự mở bất kỳ màn hình gọi trong ứng dụng nào** (cho cả cuộc gọi tổng đài lẫn gọi 1-1/Cuộc gọi nhóm) để ứng dụng toàn quyền hiển thị giao diện tùy chỉnh. Xem chi tiết tại [Tùy biến giao diện](/v2-beta/ios-sdk/custom-ui).
:::

## Bước tiếp theo

- [Khởi tạo & Kết nối](/v2-beta/ios-sdk/khoi-tao-sdk) — Khởi tạo `VBotPhone` và truyền `pushkitToken` vào `connect(...)`
- [Tùy biến giao diện](/v2-beta/ios-sdk/custom-ui) — Tự dựng giao diện cuộc gọi và phòng họp khi bật `useCustomUI = true`
