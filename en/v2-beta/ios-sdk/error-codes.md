---
outline: deep
---

# Error Codes & Enums

> **Beta · Staging:** Applies to iOS SDK `2.0.0` on the `VBotEnvironment.staging` environment. Starting from `2.0.0`, all public `NSError` values share the `VBotEndCallReason.domain` (`"VBot"`) domain and unified codes across contact center calls, 1-on-1 / Group Calls, and Online Meetings.

## 1. Status Enums

### `VBotCallState`

Received via `VBotPhoneDelegate.callStateChanged(state:)`:
`.null`, `.calling`, `.incoming`, `.early`, `.connecting`, `.confirmed`, `.disconnected`.

### `VBotCallEndParty`

Received via `VBotPhoneDelegate.callEnded(reason:endedBy:)`:

| Case | `rawValue` | `key` | Meaning |
| --- | --- | --- | --- |
| `.caller` | `0` | `"caller"` | Caller canceled / ended the call |
| `.callee` | `1` | `"callee"` | Callee declined / ended the call |
| `.unknown` | `2` | `"unknown"` | Insufficient information to determine the ending party |
| `.system` | `3` | `"system"` | Local system on the device ended the call |
| `.server` | `4` | `"server"` | VBot server ended the call / returned an error |
| `.carrier` | `5` | `"carrier"` | Telecom carrier ended the call / returned an error |

## 2. Error Handling (`VBotEndCallReason.domain`)

- In Swift, access `reason.rawValue`, `reason.key`, `reason.description`, or convert from an integer code using `VBotEndCallReason.from(code:)` / `VBotEndCallReason(rawValue:)`.
- When a 1-on-1 or Group Call ends unanswered: a missed incoming call returns `incomingCallTimeout` (`2023`, `endedBy: .system`); an unanswered outgoing call returns `temporarilyUnavailable` (`480`) or `timeOut` (`408`).

::: code-group

```swift [Swift]
func callEnded(reason: VBotEndCallReason, endedBy: VBotCallEndParty) {
    switch reason {
    case .normal:
        // Call ended normally
        break
    case .busy, .decline, .temporarilyUnavailable:
        // Remote party busy, declined, or temporarily unreachable
        break
    default:
        print("Call ended (\(reason.rawValue)): \(reason.key), by \(endedBy.key)")
    }
}

// Check the error code returned by an SDK method:
VBotPhone.sharedInstance.startCall(number: "0901234567", hotline: "1900xxxx") { error in
    guard let error else { return }

    if error.domain == VBotEndCallReason.domain,
       error.code == VBotEndCallReason.anotherCallInProgress.rawValue {
        // Another call or online meeting is already in progress
    }
    print("Outbound call failed (\(error.code)): \(error.localizedDescription)")
}
```

```objc [Objective-C]
- (void)callEndedWithReason:(VBotEndCallReason)reason endedBy:(VBotCallEndParty)endedBy {
    switch (reason) {
        case VBotEndCallReasonNormal:
            break;
        case VBotEndCallReasonBusy:
        case VBotEndCallReasonDecline:
        case VBotEndCallReasonTemporarilyUnavailable:
            break;
        default:
            NSLog(@"Call ended: code=%ld, endedBy=%ld", (long)reason, (long)endedBy);
            break;
    }
}

// Check the error code in a completion callback:
if (error && [error.domain isEqualToString:@"VBot"] && error.code == VBotEndCallReasonAnotherCallInProgress) {
    // Another call or online meeting is already in progress
}
```

:::

## 3. Call End Reasons & Error Catalog (`VBotEndCallReason`)

Starting from `v2.0.0`, `VBotEndCallReason` uses unified system codes and maintains 1:1 parity in case names and numeric codes with the Android SDK.

::: warning Notes When Handling Call End Reasons
- **VBot internal calls (1-on-1 / Group Calls):** `VBotEndCallReason` is generated directly by the VBot system and accurately reflects the actual call state.
- **Outbound calls to regular phone numbers:** The system receives and forwards response codes from the telecom carrier. For certain states on the recipient's device (such as Do Not Disturb enabled on the handset), the returned code depends on the carrier.
:::

