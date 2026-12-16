---
outline: deep
---

# Online Meetings

> **Beta · Staging:** Applies to iOS SDK `2.0.0` on the `VBotEnvironment.staging` environment. Requires `VBotPhoneMeetSDK` (SwiftPM) or `pod 'VBotPhoneSDK/Meet'` (CocoaPods), `enableMeet = true`, and `iOS 15.0+`.

**Online Meeting** operations are invoked directly on `VBotPhone.sharedInstance` using `VBotMeetingOptions` and `VBotGuestOptions`. If the app only installs the lightweight package (`VBotPhoneSDK` / `'VBotPhoneSDK/SIP'`), sets `enableMeet: false`, or runs on iOS 14, all meeting methods return `VBotEndCallReason.featureUnavailable` (`2045`).

If another call or meeting is already active, the SDK immediately returns `VBotEndCallReason.anotherCallInProgress` (`2011`).

## 1. Create, Join & End a Meeting

::: code-group

```swift [Swift]
// 1. Create a new meeting room and join it
let meetingOptions = VBotMeetingOptions(
    title: "Weekly Sync",
    waitingRoomEnabled: false,
    displayName: "Alex Nguyen",
    micEnabled: true,
    cameraEnabled: true,
    showPreJoin: true,
    presentUI: nil
)

VBotPhone.sharedInstance.createMeeting(options: meetingOptions, from: self) { roomCode, error in
    if let error {
        print("Unable to create meeting (\(error.code)): \(error.localizedDescription)")
        return
    }
    if let roomCode {
        print("Meeting room code: \(roomCode)")
    }
}

// 2. Join an existing meeting room by code
let joinOptions = VBotMeetingOptions(showPreJoin: true)
VBotPhone.sharedInstance.joinMeeting(code: "abc-def-ghi", options: joinOptions, from: self) { error in
    if let error {
        print("Unable to join meeting (\(error.code)): \(error.localizedDescription)")
    }
}

// 3. Join a meeting room as a guest (works both before connect() or after disconnect())
let guestOptions = VBotGuestOptions(
    micEnabled: true,
    cameraEnabled: true,
    showPreJoin: true,
    presentUI: nil
)
VBotPhone.sharedInstance.joinAsGuest(
    code: "abc-def-ghi",
    displayName: "Guest",
    options: guestOptions,
    from: self
) { error in
    if let error {
        print("Unable to join meeting as guest (\(error.code)): \(error.localizedDescription)")
    }
}

// 4. Leave the meeting (local user only)
VBotPhone.sharedInstance.leaveMeeting { error in
    if let error {
        print("Failed to leave meeting (\(error.code)): \(error.localizedDescription)")
    }
}

// 5. End the meeting for all participants (host only; returns 403 if unauthorized)
VBotPhone.sharedInstance.endMeetingForAll { error in
    if let error {
        print("Unable to end meeting (\(error.code)): \(error.localizedDescription)")
    }
}
```

```objc [Objective-C]
if (@available(iOS 15.0, *)) {
    VBotPhone *phone = [VBotPhone sharedInstance];
    if (![phone isMeetAvailable]) {
        return;
    }

    VBotMeetingOptions *meetingOptions = [[VBotMeetingOptions alloc] initWithTitle:@"Weekly Sync"
                                                                waitingRoomEnabled:NO
                                                                       displayName:@"Alex Nguyen"
                                                                        micEnabled:YES
                                                                     cameraEnabled:YES
                                                                       showPreJoin:YES
                                                                 presentUIOverride:nil];

    [phone createMeetingWithOptions:meetingOptions
                               from:self
                         completion:^(NSString * _Nullable roomCode, NSError * _Nullable error) {
        if (error) {
            NSLog(@"Unable to create room (%ld): %@", (long)error.code, error.localizedDescription);
            return;
        }
        NSLog(@"Meeting room code: %@", roomCode);
    }];

    // Join an existing room by code
    VBotMeetingOptions *joinOptions = [[VBotMeetingOptions alloc] init];
    joinOptions.showPreJoin = YES;
    [phone joinMeetingWithCode:@"abc-def-ghi"
                       options:joinOptions
                          from:self
                    completion:^(NSError * _Nullable error) {
        if (error) {
            NSLog(@"Unable to join room (%ld): %@", (long)error.code, error.localizedDescription);
        }
    }];

    // Join as a guest (no prior sign-in required)
    VBotGuestOptions *guestOptions = [[VBotGuestOptions alloc] initWithMicEnabled:YES
                                                                    cameraEnabled:YES
                                                                      showPreJoin:YES
                                                                presentUIOverride:nil];
    [phone joinAsGuestWithCode:@"abc-def-ghi"
                   displayName:@"Guest"
                       options:guestOptions
                          from:self
                    completion:^(NSError * _Nullable error) {
        if (error) {
            NSLog(@"Unable to join room (%ld): %@", (long)error.code, error.localizedDescription);
        }
    }];

    // Leave the meeting (local user only) or end the meeting for everyone (host only)
    [phone leaveMeetingWithCompletion:^(NSError * _Nullable error) {}];
    [phone endMeetingForAllWithCompletion:^(NSError * _Nullable error) {}];
}
```

