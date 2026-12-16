---
outline: deep
---

# Error Codes & Enums

Reference for state enums, the 42 `VBotEndCallReason` codes, the telecom carrier status summary table, and `NSError` handling on the iOS SDK (`1.x`).

## 1. State Enums

- **`VBotCallState`**: received via `VBotPhoneDelegate.callStateChanged(state:)`.
- **`VBotCallEndParty`**: received via `VBotPhoneDelegate.callEnded(reason:endedBy:)` with values `caller`, `callee`, `system`, `server`, `carrier`, `unknown`.

## 2. Call End Reasons (`VBotEndCallReason`)

The `VBotEndCallReason` enum is of type `Int` (`@objc`) and is passed to `callEnded(reason:endedBy:)`. Access the numeric code via `reason.rawValue`, the stable key name via `reason.key`, and the description via `reason.description`. The legacy `callEnded(reason:)` delegate method remains backward compatible.

::: warning Notes when interpreting call end reasons
- **VBot internal calls:** `VBotEndCallReason` is generated directly by VBot and accurately reflects the actual call state.
- **Outbound calls to telecom carriers:** The system only receives and forwards response codes returned by the carrier and does not know the actual state on the recipient's device.
- **When the recipient enables Do Not Disturb (DND):** Neither VBot nor the carrier can reliably detect this state to return a dedicated code. Developers should keep this in mind when designing exception handling or displaying UI messages on the client.
:::

::: code-group

```swift [Swift]
func callEnded(reason: VBotEndCallReason, endedBy: VBotCallEndParty) {
    switch reason {
    case .normaly:
        // Call ended normally
        break
    case .busy, .decline, .temporarilyUnavailable:
        // The remote party did not answer the call
        break
    default:
        print("Call ended: \(reason.key), by \(endedBy.key)")
    }
}
```

```objc [Objective-C]
- (void)callEndedWithReason:(enum VBotEndCallReason)reason
                     endedBy:(enum VBotCallEndParty)endedBy {
    NSLog(@"Call ended (%ld): %@, by %@", (long)reason, reason.key, endedBy.key);
}
```

:::

### Full `VBotEndCallReason` Catalog

| Case | `rawValue` | Meaning |
| --- | --- | --- |
| `normaly` | `1000` | Call ended normally |
| `busy` | `1001` | Line busy |
| `timeOut` | `1004` | Connection timeout |
| `noPushToken` | `1018` | Push notification not registered |
| `notReadyForStartCall` | `2002` | Not ready to place a call / initialization failed |
| `invalidPhoneNumber` | `2004` | Invalid phone number |
| `noDataFromServer` | `2005` | No data received from server |
| `endCallBeforeServerStartCall` | `2006` | Call ended before connecting |
| `noCallCreated` | `2007` | Failed to create call |
| `dataInvalid` | `2008` | Invalid data |
| `noVBotUser` | `2009` | Account information not found |
| `authenticatedFailed` | `2010` | Authentication failed |
| `anotherCallInProgress` | `2011` | Another call is in progress |
| `decline` | `2013` | Call declined |
| `temporarilyUnavailable` | `2014` | Temporarily unavailable |
| `reportNewIncomingCallFailed` | `2016` | Unable to accept incoming call |
| `alertDataNotFound` | `2017` | Invalid notification data |
| `setupEndpointFailed` | `2019` | Failed to initialize call service |
| `requestCallKitActionFailed` | `2020` | Failed to execute call action |
| `noAccount` | `2022` | Account not configured |
| `incomingCallTimeout` | `2023` | Incoming call timed out |
| `incorrectInformation` | `2024` | Incorrect information |
| `unauthenticated` | `2025` | Unauthenticated |
| `insufficientBalance` | `2026` | Insufficient balance |
| `recipientBlocksCalls` | `2027` | Recipient blocks calls |
| `destinationNotFound` | `2028` | Destination number not found |
| `callIntervalNotAllowed` | `2029` | Calls are not allowed during this time window |
| `memberNotActivated` | `2030` | Member is not activated |
| `memberNotInProject` | `2031` | Member does not belong to the project |
| `doNotDisturb` | `2032` | Do Not Disturb |
| `destinationGone` | `2033` | Destination number no longer exists |
| `recipientAbsent` | `2034` | Recipient unavailable |
| `packageExpired` | `2035` | Package has expired |
| `hotlineTelcoNotSupported` | `2036` | Hotline does not support this carrier |
| `telcoNotFound` | `2037` | Carrier not found |
| `invalidParameter` | `2038` | Invalid parameter |
| `projectExpired` | `2039` | Project has expired |
| `callerCanceled` | `2040` | Caller canceled |
| `connectionError` | `2041` | Connection error |
| `transmissionError` | `2042` | Transmission error |
| `unknownError` | `9996` | Unknown error |
| `microphonePermissionDenied` | `9999` | Microphone permission denied |

### Telecom Carrier Status Summary

| Case | `rawValue` | `endedBy` | Meaning |
| :--- | :---: | :---: | :--- |
| `destinationNotFound` | `2028` | `carrier` | Destination number not found |
| `destinationGone` | `2033` | `carrier` | Destination number no longer exists |
| `temporarilyUnavailable` | `2014` | `carrier` | Temporarily unavailable |
| `transmissionError` | `2042` | `carrier` | Transmission error |
| `busy` | `1001` | `callee` | Line busy |
| `decline` | `2013` | `callee` | Call declined |
| `recipientAbsent` | `2034` | `callee` | Recipient unavailable |
| `recipientBlocksCalls` | `2027` | `callee` | Recipient blocks calls |
| `normaly` | `1000` | `caller`/`callee` | Call ended normally |

## 3. Handling `NSError` in SDK Methods

The table above also applies to errors returned via SDK method completion handlers: errors are `NSError` instances whose `code` matches the corresponding `rawValue`.

```swift
VBotPhone.sharedInstance.startOutgoingCall(
    displayName: "John Doe",
    number: "0901234567",
    hotline: "1900xxxx"
) { success, error in
    guard let error = error else { return }

    if error.code == VBotEndCallReason.anotherCallInProgress.rawValue {
        // Another call is already in progress
    }
    print("Outgoing call failed: \(error.localizedDescription)")
}
```

::: tip Cross-platform parity with Android SDK
The Android SDK uses the `VBotEndCallReason` enum with **synchronized case names and numeric codes** matching the table above, so error-handling logic can be shared across both platforms. See the corresponding table at [Error Codes & Enums (Android)](/en/android-sdk/error-codes).
:::

---

**See also:**
- [Calls](/en/ios-sdk/calls) — Make outgoing calls and listen to `VBotPhoneDelegate`
- [Changelog](/en/ios-sdk/changelog) — Release history for `1.x` versions
