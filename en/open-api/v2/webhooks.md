---
outline: deep
---

# Webhooks

Webhooks allow the VBot system to send real-time notifications to your server when events occur (e.g., new call, call ended, etc.).

::: warning Note
Customers need to purchase an add-on package in their VBot plan to use this feature.
:::

## Purchase Add-on

::: info Notice
Online add-on purchasing is currently under maintenance. Please contact VBot to purchase the package.
:::

## Webhook Settings

After purchasing the **API Service** add-on, go to the [Webhooks](https://console-stable.vbot.vn/group-manager/webhook) configuration page to set it up.

**Setup steps:**

1. Enter your system's webhook **URL**
2. Enter the **Auth header** (if applicable) to authenticate requests
3. Enable the **events** you want to receive notifications for

![Webhooks Configuration](/Webhooks/webhook.avif)

---

## Event Overview

| Event Code                  | Group       | Description                                      |
| --------------------------- | ----------- | ------------------------------------------------ |
| `MANUAL_CALL_COMPLETE`      | Manual Call | Full bundle: History + Recording + AI Extraction |
| `MANUAL_CALL_LOG`           | Manual Call | Single manual call history (just ended)          |
| `MANUAL_CALL_RECORDING`     | Manual Call | Manual call recording file                       |
| `MANUAL_CALL_AI_EXTRACTION` | Manual Call | Manual call AI extraction                        |
| `AUTO_CALL_COMPLETE`        | Auto Call   | Full bundle: History + Recording + AI Extraction |
| `AUTO_CALL_LOG`             | Auto Call   | Single autocall history (just ended)             |
| `AUTO_CALL_RECORDING`       | Auto Call   | Autocall recording file                          |
| `AUTO_CALL_AI_EXTRACTION`   | Auto Call   | Autocall AI extraction                           |
| `P2P_CALL_LOG`              | P2P         | Internal call history                            |
| `IN_COMINGCALL`             | Incoming    | Real-time notification of an incoming call       |

---

## Manual Call

### MANUAL_CALL_COMPLETE

Full bundle sent when a manual call completes, including call history and recording.

**Payload structure:**

| Field               | Type   | Description               |
| ------------------- | ------ | ------------------------- |
| manualCallLog       | Object | Detailed call information |
| manualCallRecording | Object | Call recording details    |

#### `manualCallLog`

| Parameter             | Type    | Description                                            |
| --------------------- | ------- | ------------------------------------------------------ |
| transId               | String  | Call transaction ID (unique)                           |
| projectCode           | String  | Project code                                           |
| typeCall              | Int     | Call type (1: Inbound, 2: Outbound)                    |
| timeCall              | Int     | Ringing duration (seconds)                             |
| durationCall          | Int     | Total call duration (seconds)                          |
| createAt              | Long    | Call creation time (Unix timestamp ms)                 |
| callAt                | Long    | Call start time (Unix timestamp ms)                    |
| callerId              | String  | Caller ID                                              |
| caller                | String  | Caller number                                          |
| callerName            | String  | Caller name                                            |
| typeCaller            | String  | Caller type (`Website_RTC`, `Phone`, `SIP`, ...)       |
| channelCaller         | String  | Caller Channel ID                                      |
| callerMemberNo        | String  | `memberNo` of the caller                               |
| calleeId              | String  | Callee ID                                              |
| callee                | String  | Callee number                                          |
| calleeName            | String  | Callee name                                            |
| typeCallee            | String  | Callee type (`Phone`, `Website_RTC`, `SIP`, ...)       |
| channelCallee         | String  | Callee Channel ID                                      |
| calleeMemberNo        | String  | `memberNo` of the callee                               |
| conferenceId          | String  | Conference room ID (if any)                            |
| telcoCode             | String  | Carrier code (`VTL`, `VNP`, `VMS`, ...)                |
| disposition           | String  | Call status (`ANSWER`, `NOANSWER`, `BUSY`, ...)        |
| hangupCause           | String  | Hangup cause (`NORMAL_CLEARING`, ...)                  |
| sipCode               | String  | SIP response code (`200`, `486`, ...)                  |
| endCall               | String  | Channel ID of the party that ended the call            |
| hotline               | String  | Hotline number used                                    |
| isIvr                 | Boolean | Whether the call went through IVR                      |
| groupId               | String  | Call group ID                                          |
| forwardBotIdEndCall   | String  | Bot ID if the call was forwarded to a bot              |
| paymentChannel        | String  | Payment channel (`MONEY`, ...)                         |
| postage               | Double  | Call charge                                            |
| autoDialServiceCharge | Double  | Autocall service fee                                   |
| campaignTransId       | String  | Campaign transaction ID (if any)                       |
| customerUid           | String  | Customer UID in the system                             |
| customerName          | String  | Customer name                                          |
| firstQuestion         | String  | First question (if IVR was used)                       |
| externalCallId        | String  | Call ID from external system                           |
| groupMemberUid        | String  | Member group UID                                       |

#### `manualCallRecording`

| Parameter      | Type   | Description                                       |
| -------------- | ------ | ------------------------------------------------- |
| transId        | String | Call transaction ID                               |
| externalCallId | String | Call ID from external system                      |
| recordUrl      | String | URL to download recording (Bearer token required) |

<div class="note">
<strong>Note on the <code>externalCallId</code> value:</strong><br/>
The provided <code>externalCallId</code> value must meet the following requirements:
<ul>
  <li>Maximum length: <strong>32 characters</strong>.</li>
  <li>Use only lowercase letters (<code>a</code>–<code>z</code>) and digits (<code>0</code>–<code>9</code>).</li>
  <li>Must <strong>not</strong> contain special characters, uppercase letters, or spaces.</li>
</ul>
</div>

### MANUAL_CALL_LOG

History of a single manual call that just ended. The payload is a flat object with the same fields as [`manualCallLog`](#manualcalllog) above.

### MANUAL_CALL_RECORDING

Manual call recording file. The payload matches [`manualCallRecording`](#manualcallrecording) above.

### MANUAL_CALL_AI_EXTRACTION

AI-extracted data from a manual call. The payload matches [AUTO_CALL_AI_EXTRACTION](#auto-call-ai-extraction).

---

## Auto Call

### AUTO_CALL_COMPLETE

Full bundle sent when an automated call completes, including call history + AI extraction + recording.

**Payload structure:**

| Field                | Type   | Description                                                                     |
| -------------------- | ------ | ------------------------------------------------------------------------------- |
| autoCallLog          | Object | Detailed call information (same as [AUTO_CALL_LOG](#auto-call-log))             |
| autoCallAIExtraction | Object | AI-extracted data (same as [AUTO_CALL_AI_EXTRACTION](#auto-call-ai-extraction)) |
| autoCallRecording    | Object | Recording information (same as [AUTO_CALL_RECORDING](#auto-call-recording))     |

### AUTO_CALL_LOG

History of a single automated call that just ended. The payload is a flat object:

| Parameter           | Type   | Description                                     |
| ------------------- | ------ | ----------------------------------------------- |
| phone               | String | Customer phone number                           |
| duration            | Int    | Total call duration (seconds)                   |
| billsec             | Int    | Billable duration (seconds)                     |
| disposition         | String | Call status (`ANSWER`, `NOANSWER`, `BUSY`, ...) |
| hotlineCode         | String | Hotline code                                    |
| inputLog            | String | DTMF interaction log                            |
| voiceText           | String | Speech-to-text (STT) transcript                 |
| postage             | Double | Call charge                                     |
| serviceCharge       | Double | Service fee                                     |
| memberName          | String | Name of the executing member                    |
| memberAccId         | String | Member Account ID                               |
| memberNo            | String | `memberNo` of the member who created the autocall |
| answerAt            | Long   | Answer time (Unix timestamp ms)                 |
| endCallAt           | Long   | End time (Unix timestamp ms)                    |
| botId               | String | ID of the bot handling the call                 |
| campaignName        | String | Campaign name                                   |
| campaignGroupName   | String | Campaign group name                             |
| templateScriptCode  | String | Script template code                            |
| templateScriptName  | String | Script template name                            |
| transId             | String | Call transaction ID (unique)                    |
| createAt            | Long   | Call creation time (Unix timestamp ms)          |
| postageService      | Double | Additional service charge                       |
| postageBotService   | Double | Bot service charge                              |
| telcoCode           | String | Carrier code (`VTL`, `VNP`, `VMS`, ...)         |
| projectCode         | String | Project code                                    |
| callNet             | String | Call network type (`OFFNET`, `ONNET`)           |
| metaData            | String | Script input metadata (JSON string)             |
| metaDataDescription | String | Metadata field descriptions (JSON string)       |
| externalCallId      | String | Call ID from external system                    |
| callCollectedData   | String | Data collected from the call (JSON string)      |

### AUTO_CALL_AI_EXTRACTION

AI-extracted data from an automated call.

| Parameter         | Type   | Description                                   |
| ----------------- | ------ | --------------------------------------------- |
| transId           | String | Call transaction ID                           |
| externalCallId    | String | Call ID from external system                  |
| callCollectedData | String | AI-extracted data from the call (JSON string) |

`callCollectedData` is a JSON string containing an array of extracted data fields:

| Key in item | Type   | Description        |
| ----------- | ------ | ------------------ |
| cfkey       | String | Field key          |
| cfname      | String | Field display name |
| cfvalue     | String | Extracted value    |
| description | String | Field description  |

### AUTO_CALL_RECORDING

Automated call recording file.

| Parameter      | Type   | Description                                       |
| -------------- | ------ | ------------------------------------------------- |
| transId        | String | Call transaction ID                               |
| externalCallId | String | Call ID from external system                      |
| recordUrl      | String | URL to download recording (Bearer token required) |

<div class="note">
<strong>Note on the <code>externalCallId</code> value:</strong><br/>
The provided <code>externalCallId</code> value must meet the following requirements:
<ul>
  <li>Maximum length: <strong>32 characters</strong>.</li>
  <li>Use only lowercase letters (<code>a</code>–<code>z</code>) and digits (<code>0</code>–<code>9</code>).</li>
  <li>Must <strong>not</strong> contain special characters, uppercase letters, or spaces.</li>
</ul>
</div>

---

## Internal Call (P2P)

### P2P_CALL_LOG

Internal (peer-to-peer) call history. The payload structure matches [`manualCallLog`](#manualcalllog).

---

## Incoming Call

### IN_COMINGCALL

Real-time notification when an incoming call reaches the system. This event is sent as soon as the call starts ringing, before it is answered.

---

## Deprecated Events

::: warning Note
The events below still work but will no longer receive updates. Please migrate to the corresponding new events.
:::

| Legacy Event Code         | Replacement Event | Description           |
| ------------------------- | ----------------- | --------------------- |
| `CAMPAIGN_CALL`           | `AUTO_CALL_LOG`   | Autocall history      |
| `HISTORY_CALL`            | `MANUAL_CALL_LOG` | Manual call history   |
| `HISTORY_CALL_PEERTOPEER` | `P2P_CALL_LOG`    | Internal call history |

### CAMPAIGN_CALL

Payload matches [AUTO_CALL_LOG](#auto-call-log).

### HISTORY_CALL / HISTORY_CALL_PEERTOPEER

| Parameter        | Type   | Description                                     |
| ---------------- | ------ | ----------------------------------------------- |
| hotline_number   | String | Hotline number                                  |
| date_create      | String | Call creation time                              |
| caller           | Array  | List of caller information                      |
| callee           | Array  | List of callee information                      |
| time_call        | String | Talk duration                                   |
| duration_call    | String | Total call duration                             |
| type_call        | String | Call type (`OUTCALL`, `INCALL`)                 |
| group_id         | String | Call group ID                                   |
| disposition      | String | Call status (`ANSWER`, `NOANSWER`, `BUSY`, ...) |
| external_call_id | String | Call ID from external system                    |
| record_file      | Array  | List of recording file URLs                     |

<div class="note">
<strong>Note on the <code>external_call_id</code> value:</strong><br/>
The provided <code>external_call_id</code> value must meet the following requirements:
<ul>
  <li>Maximum length: <strong>32 characters</strong>.</li>
  <li>Use only lowercase letters (<code>a</code>–<code>z</code>) and digits (<code>0</code>–<code>9</code>).</li>
  <li>Must <strong>not</strong> contain special characters, uppercase letters, or spaces.</li>
</ul>
</div>

Each item in `caller` / `callee`:

| Parameter     | Type   | Description                             |
| ------------- | ------ | --------------------------------------- |
| phone         | String | Phone number                            |
| vbot_id       | String | VBot ID                                 |
| date_create   | String | Timestamp                               |
| disposition   | String | Status                                  |
| time_call     | String | Talk duration                           |
| postage       | Double | Call charge                             |
| duration_call | Int    | Call duration (seconds)                 |
| source        | String | Call source (`App_SDK`, `Phone`, `SIP`) |
| member_no     | String | Member extension number                 |
