---
outline: deep
---

# Error Codes & Enums

Reference for state enums, the 44 `VBotEndCallReason` codes, the telecom carrier status summary table, and `VBotError` handling on the Android SDK (`1.x`).

## 1. State Enums

- **`CallState`** (received via `ClientListener.onCallState(state)`):
  `Null`, `Calling`, `Incoming`, `Early`, `Connecting`, `Confirmed`, `Disconnected`.
- **`AccountRegistrationState`** (received via `ClientListener.onAccountRegistrationState(status, reason)`):
  `None`, `Ok`, `Error`, `Progress`.
- **`VBotCallEndParty`** (received via `ClientListener.onCallEnded(reason, endedBy)`):
  `caller`, `callee`, `system`, `server`, `carrier`, `unknown`.

## 2. Call End Reasons (`VBotEndCallReason`)

The `VBotEndCallReason` enum is passed to `onCallEnded(reason, endedBy)`. Access the numeric code via `reason.code`, stable key name via `reason.key`, and description via `reason.description`.

::: warning Notes when interpreting call end reasons
- **VBot internal calls:** `VBotEndCallReason` is generated directly by VBot and accurately reflects the actual call state.
- **Outbound calls to telecom carriers:** The system only receives and forwards response codes returned by the carrier and does not know the actual state on the recipient's device.
- **When the recipient enables Do Not Disturb (DND):** Neither VBot nor the carrier can reliably detect this state to return a dedicated code. Keep this in mind when displaying UI messages in your app.
:::

```kotlin
override fun onCallEnded(reason: VBotEndCallReason, endedBy: VBotCallEndParty) {
    when (reason) {
        VBotEndCallReason.normaly -> {
            // Call ended normally
        }
        VBotEndCallReason.busy,
        VBotEndCallReason.decline,
        VBotEndCallReason.temporarilyUnavailable -> {
            // The remote party did not answer the call
        }
        else -> {
            Log.d("VBot", "Call ended: ${reason.key}, by ${endedBy.key}")
        }
    }
}
```

### Full `VBotEndCallReason` Catalog

| Case | `code` | Meaning |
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
| `userNotInGroup` | `2043` | User does not belong to this group |
| `doNotCall` | `2044` | Recipient blocks promotional calls (Do Not Call) |
| `unknownError` | `9996` | Unknown error |
| `microphonePermissionDenied` | `9999` | Microphone permission denied |

### Telecom Carrier Status Summary

| Case | `code` | `endedBy` | Meaning |
| :--- | :---: | :---: | :--- |
| `destinationNotFound` | `2028` | `carrier` | Destination number not found |
| `destinationGone` | `2033` | `carrier` | Destination number no longer exists |
| `temporarilyUnavailable` | `2014` | `carrier` | Temporarily unavailable |
| `transmissionError` | `2042` | `carrier` | Transmission error |
| `busy` | `1001` | `callee` | Line busy |
| `decline` | `2013` | `callee` | Call declined |
| `recipientAbsent` | `2034` | `callee` | Recipient unavailable |
| `recipientBlocksCalls` | `2027` | `callee` | Recipient blocks calls |
| `doNotCall` | `2044` | `callee` | Subscriber blocks promotional calls / on DNC (Do Not Call) list |
| `normaly` | `1000` | `caller`/`callee` | Call ended normally |

## 3. Error Handling (`VBotError`)

Errors are returned via the completion callbacks of `connect`, `disconnect`, and `startOutgoingCall`:

```kotlin
class VBotError(val code: Int, val message: String)
```

For `startOutgoingCall`, `code` matches the `code` values in the `VBotEndCallReason` table above. For server API calls, `code` is the API error code returned by the server:

```kotlin
client.startOutgoingCall(hotline = "1900xxxx", phone = "0901234567") { _, error ->
    if (error == null) return@startOutgoingCall

    if (error.code == VBotEndCallReason.anotherCallInProgress.code) {
        // Another call is already in progress
    }
    Log.d("VBot", "Outgoing call failed: ${error.message}")
}
```

::: tip Cross-platform parity with iOS SDK
`VBotEndCallReason` on Android uses the **exact same case names and numeric codes** as the iOS SDK, so error-handling logic can be shared across both platforms. See the corresponding table at [Error Codes & Enums (iOS)](/en/ios-sdk/error-codes).
:::

---

**See also:**
- [Calls](/en/android-sdk/calls) — Make outgoing calls, handle incoming calls, and listen to `ClientListener`
- [Changelog](/en/android-sdk/changelog) — Release history for `1.x` versions