:::

> During an active meeting, shared audio and UI control methods on `VBotPhone.sharedInstance` (`setMuted(_:)`, `isMuted()`, `setSpeakerEnabled(_:)`, `isSpeakerOn()`, `hasActiveCall()`, `openActiveCallUI(from:)`) work as usual. `getDuration()` returns `0` when inside a standalone Online Meeting.

## 2. `VBotMeetingOptions` & `VBotGuestOptions` Parameters

| Class | Parameter (Swift) | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `VBotMeetingOptions` | `title` | `String?` | `nil` | Meeting title (when creating a room) |
| | `waitingRoomEnabled` | `Bool` | `false` | Enables waiting room approval before joining |
| | `displayName` | `String?` | `nil` | Display name in the meeting room |
| | `micEnabled` | `Bool` | `true` | Enables microphone on join |
| | `cameraEnabled` | `Bool` | `true` | Enables camera on join |
| | `showPreJoin` | `Bool` | `false` | Shows the pre-join device preview screen before entering the meeting |
| | `presentUI` | `Bool?` | `nil` | `nil`: follows `!config.useCustomUI`; `true`/`false`: overrides for this session *(Objective-C uses `presentUIOverride` of type `NSNumber *`)* |
| `VBotGuestOptions` | `micEnabled` | `Bool` | `true` | Enables microphone on join |
| | `cameraEnabled` | `Bool` | `true` | Enables camera on join |
| | `showPreJoin` | `Bool` | `false` | Shows the pre-join device preview screen before entering the meeting |
| | `presentUI` | `Bool?` | `nil` | `nil`: follows `!config.useCustomUI`; `true`/`false`: overrides for this session *(Objective-C uses `presentUIOverride` of type `NSNumber *`)* |

::: tip Completion Timing with `showPreJoin = true` and `endMeetingForAll` Permissions
- **`createMeeting`**: The SDK creates the room on the server and returns `roomCode` as soon as the pre-join preview screen opens (or immediately once initialized when `useCustomUI = true` / `presentUI = false`) so the host has the shareable code ready. If the user taps Cancel on the pre-join screen, the SDK closes the screen and emits `meetingDidLeave(roomCode:reason:error:)` with `.callerCanceled` (`487`).
- **`joinMeeting` and `joinAsGuest`**: Invoke their completion callback only after joining the room succeeds (or return `VBotEndCallReason.callerCanceled` / `487` if the user cancels on the pre-join screen).
- **`endMeetingForAll`**: If the caller is not the host or the server denies the action, the meeting remains active and the callback returns `403` (`VBotEndCallReason.forbidden`).
:::

## 3. Listening for Meeting Events (`VBotPhoneDelegate`)

The meeting callbacks below are **only** triggered when your app explicitly enters an Online Meeting flow (`createMeeting`, `joinMeeting`, `joinAsGuest`):

::: code-group

```swift [Swift]
extension AppDelegate: VBotPhoneDelegate {
    func meetingDidJoin(roomCode: String, isHost: Bool) {
        print("Joined meeting \(roomCode), isHost=\(isHost)")
    }

    func meetingDidLeave(roomCode: String, reason: VBotEndCallReason, error: NSError?) {
        print("Left meeting \(roomCode): \(reason.key)")
    }

    func meetingDidEndForAll(roomCode: String) {
        print("Meeting \(roomCode) ended for all participants")
    }

    // User tapped the invite participant button on the built-in meeting screen
    func meetingDidRequestInviteParticipant(roomCode: String, from presentingVC: UIViewController) {
        // Present your app's contact picker / participant invite screen
    }

    func activeCallUiDismissed() {
        // Call VBotPhone.sharedInstance.openActiveCallUI(from:) to reopen the meeting screen
    }
}
```

```objc [Objective-C]
- (void)meetingDidJoinWithRoomCode:(NSString *)roomCode isHost:(BOOL)isHost {
    NSLog(@"Joined meeting %@, isHost=%d", roomCode, isHost);
}

- (void)meetingDidLeaveWithRoomCode:(NSString *)roomCode
                             reason:(VBotEndCallReason)reason
                              error:(NSError * _Nullable)error {
    NSLog(@"Left meeting %@, code=%ld", roomCode, (long)reason);
}

- (void)meetingDidEndForAllWithRoomCode:(NSString *)roomCode {
    NSLog(@"Meeting %@ ended for all participants", roomCode);
}

- (void)meetingDidRequestInviteParticipantWithRoomCode:(NSString *)roomCode
                                                  from:(UIViewController *)presentingVC {
    // Present your app's participant invite screen
}

- (void)activeCallUiDismissed {
    // Call [[VBotPhone sharedInstance] openActiveCallUIFrom:self] to reopen
}
```

:::

## See Also

- [Calls](/en/v2-beta/ios-sdk/calls) — Contact center voice calls, 1-on-1 voice/video calls & Group Calls
- [Custom UI](/en/v2-beta/ios-sdk/custom-ui) — Build your own meeting interface with `MeetingRoom` (chat, captions, waiting room approvals)
- [Error Codes & Enums](/en/v2-beta/ios-sdk/error-codes) — Meeting error codes (`2045`–`2052`)
