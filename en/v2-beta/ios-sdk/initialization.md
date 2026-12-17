---
outline: deep
---

# Initialization & Connection

> **Beta · Staging:** Applies to iOS SDK `2.0.0` on the `VBotEnvironment.staging` environment. See the stable release at [iOS SDK (1.x)](/en/ios-sdk/initialization).

Guide to configuring Xcode capabilities, `VBotConfig` parameters, initializing `VBotPhone.sharedInstance`, connecting an account, forwarding push payloads, and redialing from iOS Phone Recents.

## 1. Xcode Project Configuration

### Background Modes & Push Notifications

1. Select <span class="highlight-text">Xcode Project</span> → <span class="highlight-text">Signing & Capabilities</span>.
2. Add <span class="highlight-text">Background Modes</span> and <span class="highlight-text">Push Notifications</span>.
3. Under **Background Modes**, enable **Audio, AirPlay, and Picture in Picture** | **Voice over IP** | **Remote notifications**.

### Permissions in `Info.plist`

Open `Info.plist` and declare the following usage description keys:

```xml
<key>NSMicrophoneUsageDescription</key>
<string>Microphone access is necessary to be able to make calls.</string>
<!-- Required when using 1-on-1 voice/video calls, Group Calls, or Online Meetings -->
<key>NSCameraUsageDescription</key>
<string>Camera access is necessary for video calls and meetings.</string>
```

> **Xcode build error note:** If running the Xcode project fails with `"Sandbox: rsync.samba (...) deny(1) file-write-create"`, open **Build Settings**, find **User Script Sandboxing**, and set it to **No**.

## 2. Configuration Parameters (`VBotConfig` & `VBotEnvironment`)

| Parameter | Type (Swift) | Default | Description |
| --- | --- | --- | --- |
| `includesCallsInRecents` | `Bool` | `false` | Saves call history to the iOS Phone app's Recents list |
| `iconTemplateImageData` | `Data?` | `nil` | Icon template image displayed on the iOS system call screen |
| `environment` | `VBotEnvironment` | `.production` | API connection environment (`.production`, `.staging`, `.sandbox`) |
| `customBaseUrl` | `String?` | `nil` | Custom API URL (overrides `environment`) |
| `enableMeet` | `Bool` | `true` | Automatically enables 1-on-1 voice/video calls, Group Calls, and Online Meetings when supported by the project |
| `useCustomUI` | `Bool` | `false` | `false`: SDK presents its built-in screens; `true`: disables all SDK UI so your app can render its own interface |

::: warning `https://` Requirement for `customBaseUrl`
In `Release` builds, `customBaseUrl` **must use the `https://` protocol** (do not use `http://`; `http://localhost` and `http://127.0.0.1` are permitted only in `DEBUG` builds for local testing).
:::

| `VBotEnvironment` Value | Objective-C | API URL |
| --- | --- | --- |
| `.production` _(default)_ | `VBotEnvironmentProduction` | `https://open-api-h01.vbot.vn/v3.0` |
| `.staging` _(recommended for Beta)_ | `VBotEnvironmentStaging` | `https://open-api-staging.vbot.vn/v3.0` |
| `.sandbox` | `VBotEnvironmentSandbox` | `https://apivbottest.vpmedia.vn/open-api-v3` |

## 3. Initializing (`setup`), Connecting (`connect`) & Hotlines

Call `VBotPhone.sharedInstance.setup(with: config)` once at app launch, register `VBotPhoneDelegate` via `addDelegate(_:)`, configure push notifications, and then call `connect(token:pushkitToken:completion:)`. When `enableMeet = true` (default), the SDK automatically activates 1-on-1 voice/video calls, Group Calls, and Online Meetings without requiring a separate sign-in step.

- **`token`**: Member identification token *(required)* - Issued by your backend ([Backend Provisioning](/en/web/backend-provisioning)) or copied from the admin portal (`Group Settings → Members → Get SDK Token`) for Staging testing.
- **`pushkitToken`**: Hex token string from `PKPushRegistry` (VoIP Push) for receiving incoming calls.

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
                print("Connection failed (\(error.code)): \(error.localizedDescription)")
                return
            }
            print("Connected account: \(displayName ?? "")")
            let meetReady = VBotPhone.sharedInstance.isMeetAvailable()
            print("Ready for video calls / Group Calls / Online Meetings: \(meetReady)")
        }
    }

    func fetchHotlines() {
        VBotPhone.sharedInstance.getHotlines { hotlines, error in
            if let error = error as NSError? {
                print("Failed to fetch hotlines (\(error.code)): \(error.localizedDescription)")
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
                print("Server disconnect failed (\(error.code)): \(error.localizedDescription)")
                return
            }
            print("Disconnected and cleared local session")
        }
    }
}
```

```objc [Objective-C]
@import AVFAudio;
@import PushKit;
@import UIKit;
@import VBotPhoneSDK;
// Or use #import <VBotPhoneSDK/VBotPhoneSDK-Swift.h> if @import is not enabled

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
            NSLog(@"Connection failed (%ld): %@", (long)error.code, error.localizedDescription);
            return;
        }
        NSLog(@"Connected: %@, meetAvailable=%d", displayName, [[VBotPhone sharedInstance] isMeetAvailable]);
    }];
}
```

:::

Query account status and capability availability:

```swift
let isConfigured: Bool = VBotPhone.sharedInstance.isSetup()
let isConnected: Bool = VBotPhone.sharedInstance.isUserConnected()
let displayName: String? = VBotPhone.sharedInstance.userDisplayName()
let token: String? = VBotPhone.sharedInstance.userToken()
let meetReady: Bool = VBotPhone.sharedInstance.isMeetAvailable() // false on iOS 14, lightweight package, or enableMeet = false
```

> Difference: `endCall()` only ends the active call; `disconnect()` signs out of the account completely and clears local session data. Before calling `connect(...)` or after calling `disconnect(...)`, joining a meeting as a guest via `joinAsGuest(...)` continues to work normally.

## 4. Handling VoIP Push, APNs & iOS Call History

### Forwarding VoIP Push & APNs

See the guide for creating a `.p12` VoIP certificate, `.p8` APNs key, and full `PKPushRegistry` setup for both Swift & Objective-C in [Push Notifications](/en/v2-beta/ios-sdk/push-notification). In `AppDelegate`, forward both VoIP Push and APNs callbacks to `VBotPhone.sharedInstance`:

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

### Redialing from iOS Phone Recents (`includesCallsInRecents`)

When `includesCallsInRecents: true`, call history is saved to the iOS Phone app's Recents list. When a user taps an entry to call back, iOS opens your app via `NSUserActivity`:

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
            print("Failed to redial (\(error.code)): \(error.localizedDescription)")
        }
    }
    return true
}
```

## Next Steps

- [Calls](/en/v2-beta/ios-sdk/calls) - Contact center voice calls, 1-on-1 voice/video calls, Group Calls & `VBotPhoneDelegate`
- [Online Meetings](/en/v2-beta/ios-sdk/meetings) - Create, join, and manage meetings (`createMeeting`, `joinMeeting`, `joinAsGuest`)
- [Push Notifications](/en/v2-beta/ios-sdk/push-notification) - Configure the VoIP Push certificate and APNs `.p8` key
