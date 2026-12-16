---
outline: deep
---

# Calls

Guide to fetching the hotline list, placing outgoing calls, controlling active calls, and listening to `VBotPhoneDelegate` events (supporting both **Swift** and **Objective-C**) on the VBot iOS SDK (`1.x`).

> If you haven't configured Xcode, `VBotConfig`, `connect`, and `PKPushRegistry` yet, see [Initialization & Connection](/en/ios-sdk/initialization) first.

## 1. Fetch the Hotline List

```swift
VBotPhone.sharedInstance.getHotlines { hotlines, error in
    if error != nil {
        // Failed to fetch hotlines
        return
    }
    // Hotlines fetched successfully
}
```

## 2. Make an Outgoing Call (`startOutgoingCall`)

::: code-group

```swift [Swift]
VBotPhone.sharedInstance.startOutgoingCall(
    displayName: "John Doe",
    number: "0901234567",
    hotline: "1900xxxx",
    externalCallId: "extcall123" // Call ID from an external system (Optional)
) { success, error in
    if success {
        // Outgoing call started successfully
    } else {
        // Failed to initiate outgoing call (inspect error)
    }
}
```

```objc [Objective-C]
[[VBotPhone sharedInstance] startOutgoingCallWithDisplayName:@"John Doe"
                                                      number:@"0901234567"
                                                     hotline:@"1900xxxx"
                                              externalCallId:@"extcall123" // nil if unused
                                                  completion:^(BOOL success, NSError * _Nullable error) {
    if (success) {
        NSLog(@"Outgoing call started");
    } else {
        NSLog(@"Outgoing call failed with error: %@", error.localizedDescription);
    }
}];
```

:::

| Parameter | Required | Description |
| --- | --- | --- |
| `displayName` | Yes | Recipient name displayed on the iOS system call screen |
| `number` | Yes | Destination phone number to call |
| `hotline` | Yes | Hotline number used to place the outbound call |
| `externalCallId` | No | Call identifier from an external system used for data reconciliation |

<div class="note">
<strong>The <code>externalCallId</code> value must satisfy the following rules:</strong>
<ul>
  <li>Maximum length: <strong>32 characters</strong>.</li>
  <li>Allowed characters: lowercase letters (<code>a</code>–<code>z</code>) and digits (<code>0</code>–<code>9</code>).</li>
  <li>Must <strong>not</strong> contain special characters, uppercase letters, or spaces.</li>
</ul>
</div>

## 3. In-Call Controls

```swift
// End the call
VBotPhone.sharedInstance.endCall { error in
    if let error = error as NSError? {
        return
    }
}

// Mute / Unmute microphone
VBotPhone.sharedInstance.muteCall()

// Turn Speakerphone On / Off
VBotPhone.sharedInstance.onOffSpeaker()
```

## 4. Listen for Events (`VBotPhoneDelegate`)

Register a delegate listener via `addDelegate(_:)` and unregister it via `removeDelegate(_:)` when the screen is deallocated:

::: code-group

```swift [Swift]
// Register delegate
VBotPhone.sharedInstance.addDelegate(self)

// Unregister delegate
deinit {
    VBotPhone.sharedInstance.removeDelegate(self)
}

protocol VBotPhoneDelegate {
    // Call state changed
    func callStateChanged(state: VBotCallState)

    // Outgoing call started
    func callStarted()

    // Incoming call accepted (when the user answers)
    func callAccepted()

    // Call ended with end reason and ending party
    func callEnded(reason: VBotEndCallReason, endedBy: VBotCallEndParty)

    // Microphone permission status
    func microphonePermission(status: AVAudioSession.RecordPermission)

    // Microphone mute state changed
    func callMuteStateDidChange(muted: Bool)

    // Receive externalCallId (called once when a call with this ID starts)
    func didReceiveExternalCallId(_ externalCallId: String)

    // Request to show / return to / hide the call view controller
    func showCallVC()
    func returnToCallVC()
    func hideCallVC()

    // Network unreachable / internet connection changed
    func networkIsUnreachable()
    func internetConnectionChanged()
}
```

```objc [Objective-C]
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
    NSLog(@"Call state changed: %ld", (long)state);
}

- (void)callStarted {
    NSLog(@"Outgoing call started");
}

- (void)callAccepted {
    NSLog(@"Call accepted");
}

- (void)callEndedWithReason:(enum VBotEndCallReason)reason
                     endedBy:(enum VBotCallEndParty)endedBy {
    NSLog(@"Call ended: %@, by %@", reason.key, endedBy.key);
}

- (void)didReceiveExternalCallId:(NSString *)externalCallId {
    NSLog(@"Received External Call ID: %@", externalCallId);
}

@end
```

:::

---

**See also:**
- [Error Codes & Enums](/en/ios-sdk/error-codes) — Full list of `VBotEndCallReason`, carrier statuses, and `NSError` handling
- [Push Notifications](/en/ios-sdk/push-notification) — Create a VoIP certificate and configure incoming call reception
- [Changelog](/en/ios-sdk/changelog) — Release history for `1.x` versions
