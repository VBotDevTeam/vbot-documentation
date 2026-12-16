---
outline: deep
---

# Calls

> **Beta · Staging:** Applies to iOS SDK `2.0.0` on the `VBotEnvironment.staging` environment. See the stable release at [iOS SDK (1.x)](/en/ios-sdk/calls).

Starting from version `2.0.0`, all operations for placing, controlling, and listening to events across **contact center voice calls**, **1-on-1 voice/video calls**, and **Group Calls** are unified on `VBotPhone.sharedInstance` and `VBotPhoneDelegate`.

The SDK automatically enforces mutual exclusion across all channels. If a call or online meeting is already active when you start a new session, the SDK immediately returns `VBotEndCallReason.anotherCallInProgress` (`2011`).

## 1. Contact Center Outbound Voice Calls

::: code-group

```swift [Swift]
VBotPhone.sharedInstance.startCall(
    number: "0901234567",
    hotline: "1900xxxx",         // Pass "" if no specific hotline is chosen
    displayName: "Alex Nguyen",
    externalCallId: "extcall123" // Optional, max 32 characters [a-z0-9]
) { error in
    if let error {
        print("Unable to start contact center call (\(error.code)): \(error.localizedDescription)")
    }
}
```

```objc [Objective-C]
[[VBotPhone sharedInstance] startCallWithNumber:@"0901234567"
                                        hotline:@"1900xxxx"
                                    displayName:@"Alex Nguyen"
                                 externalCallId:@"extcall123" // nil if unused
                                     completion:^(NSError * _Nullable error) {
    if (error) {
        NSLog(@"Unable to start contact center call (%ld): %@", (long)error.code, error.localizedDescription);
    }
}];
```

:::

<div class="note">
<strong>Notes on <code>externalCallId</code>:</strong>
<ul>
  <li>Maximum length: <strong>32 characters</strong>.</li>
  <li>Use only lowercase letters (<code>a</code>–<code>z</code>) and digits (<code>0</code>–<code>9</code>).</li>
  <li>Must <strong>not</strong> contain special characters, hyphens, uppercase letters, or spaces.</li>
</ul>
</div>

## 2. 1-on-1 Voice/Video Calls & Group Calls (`VBotCallOptions`)

The SDK supports placing 1-on-1 calls by `userId`, `externalUserId`, or via `VBotCallOptions`. When a user in a 1-on-1 call invites another participant, the call automatically transitions into a **Group Call**:

::: code-group

```swift [Swift]
// Option 1: Call by internal userId
VBotPhone.sharedInstance.startCall(userId: "user_123", video: true, from: self) { error in
    if let error {
        print("Unable to start call (\(error.code)): \(error.localizedDescription)")
    }
}

// Option 2: Call by externalUserId (from your partner system)
VBotPhone.sharedInstance.startCall(
    externalUserId: "ext_456",
    callerName: "Alex Nguyen",
    video: true,
    from: self
) { error in
    if let error {
        print("Unable to start call (\(error.code)): \(error.localizedDescription)")
    }
}

// Option 3: Call with VBotCallOptions (supports overriding presentUI for this specific call)
let callOptions = VBotCallOptions(
    userId: "user_123",
    externalUserId: nil,
    callerName: "Alex Nguyen",
    video: true,
    presentUI: nil // nil: follows !config.useCustomUI; true/false: overrides for this call
)
VBotPhone.sharedInstance.startCall(options: callOptions, from: self) { error in
    if let error {
        print("Unable to start call (\(error.code)): \(error.localizedDescription)")
    }
}
```

```objc [Objective-C]
// Objective-C uses presentUIOverride (@YES / @NO / nil) and requires iOS 15.0+
if (@available(iOS 15.0, *)) {
    VBotCallOptions *options = [[VBotCallOptions alloc] initWithUserId:@"user_123"
                                                        externalUserId:nil
                                                            callerName:@"Alex Nguyen"
                                                                 video:YES
                                                     presentUIOverride:nil];

    [[VBotPhone sharedInstance] startCallWithOptions:options
                                                from:self
                                          completion:^(NSError * _Nullable error) {
        if (error) {
            NSLog(@"Unable to start call (%ld): %@", (long)error.code, error.localizedDescription);
        }
    }];
}
```

