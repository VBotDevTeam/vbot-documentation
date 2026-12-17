---
outline: deep
---

# Error Codes & Enums

> **Beta · Staging:** Applies to Android SDK `2.0.0` on the `VBotEnvironment.STAGING` environment. Starting from `2.0.0`, the system uses a unified `VBotEndCallReason` catalog across contact center calls, 1-on-1 / Group Calls, and Online Meetings.

## 1. Status Enums

### `CallState`

Received via `ClientListener.onCallState(state)`:
`Null`, `Calling`, `Incoming`, `Early`, `Connecting`, `Confirmed`, `Disconnected`.

### `AccountRegistrationState`

Received via `client.getStateAccount()` and `ClientListener.onAccountRegistrationState(status, reason)`:
`Progress`, `Ok`, `Error`, `None`.

### `VBotCallEndParty`

Received via `ClientListener.onCallEnded(reason, endedBy)`:

| Value | `code` | `key` | Meaning |
| --- | --- | --- | --- |
| `caller` | `0` | `"caller"` | Caller canceled / ended the call |
| `callee` | `1` | `"callee"` | Callee declined / ended the call |
| `unknown` | `2` | `"unknown"` | Insufficient information to determine the ending party |
| `system` | `3` | `"system"` | Local system on the device ended the call |
| `server` | `4` | `"server"` | VBot server ended the call / returned an error |
| `carrier` | `5` | `"carrier"` | Telecom carrier ended the call / returned an error |

### `VBotPushDispatchResult`

Returned by `client.handlePushNotification(data)`:

| Property | Type | Description |
| --- | --- | --- |
| `handled` | `Boolean` | `true` if the SDK accepted and processed the payload; `false` if it is a non-VBot notification or was ignored |
| `channel` | `VBotPushDispatchChannel` | Receiving channel: `SIP` (contact center), `MEET` (1-on-1 & Group Calls), or `IGNORED` |

## 2. Error Handling (`VBotError` & `VBotException`)

- Callback-based methods return errors via `VBotError(val code: Int, val message: String)`.
- `suspend *Await` methods throw `VBotException(val error: VBotError)` on failure.

::: code-group

```kotlin [Kotlin]
client.startCall(phone = "0901234567", hotline = "1900xxxx") { _, error ->
    if (error == null) return@startCall

    if (error.code == VBotEndCallReason.anotherCallInProgress.code) {
        // Another call or online meeting is already in progress
    }
    Log.d("VBot", "Error (${error.code}): ${error.message}")
}
```

```java [Java]
client.startCall("0901234567", "1900xxxx", "", (res, error) -> {
    if (error == null) return;

    if (error.getCode() == VBotEndCallReason.anotherCallInProgress.getCode()) {
        // Another call or online meeting is already in progress
    }
    Log.d("VBot", "Error (" + error.getCode() + "): " + error.getMessage());
});
```

:::

## 3. Call End Reasons & Error Catalog (`VBotEndCallReason`)

Starting from `v2.0.0`, `VBotEndCallReason` has 1:1 parity in case names and numeric codes between Android and iOS SDKs. Access the numeric code via `reason.code`, stable key via `reason.key`, and description via `reason.description`.

::: warning Notes When Handling Call End Reasons
- **VBot internal calls (1-on-1 / Group Calls):** `VBotEndCallReason` is generated directly by the VBot system and accurately reflects the actual call state.
- **Outbound calls to regular phone numbers:** The system receives and forwards response codes from the telecom carrier. For certain states on the recipient's device (such as Do Not Disturb enabled on the handset), the returned code depends on the carrier.
:::

```kotlin
override fun onCallEnded(reason: VBotEndCallReason, endedBy: VBotCallEndParty) {
    when (reason) {
        VBotEndCallReason.normal -> {
            // Call ended normally
        }
        VBotEndCallReason.busy,
        VBotEndCallReason.decline,
        VBotEndCallReason.temporarilyUnavailable -> {
            // Remote party did not answer / busy / declined
        }
        else -> {
            Log.d("VBot", "Ended (${reason.code}): ${reason.key}, by ${endedBy.key}")
        }
    }
}
```

