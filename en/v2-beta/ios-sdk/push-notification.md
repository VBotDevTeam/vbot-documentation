---
outline: deep
---

# Push Notifications

> **Beta · Staging:** Applies to iOS SDK `2.0.0` on the `VBotEnvironment.staging` environment. See the stable release at [iOS SDK (1.x)](/en/ios-sdk/push-notification).

Guide to configuring incoming call notifications for the VBot iOS SDK via **VoIP Push** (contact center voice calls, 1-on-1 voice/video calls, and Group Calls) and **APNs** (status updates for 1-on-1 voice/video calls & **Group Call** invitations when the app is in the background or terminated).

## Overview of Steps

1. Enable background modes and push notifications in your Xcode project
2. Create a VoIP Push certificate (and an APNs key if using 1-on-1 voice/video calls & Group Calls)
3. Upload the credentials on the VBot.vn admin portal
4. Forward tokens and payloads into `VBotPhone.sharedInstance`

## 1. Enable VoIP in Your Xcode Project

1. Select <span class="highlight-text">Xcode Project</span> → <span class="highlight-text">Signing & Capabilities</span>.
2. Add <span class="highlight-text">Background Modes</span> and <span class="highlight-text">Push Notifications</span>.
3. Under <span class="highlight-text">Background Modes</span>, check:
   - <span class="highlight-text">Audio, AirPlay, and Picture in Picture</span>
   - <span class="highlight-text">Voice over IP</span>
   - <span class="highlight-text">Remote notifications</span>

![ios1](/iOSSDK/ios1.png)

Open `Info.plist` and add the following permission keys:

```xml
<key>NSMicrophoneUsageDescription</key>
<string>Microphone access is necessary to be able to make calls.</string>
<!-- Required when using 1-on-1 voice/video calls, Group Calls, or Online Meetings -->
<key>NSCameraUsageDescription</key>
<string>Camera access is necessary for video calls and meetings.</string>
```

## 2. Create a VoIP Certificate

### Generate a CSR File

1. Open the <span class="highlight-text">Keychain Access</span> app on macOS.
2. From the menu bar, select <span class="highlight-text">Keychain Access</span> → <span class="highlight-text">Certificate Assistant</span> → <span class="highlight-text">Request a Certificate From a Certificate Authority</span>.

![ios2](/iOSSDK/ios2.png)

3. Enter a filename (for example, `demo_sdk.certSigningRequest`) → Select <span class="highlight-text">Saved to disk</span> → <span class="highlight-text">Save</span>.

### Create the Certificate File

1. Go to <span class="highlight-text">Certificates, Identifiers & Profiles - Apple Developer</span> → <span class="highlight-text">Create a New Certificate</span> → select <span class="highlight-text">VoIP Services Certificate</span> → <span class="highlight-text">Continue</span>.

![ios3](/iOSSDK/ios3.png)

2. Select the <span class="highlight-text">App ID</span> of your Xcode project → <span class="highlight-text">Continue</span>.

![ios4](/iOSSDK/ios4.png)

3. Upload the <span class="highlight-text">CSR</span> file you created from Keychain → once uploaded successfully, click <span class="highlight-text">Continue</span>.

![ios5](/iOSSDK/ios5.png)

4. Click <span class="highlight-text">Download</span>.

![ios6](/iOSSDK/ios6.png)

5. Open the downloaded file to add the <span class="highlight-text">Certificate</span> to Keychain, then export the certificate in <span class="highlight-text">.p12</span> format from <span class="highlight-text">Keychain Access</span>.

![ios7](/iOSSDK/ios7.png)

6. Export the <span class="highlight-text">certificate key</span> and <span class="highlight-text">private key</span> files from the <span class="highlight-text">.p12</span> archive using Terminal:

```bash
openssl pkcs12 -in cred.p12 -nokeys -out cert.pem -nodes
```

<div class="note">
<span class="highlight-text">cert.pem</span> is your <span class="highlight-text">certificate key</span> file.
</div>

Next, run the following command:

```bash
openssl pkcs12 -in cred.p12 -nocerts -out key.pem -nodes
```

<div class="note">
<span class="highlight-text">key.pem</span> is your <span class="highlight-text">private key</span> file.
</div>

Open both generated files in a text editor and keep only the content from `-----BEGIN CERTIFICATE-----` to `-----END CERTIFICATE-----` and from `-----BEGIN RSA PRIVATE KEY-----` to `-----END RSA PRIVATE KEY-----`:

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

## 3. Configure on the VBot.vn Admin Portal

1. Sign in with an Admin account on the [VBot.vn](https://vbot.vn) admin portal.
2. Select <span class="highlight-text">Group Settings</span> → <span class="highlight-text">SDK Mobile Push</span> → <span class="highlight-text">+ Add New</span>.
3. Select the iOS VoIP certificate type, paste the contents of `cert.pem` and `key.pem` into their respective fields, and click <span class="highlight-text">Save</span>.

![ios8](/iOSSDK/ios8.png)

::: tip Additional Setup for Voice/Video Calls & Group Calls (`v2.0.0`)
In addition to configuring the VoIP certificate for contact center calls above, if your project uses 1-on-1 voice/video calls and **Group Call** invitations, also configure an **APNs Key (`.p8`)** under your organization's **Push Settings** in the admin portal with an `identifier` matching your iOS app's **Bundle ID** (for example, `com.example.vbotphone`).
:::

## 4. Forward VoIP Push & APNs in Your App

Starting from version **2.0.0**, your app only needs to forward tokens and payloads from both **VoIP Push** and **APNs** directly into `VBotPhone.sharedInstance`. The SDK automatically classifies and routes contact center voice calls, 1-on-1 voice/video calls, and **Group Call** invitations, and automatically restores your saved configuration when the app is woken from a terminated state.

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
        // ... call VBotPhone.sharedInstance.setup(with: config) first ...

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

        // Update the SDK immediately and save it to pass into connect(token:pushkitToken:completion:)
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

// In AppDelegate.m:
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

::: info Behavior When Custom UI Mode Is Enabled (`useCustomUI = true`)
When initialized with `VBotConfig(..., useCustomUI: true)`, **VoIP Push** and the iOS system incoming call screen continue to route and display normally so users can answer or decline calls (including from the lock screen), and `didReceiveIncomingCall(callerName:video:)` is still fired as usual (along with `customUI.onIncomingCallSession` for 1-on-1 / Group Calls). However, the SDK **does not present any in-app call UI screen** (for either contact center calls or 1-on-1 / Group Calls), giving your app full control over its custom interface. See [Custom UI](/en/v2-beta/ios-sdk/custom-ui) for details.
:::

## Next Steps

- [Initialization & Connection](/en/v2-beta/ios-sdk/initialization) — Initialize `VBotPhone` and pass `pushkitToken` into `connect(...)`
- [Custom UI](/en/v2-beta/ios-sdk/custom-ui) — Build your own call and meeting screens when `useCustomUI = true`