:::

| `VBotCallOptions` Parameter | Type (Swift) | Default | Description |
| --- | --- | --- | --- |
| `userId` | `String?` | `nil` | Recipient's VBot account ID |
| `externalUserId` | `String?` | `nil` | Partner system user ID (either `userId` or `externalUserId` is required) |
| `callerName` | `String?` | `nil` | Display name for the call |
| `video` | `Bool` | `false` | `true`: video call; `false`: voice-only call |
| `presentUI` | `Bool?` | `nil` | `null`/`nil`: follows `!config.useCustomUI`; Objective-C uses `presentUIOverride` of type `NSNumber *` |

> If your app only installs the lightweight package (`VBotPhoneSDK` / `'VBotPhoneSDK/SIP'`), sets `enableMeet: false`, or runs on a device below iOS 15.0, 1-on-1 voice/video call methods return `VBotEndCallReason.featureUnavailable` (`2045`).

## 3. Call & Audio Controls

The control methods below route uniformly across **contact center calls**, **1-on-1 calls**, and **Group Calls**:

::: code-group

```swift [Swift]
// Check whether a call or online meeting session is currently active
let active: Bool = VBotPhone.sharedInstance.hasActiveCall()

// Answer a ringing incoming call (contact center or 1-on-1 / Group Call)
VBotPhone.sharedInstance.answerCall { error in
    if let error {
        print("Unable to answer call (\(error.code)): \(error.localizedDescription)")
    }
}

// Decline a ringing incoming call (isBusy: true sends 486 Busy, false sends 603 Decline)
VBotPhone.sharedInstance.declineCall(isBusy: true) { error in
    if let error {
        print("Unable to decline call (\(error.code)): \(error.localizedDescription)")
    }
}

// End the active call (contact center or 1-on-1 / Group Call)
VBotPhone.sharedInstance.endCall { error in
    if let error {
        print("Failed to end call (\(error.code)): \(error.localizedDescription)")
    }
}

// Reopen a minimized built-in call screen (returns false if useCustomUI = true or no session is active)
let reopened: Bool = VBotPhone.sharedInstance.openActiveCallUI(from: self)

// Mute / unmute the microphone: true = muted, false = unmuted
VBotPhone.sharedInstance.setMuted(true)
let muted: Bool = VBotPhone.sharedInstance.isMuted()

// Enable / disable the speakerphone: true = speakerphone, false = earpiece/default
VBotPhone.sharedInstance.setSpeakerEnabled(true)
let speakerOn: Bool = VBotPhone.sharedInstance.isSpeakerOn()

// Hold call and send DTMF (applies to contact center calls; safe no-op on 1-on-1 / Group Calls)
VBotPhone.sharedInstance.holdCall { error in }
let onHold: Bool = VBotPhone.sharedInstance.isCallHold()
VBotPhone.sharedInstance.sendDTMF(digit: "1") { error in }

// Current duration in seconds (nil when idle; 0 when not yet connected / ringing or in an Online Meeting)
let durationSec: Int? = VBotPhone.sharedInstance.getDuration()

// Remote party display name / current call title (or nil)
let remoteName: String? = VBotPhone.sharedInstance.callerName()
```

```objc [Objective-C]
VBotPhone *phone = [VBotPhone sharedInstance];
BOOL active = [phone hasActiveCall];

[phone setMuted:YES];
[phone setSpeakerEnabled:YES];

NSNumber *durationSec = [phone getDurationNumber]; // nil when idle; 0 when unconnected or in an Online Meeting
NSString *remoteName = [phone callerName];
BOOL reopened = [phone openActiveCallUIFrom:self];

// Other control selectors: answerCallWithCompletion:, declineCallWithIsBusy:completion:,
// holdCallWithCompletion:, isCallHold, sendDTMFWithDigit:completion:
[phone endCallWithCompletion:^(NSError * _Nullable error) {
    if (error) {
        NSLog(@"Failed to end call: %@", error.localizedDescription);
    }
}];
```

:::

## 4. Listening for Events (`VBotPhoneDelegate`)

All callbacks on `VBotPhoneDelegate` are optional (`@objc optional`) and are invoked on the **Main thread**. Register via `addDelegate(_:)` and unregister via `removeDelegate(_:)`.