| Group | Case | `code` | Meaning |
| --- | --- | --- | --- |
| **Server / PBX / Carrier** | `wrongParameter` | `-1` | Wrong parameter |
| | `incorrectInformation` | `400` | Invalid data / information |
| | `unauthenticated` | `401` | Unauthenticated / session expired |
| | `insufficientBalance` | `402` | Insufficient account balance |
| | `forbidden` | `403` | Recipient blocked the call or insufficient permission |
| | `destinationNotFound` | `404` | Destination number or meeting room not found |
| | `callIntervalNotAllowed` | `405` | Outside allowed calling hours |
| | `memberNotActivated` | `406` | Member is not activated |
| | `memberNotInProject` | `407` | Member does not belong to the project |
| | `timeOut` | `408` | Connection timed out |
| | `doNotDisturb` | `409` | Recipient has Do Not Disturb enabled / state conflict |
| | `destinationGone` | `410` | Destination number no longer exists |
| | `recipientAbsent` | `411` | Recipient is unavailable / absent |
| | `packageExpired` | `412` | Package has expired |
| | `hotlineTelcoNotSupported` | `413` | Hotline does not support this carrier |
| | `telcoNotFound` | `414` | Carrier not found for this phone number |
| | `invalidParameter` | `415` | Invalid parameter |
| | `projectExpired` | `416` | Project has expired |
| | `userNotInGroup` | `417` | Member does not belong to the group |
| | `doNotCall` | `419` | Recipient blocks promotional calls (Do Not Call) |
| | `tooManyRequests` | `429` | Rate limit exceeded |
| | `temporarilyUnavailable` | `480` | Temporarily unavailable |
| | `busy` | `486` | Line busy |
| | `callerCanceled` | `487` | Caller canceled / operation canceled |
| | `connectionError` | `500` | System error / server connection error |
| | `transmissionError` | `502` | Transmission error |
| | `serviceUnavailable` | `503` | Service temporarily unavailable |
| | `decline` | `603` | Call declined |
| **Client Status / Termination** | `normal` | `1000` | Normal termination / user left the call or meeting |
| | `noPushToken` | `1018` | Push token not registered |
| | `notReadyForStartCall` | `2002` | System not ready |
| | `invalidPhoneNumber` | `2004` | Invalid phone number |
| | `noDataFromServer` | `2005` | No response data from server |
| | `endCallBeforeServerStartCall` | `2006` | Call ended before setup completed |
| | `noCallCreated` | `2007` | Unable to create call |
| | `dataInvalid` | `2008` | Invalid data |
| | `noVBotUser` | `2009` | Account information not found |
| | `authenticationFailed` | `2010` | Authentication failed |
| | `anotherCallInProgress` | `2011` | Another call is already in progress |
| | `reportIncomingCallFailed` | `2016` | Unable to accept incoming call |
| | `alertDataNotFound` | `2017` | Invalid incoming call notification data |
| | `setupEndpointFailed` | `2019` | Service initialization failed |
| | `callActionFailed` | `2020` | Failed to execute call action |
| | `noAccount` | `2022` | Account not configured |
| | `incomingCallTimeout` | `2023` | Incoming call timed out / missed call |
| **Added in v2.0** | `featureUnavailable` | `2045` | Feature not included in the installed artifact or not enabled |
| | `waitingRoomRequired` | `2046` | Meeting requires waiting room approval |
| | `waitingRoomRejected` | `2047` | Request to join the meeting was rejected |
| | `waitingRoomTimeout` | `2048` | Waiting room approval timed out |
| | `roomEnded` | `2049` | Meeting has ended / closed for everyone by the host |
| | `removedFromRoom` | `2050` | Removed from the meeting room |
| | `acceptedElsewhere` | `2051` | Call was answered on another device |
| | `networkError` | `2052` | Local network error on the device |
| | `unknownError` | `9996` | Unknown error |
| | `microphonePermissionDenied` | `9999` | Microphone permission denied |

## See Also

- [Calls](/en/v2-beta/android-sdk/calls) - Placing calls and listening to `ClientListener.onCallEnded`
- [Custom UI](/en/v2-beta/android-sdk/custom-ui) - Building custom call screens with `CallSession` and `MeetingRoom`