| Group | Case (`VBotEndCallReason`) | `rawValue` | `key` | Default `endedBy` | Meaning |
| --- | --- | --- | --- | --- | --- |
| **Server / PBX / Carrier** | `wrongParameter` | `-1` | `wrong_parameter` | - | Wrong parameter |
| | `incorrectInformation` | `400` | `incorrect_information` | `.server` | Invalid data / information |
| | `unauthenticated` | `401` | `unauthenticated` | `.server` | Unauthenticated or session expired |
| | `insufficientBalance` | `402` | `insufficient_balance` | `.server` | Insufficient account balance |
| | `forbidden` | `403` | `forbidden` | `.callee` | Recipient blocked the call or insufficient permission |
| | `destinationNotFound` | `404` | `destination_not_found` | `.carrier` | Destination number / meeting room / resource not found |
| | `callIntervalNotAllowed` | `405` | `call_interval_not_allowed` | `.server` | Outside allowed calling hours |
| | `memberNotActivated` | `406` | `member_not_activated` | `.server` | Member is not activated |
| | `memberNotInProject` | `407` | `member_not_in_project` | `.server` | Member does not belong to the project |
| | `timeOut` | `408` | `time_out` | `.server` | Connection timed out |
| | `doNotDisturb` | `409` | `do_not_disturb` | `.callee` | Recipient has Do Not Disturb enabled / state conflict |
| | `destinationGone` | `410` | `destination_gone` | `.carrier` | Destination number no longer exists |
| | `recipientAbsent` | `411` | `recipient_absent` | `.callee` | Recipient is unavailable / absent |
| | `packageExpired` | `412` | `package_expired` | `.server` | Package has expired |
| | `hotlineTelcoNotSupported` | `413` | `hotline_telco_not_supported` | `.server` | Hotline does not support this carrier |
| | `telcoNotFound` | `414` | `telco_not_found` | `.carrier` | Carrier not found for this phone number |
| | `invalidParameter` | `415` | `invalid_parameter` | `.system` | Invalid parameter |
| | `projectExpired` | `416` | `project_expired` | `.server` | Project has expired |
| | `userNotInGroup` | `417` | `user_not_in_group` | `.server` | Member does not belong to the group |
| | `doNotCall` | `419` | `do_not_call` | `.callee` | Recipient blocks promotional calls (Do Not Call) |
| | `tooManyRequests` | `429` | `too_many_requests` | `.server` | Rate limit exceeded |
| | `temporarilyUnavailable` | `480` | `temporarily_unavailable` | `.carrier` | Temporarily unavailable |
| | `busy` | `486` | `busy` | `.callee` | Line busy |
| | `callerCanceled` | `487` | `caller_canceled` | `.caller` | Caller canceled the call / operation canceled |
| | `connectionError` | `500` | `connection_error` | `.server` | System error / server connection error |
| | `transmissionError` | `502` | `transmission_error` | `.carrier` | Transmission error |
| | `serviceUnavailable` | `503` | `service_unavailable` | `.server` | Service temporarily unavailable |
| | `decline` | `603` | `decline` | `.callee` | Call declined |
| **Client Status / Termination** | `normal` | `1000` | `normal` | - | Normal termination / user left the call or meeting |
| | `noPushToken` | `1018` | `no_push_token` | - | Call push token not registered |
| | `notReadyForStartCall` | `2002` | `not_ready_for_start_call` | - | System is not ready to place a call |
| | `invalidPhoneNumber` | `2004` | `invalid_phone_number` | - | Invalid phone number |
| | `noDataFromServer` | `2005` | `no_data_from_server` | - | No response data received from server |
| | `endCallBeforeServerStartCall` | `2006` | `end_call_before_server_start_call` | - | Call ended before setup completed |
| | `noCallCreated` | `2007` | `no_call_created` | - | Unable to create call |
| | `dataInvalid` | `2008` | `data_invalid` | - | Invalid data |
| | `noVBotUser` | `2009` | `no_vbot_user` | - | Account information not found |
| | `authenticationFailed` | `2010` | `authentication_failed` | - | Authentication failed |
| | `anotherCallInProgress` | `2011` | `another_call_in_progress` | - | Another call or meeting is already in progress |
| | `reportIncomingCallFailed` | `2016` | `report_incoming_call_failed` | - | Unable to accept incoming call |
| | `alertDataNotFound` | `2017` | `alert_data_not_found` | - | Invalid incoming call notification data |
| | `setupEndpointFailed` | `2019` | `setup_endpoint_failed` | - | Call service initialization failed |
| | `callActionFailed` | `2020` | `call_action_failed` | - | Failed to execute call action |
| | `noAccount` | `2022` | `no_account` | - | Account is not configured |
| | `incomingCallTimeout` | `2023` | `incoming_call_timeout` | - | Incoming call timed out / missed call |
| **Added in v2.0** | `featureUnavailable` | `2045` | `feature_unavailable` | - | Feature not included in the installed package or not supported on the current iOS version |
| | `waitingRoomRequired` | `2046` | `waiting_room_required` | - | Meeting requires waiting room approval |
| | `waitingRoomRejected` | `2047` | `waiting_room_rejected` | - | Request to join the meeting was rejected |
| | `waitingRoomTimeout` | `2048` | `waiting_room_timeout` | - | Waiting room approval timed out |
| | `roomEnded` | `2049` | `room_ended` | - | Meeting has ended / closed for everyone by the host |
| | `removedFromRoom` | `2050` | `removed_from_room` | - | Removed from the meeting room |
| | `acceptedElsewhere` | `2051` | `accepted_elsewhere` | - | Call was answered on another device |
| | `networkError` | `2052` | `network_error` | - | Local network connection lost on the device |
| | `unknownError` | `9996` | `unknown_error` | - | Unknown error |
| | `microphonePermissionDenied` | `9999` | `microphone_permission_denied` | - | Microphone permission not granted |

## See Also

- [Calls](/en/v2-beta/ios-sdk/calls) - Place calls and listen to `VBotPhoneDelegate.callEnded(reason:endedBy:)`
- [Custom UI](/en/v2-beta/ios-sdk/custom-ui) - Build your own call screens using `CallSession` and `MeetingRoom`