::: code-group

```swift [Swift]
VBotPhone.sharedInstance.addDelegate(self)
// Unregister on deinit: VBotPhone.sharedInstance.removeDelegate(self)

extension AppDelegate: VBotPhoneDelegate {
    // Call state changed (.null, .calling, .incoming, .early, .connecting, .confirmed, .disconnected)
    func callStateChanged(state: VBotCallState) {
        print("Call state: \(state.description)")
    }

    func callStarted() {}
    func callAccepted() {}

    // Incoming call received (contact center calls, 1-on-1 voice/video calls, and Group Calls)
    func didReceiveIncomingCall(callerName: String, video: Bool) {
        print("Incoming call from \(callerName), video=\(video)")
    }

    // 1-on-1 call invited another participant and expanded into a Group Call
    func callUpgradedToGroupCall(callId: String, roomCode: String?) {
        print("Switched to Group Call: \(callId)")
    }

    // Call ended (single 2-parameter signature starting from v2.0.0)
    func callEnded(reason: VBotEndCallReason, endedBy: VBotCallEndParty) {
        print("Call ended: \(reason.key) (\(reason.rawValue)), by \(endedBy.key)")
    }

    func callMuteStateDidChange(muted: Bool) {}
    func callSpeakerStateDidChange(speakerOn: Bool) {}

    // Built-in call screen was minimized while the session remains active
    func activeCallUiDismissed() {
        // Call VBotPhone.sharedInstance.openActiveCallUI(from:) to reopen it
    }

    func microphonePermission(status: AVAudioSession.RecordPermission) {}
    func networkIsUnreachable() {}
    func internetConnectionChanged() {}
    func didReceiveExternalCallId(_ externalCallId: String) {}

    func didFailWithError(_ error: NSError) {
        print("SDK error (\(error.code)): \(error.localizedDescription)")
    }
}
```

```objc [Objective-C]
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
    NSLog(@"Call state: %ld", (long)state);
}

- (void)callStarted {}
- (void)callAccepted {}

- (void)didReceiveIncomingCallWithCallerName:(NSString *)callerName video:(BOOL)video {
    NSLog(@"Incoming call from %@, video=%d", callerName, video);
}

- (void)callUpgradedToGroupCallWithCallId:(NSString *)callId roomCode:(NSString * _Nullable)roomCode {
    NSLog(@"Switched to Group Call: %@", callId);
}

- (void)callEndedWithReason:(VBotEndCallReason)reason endedBy:(VBotCallEndParty)endedBy {
    NSLog(@"Call ended: code=%ld, endedBy=%ld", (long)reason, (long)endedBy);
}

- (void)callMuteStateDidChangeWithMuted:(BOOL)muted {}
- (void)callSpeakerStateDidChangeWithSpeakerOn:(BOOL)speakerOn {}
- (void)activeCallUiDismissed {}
- (void)microphonePermissionWithStatus:(AVAudioSessionRecordPermission)status {}
- (void)networkIsUnreachable {}
- (void)internetConnectionChanged {}
- (void)didReceiveExternalCallId:(NSString *)externalCallId {}

- (void)didFailWithError:(NSError *)error {
    NSLog(@"SDK error (%ld): %@", (long)error.code, error.localizedDescription);
}

@end
```

:::

::: info Separating Group Call and Online Meeting Lifecycles
When you are in a 1-on-1 call and invite another participant, the SDK emits `callUpgradedToGroupCall(callId:roomCode:)` and maintains the **Group Call** context. When the Group Call ends (whether you hang up locally or the creator ends the call for all), the SDK **only emits `callEnded(reason:endedBy:)`** — it **never** emits `meetingDidJoin`, `meetingDidLeave`, `meetingDidEndForAll`, or `meetingDidRequestInviteParticipant`.
:::

## See Also

- [Online Meetings](/en/v2-beta/ios-sdk/meetings) — Create and join online meetings (`createMeeting`, `joinMeeting`, `joinAsGuest`)
- [Custom UI](/en/v2-beta/ios-sdk/custom-ui) — Build your own call UI with `CallSession`
- [Error Codes & Enums](/en/v2-beta/ios-sdk/error-codes) — Full list of `VBotEndCallReason` call termination codes
