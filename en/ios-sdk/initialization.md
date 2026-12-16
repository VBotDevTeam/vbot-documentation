---
outline: deep
---

# Initialization & Connection

Guide to configuring your Xcode project, `VBotConfig` parameters, initializing `VBotPhone.sharedInstance`, connecting an account, receiving PushKit payloads, and handling callbacks from the iOS Phone recents history (`1.x`).

## 1. Configure Your Xcode Project

### Background Modes & Push Notifications

1. Select <span class="highlight-text">Xcode Project</span> → <span class="highlight-text">Signing & Capabilities</span>.
2. Add <span class="highlight-text">Background Modes</span> and <span class="highlight-text">Push Notifications</span>.
3. Under **Background Modes**, check: **Audio, AirPlay, and Picture in Picture** | **Voice over IP** | **Background Fetch** | **Remote Notifications**.

![ios1](/iOSSDK/ios1.png)

### Microphone Permission in `Info.plist`

Open `Info.plist` and add the microphone usage description key:

```xml
<key>NSMicrophoneUsageDescription</key>
<string>Microphone access is necessary to be able to make calls.</string>
```

> **Xcode build error note:** If building the Xcode project returns the error `"Sandbox: rsync.samba (13105) deny(1) file-write-create"`, go to **Build Settings**, search for **User Script Sandboxing**, and set it to **No**.

## 2. Configuration Parameters (`VBotConfig`)

| Parameter | Type (Swift) | Default | Description |
| --- | --- | --- | --- |
| `supportPopupCall` | `Bool` | `false` | Enables or disables the SDK's built-in call popup UI |
| `includesCallsInRecents` | `Bool` | `false` | Records calls in the native iOS Phone app Recents via CallKit |
| `iconTemplateImageData` | `Data?` | `nil` | Icon image data displayed on the system CallKit UI |
| `environment` | `VBotEnvironment` | `.production` | API connection environment (`.production`, `.staging`, `.sandbox`) |
| `customBaseUrl` | `String?` | `nil` | Custom API URL to connect to a dedicated endpoint (overrides `environment`) |

## 3. Initialize (`setup`), Connect (`connect`) & Disconnect (`disconnect`)

In `application(_:didFinishLaunchingWithOptions:)`, initialize `VBotPhone.sharedInstance.setup(with: config)` and register `PKPushRegistry` to receive a VoIP Push token. Once you obtain the member token (see [Backend Provisioning Guide](/en/web/backend-provisioning)) and `pushKitToken`, call `connect(...)`.

::: code-group

```swift [Swift]
import PushKit
import VBotPhoneSDK

// 1. Initialize configuration & PushRegistry in didFinishLaunchingWithOptions
let config = VBotConfig(
    supportPopupCall: false,
    includesCallsInRecents: true,
    iconTemplateImageData: UIImage(named: "callkit-icon")?.pngData(),
    environment: .production,
    customBaseUrl: nil
)

VBotPhone.sharedInstance.setup(with: config)

voipRegistry = PKPushRegistry(queue: .main)
voipRegistry?.desiredPushTypes = [.voIP]
voipRegistry?.delegate = self

// 2. Connect the SDK account
VBotPhone.sharedInstance.connect(token: token, pushkitToken: pushKitToken) { displayName, error in
    if let error = error as NSError? {
        // Login failed
        return
    }
    // Login succeeded — displayName is the account's display name
}

// 3. Disconnect / Sign out
VBotPhone.sharedInstance.disconnect { error in
    if let error = error as NSError? {
        // Sign out failed
        return
    }
    // Sign out succeeded
}
```

```objc [Objective-C]
@import VBotPhoneSDK;

// 1. Initialize the SDK in AppDelegate
- (BOOL)application:(UIApplication *)application didFinishLaunchingWithOptions:(NSDictionary *)launchOptions {
    NSData *iconData = UIImagePNGRepresentation([UIImage imageNamed:@"callkit-icon"]);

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

## 4. Handle PushKit & iOS Call History Redial

### Listen to PushKit (`PKPushRegistryDelegate`)

Save the hex `pushToken` string in `didUpdate` to pass into `connect(...)`, and forward `.voIP` payloads to the SDK via `startIncomingCall`:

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
        // Save pushToken to pass when calling VBotPhone.sharedInstance.connect(...)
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

### Handle Redial from the Phone App (`iOS History Call`)

When `includesCallsInRecents` is enabled (`true`), calls appear in the iOS Phone Recents log. When a user taps a recent entry to call back, handle `NSUserActivity` in `AppDelegate`:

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
        // result contains the recipient's name and number to pass to startOutgoingCall(...)
    }

    return true
}
```

---

**Next steps:**
- [Calls](/en/ios-sdk/calls) — Fetch hotlines, make outgoing calls, control active calls, and listen to `VBotPhoneDelegate`
- [Push Notifications](/en/ios-sdk/push-notification) — Create a VoIP certificate in Apple Developer and configure it on VBot.vn
