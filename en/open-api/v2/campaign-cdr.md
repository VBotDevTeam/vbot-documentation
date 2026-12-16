---
outline: deep
---

# Campaign Call History

APIs for looking up campaign call history.

## Webhook: Automated Call Completed

When an automated call (auto call) completes, the system sends the `AUTO_CALL_COMPLETE` webhook event to the registered URL. The message contains complete details: **call history**, **recording**, and **AI-extracted data**.

**Event**: `AUTO_CALL_COMPLETE`

**Method**: `POST` — Sent by the system to the configured webhook URL

### Payload Structure

The payload consists of 3 main parts:

| Section              | Type   | Description                                   |
| -------------------- | ------ | --------------------------------------------- |
| autoCallLog          | Object | Detailed call information                     |
| autoCallAIExtraction | Object | Data extracted by AI from the conversation    |
| autoCallRecording    | Object | Call recording information                    |

### `autoCallLog` — Call History

| Parameter           | Type   | Description                                                      |
| ------------------- | ------ | ---------------------------------------------------------------- |
| phone               | String | Customer phone number                                            |
| duration            | Int    | Total call duration (seconds)                                    |
| billsec             | Int    | Billable duration (seconds)                                      |
| disposition         | String | Call status (`ANSWER`, `NOANSWER`, `BUSY`, ...)                  |
| hotlineCode         | String | Hotline code (switchboard number)                                |
| inputLog            | String | Customer DTMF interaction log                                    |
| voiceText           | String | Transcribed speech content (STT)                                 |
| postage             | Double | Call charge                                                      |
| serviceCharge       | Double | Service fee                                                      |
| memberName          | String | Handling member name                                             |
| memberAccId         | String | Member Account ID                                                |
| answerAt            | Long   | Answer timestamp (Unix timestamp ms)                             |
| endCallAt           | Long   | Call end timestamp (Unix timestamp ms)                           |
| botId               | String | ID of the bot that handled the call                              |
| campaignName        | String | Campaign name                                                    |
| campaignGroupName   | String | Campaign group name                                              |
| templateScriptCode  | String | Script template code                                             |
| templateScriptName  | String | Script template name                                             |
| transId             | String | Call transaction ID (unique)                                     |
| createAt            | Long   | Call creation timestamp (Unix timestamp ms)                      |
| postageService      | Double | Additional service fee                                           |
| postageBotService   | Double | Bot service fee                                                  |
| telcoCode           | String | Carrier code (`VTL`, `VNP`, `VMS`, ...)                          |
| projectCode         | String | Project code                                                     |
| callNet             | String | Call network type (`OFFNET`, `ONNET`)                            |
| metaData            | String | Meta data (JSON string) — input script variables                 |
| metaDataDescription | String | Meta field descriptions (JSON string)                            |
| externalCallId      | String | Call ID from an external system                                  |
| callCollectedData   | String | Collected data from the call (JSON string) — includes AI results |

### `autoCallAIExtraction` — AI Extracted Data

| Parameter         | Type   | Description                                                       |
| ----------------- | ------ | ----------------------------------------------------------------- |
| transId           | String | Call transaction ID                                               |
| externalCallId    | String | Call ID from an external system                                   |
| callCollectedData | String | AI extraction results (JSON string) — list of data fields         |

**Structure of each item in `callCollectedData`:**

| Parameter   | Type   | Description                |
| ----------- | ------ | -------------------------- |
| cfkey       | String | Data field key             |
| cfname      | String | Display name               |
| cfvalue     | String | Value extracted by AI      |
| description | String | Data field description     |

### `autoCallRecording` — Call Recording

| Parameter      | Type   | Description                                         |
| -------------- | ------ | --------------------------------------------------- |
| transId        | String | Call transaction ID                                 |
| externalCallId | String | Call ID from an external system                     |
| recordUrl      | String | Recording download URL (requires Bearer token)      |

<div class="note">
<strong>Note on <code>externalCallId</code> value:</strong><br/>
The passed <code>externalCallId</code> value must satisfy the following conditions:
<ul>
  <li>Maximum length: <strong>32 characters</strong>.</li>
  <li>Use only lowercase letters (<code>a</code>–<code>z</code>) and digits (<code>0</code>–<code>9</code>).</li>
  <li><strong>Must not</strong> contain special characters, uppercase letters, or spaces.</li>
</ul>
</div>

---

## Webhook: Automated Call AI Extraction

When AI completes extracting data from an automated call, the system sends the `AUTO_CALL_AI_EXTRACTION` webhook event to the registered URL.

**Event**: `AUTO_CALL_AI_EXTRACTION`

**Method**: `POST` — Sent by the system to the configured webhook URL

### Payload Structure

| Parameter         | Type   | Description                                               |
| ----------------- | ------ | --------------------------------------------------------- |
| transId           | String | Call transaction ID                                       |
| externalCallId    | String | Call ID from an external system                           |
| callCollectedData | String | AI extraction results (JSON string) — list of data fields |

<div class="note">
<strong>Note on <code>externalCallId</code> value:</strong><br/>
The passed <code>externalCallId</code> value must satisfy the following conditions:
<ul>
  <li>Maximum length: <strong>32 characters</strong>.</li>
  <li>Use only lowercase letters (<code>a</code>–<code>z</code>) and digits (<code>0</code>–<code>9</code>).</li>
  <li><strong>Must not</strong> contain special characters, uppercase letters, or spaces.</li>
</ul>
</div>

**Structure of each item in `callCollectedData`:**

| Parameter   | Type   | Description            |
| ----------- | ------ | ---------------------- |
| cfkey       | String | Data field key         |
| cfname      | String | Display name           |
| cfvalue     | String | Value extracted by AI  |
| description | String | Data field description |

---

## Webhook: Automated Call Recording

When the automated call recording file is ready, the system sends the `AUTO_CALL_RECORDING` webhook event to the registered URL.

**Event**: `AUTO_CALL_RECORDING`

**Method**: `POST` — Sent by the system to the configured webhook URL

### Payload Structure

| Parameter      | Type   | Description                                    |
| -------------- | ------ | ---------------------------------------------- |
| transId        | String | Call transaction ID                            |
| externalCallId | String | Call ID from an external system                |
| recordUrl      | String | Recording download URL (requires Bearer token) |

<div class="note">
<strong>Note on <code>externalCallId</code> value:</strong><br/>
The passed <code>externalCallId</code> value must satisfy the following conditions:
<ul>
  <li>Maximum length: <strong>32 characters</strong>.</li>
  <li>Use only lowercase letters (<code>a</code>–<code>z</code>) and digits (<code>0</code>–<code>9</code>).</li>
  <li><strong>Must not</strong> contain special characters, uppercase letters, or spaces.</li>
</ul>
</div>

---

## Get Bot Conversation

<div class="api-container">
  <span class="api-method method-get">GET</span>
  <span>[URL]/api/campaignCall/cdr/getBotConversation?vbot_id={vbot_id}&project_code={project_code}&bot_id={bot_id}&trans_id={trans_id}</span>
</div>

**Header**

| Parameter     | Value                 |
| ------------- | --------------------- |
| Authorization | Bearer `access_token` |

**Parameters**

| Parameter    | Type   | Description    |
| ------------ | ------ | -------------- |
| vbot_id      | String | VBotID         |
| project_code | String | Group code     |
| bot_id       | String | Bot ID         |
| trans_id     | String | Transaction ID |

**Response**

| Parameter | Type   | Description                              |
| --------- | ------ | ---------------------------------------- |
| error     | Int    | Error code (0: Success, non-zero: Error) |
| message   | String | Information                              |
| data      | String | Returned data                            |

**Example response**

```json
{
  "error": 2,
  "message": "sample string 3",
  "data": "sample string 4"
}
```

---

## Get Call History List

<div class="api-container">
  <span class="api-method method-get">GET</span>
  <span>[URL]/api/campaignCall/cdr/getAll?vbot_id={vbot_id}&project_code={project_code}&bot_id={bot_id}&campaign_code={campaign_code}&member={member}&template_script_code={template_script_code}&disposition={disposition}&key={key}&end_date={end_date}&start_date={start_date}&hotline={hotline}&input_log_search={input_log_search}&status={status}&page={page}&size={size}</span>
</div>

**Header**

| Parameter     | Value                 |
| ------------- | --------------------- |
| Authorization | Bearer `access_token` |

**Parameters**

| Parameter            | Type   | Description                                                                   |
| -------------------- | ------ | ----------------------------------------------------------------------------- |
| vbot_id              | String | VBotID                                                                        |
| project_code         | String | Group code                                                                    |
| bot_id               | String | Bot ID                                                                        |
| campaign_code        | String | Campaign code                                                                 |
| member               | String | Member                                                                        |
| template_script_code | String | Script template code                                                          |
| disposition          | String | Call status. See [`disposition` values table](#disposition-values)            |
| key                  | String | Search keyword                                                                |
| end_date             | Int    | End date                                                                      |
| start_date           | Int    | Start date                                                                    |
| hotline              | String | Hotline                                                                       |
| input_log_search     | String | Log search                                                                    |
| status               | Int    | Status                                                                        |
| page                 | Int    | Page number                                                                   |
| size                 | Int    | Items per page                                                                |

**`disposition` Values** {#disposition-values}

| Value           | Description               |
| --------------- | ------------------------- |
| misscall        | Missed call               |
| answer          | Answered                  |
| busy            | Busy                      |
| noanswer        | No answer                 |
| cancel          | Call cancelled            |
| congestion      | Network error             |
| chanunavail     | Unreachable               |
| dontcall        | Rejected by recipient     |
| torture         | Network error             |
| invalidargs     | Invalid parameters        |
| someoneanswered | Answered by someone else  |
| logout          | Logged out                |
| botivr          | CallBot                   |
| more            | No answer                 |

**Response**

| Parameter | Type   | Description                              |
| --------- | ------ | ---------------------------------------- |
| error     | Int    | Error code (0: Success, non-zero: Error) |
| message   | String | Information                              |

**Example response**

```json
{
  "error": 2,
  "message": "sample string 3",
  "data": [
    {
      "phone": "sample string 1",
      "name": "sample string 2",
      "customer_uid": "sample string 3",
      "duration": 4,
      "billsec": 5,
      "sip_code": "sample string 6",
      "disposition": "sample string 7",
      "input_log": "sample string 8",
      "status": 9,
      "postage": 10.1,
      "service_charge": 11.1,
      "postage_bot_service": 12.1,
      "member": {
        "name": "sample string 1",
        "color": "sample string 2",
        "vbot_id": "sample string 3"
      },
      "hotline": {
        "code": "sample string 1",
        "name": "sample string 2",
        "phone_number": "sample string 3"
      },
      "call_collected_data": [
        {
          "cfkey": "sample string 1",
          "cfname": "sample string 2",
          "cfvalue": "sample string 3",
          "description": "sample string 4"
        },
        {
          "cfkey": "sample string 1",
          "cfname": "sample string 2",
          "cfvalue": "sample string 3",
          "description": "sample string 4"
        }
      ],
      "answer_at": 13,
      "end_call_at": 14,
      "campaign_name": "sample string 15",
      "campaign_code": "sample string 16",
      "campaign_group_name": "sample string 17",
      "campaign_group_code": "sample string 18",
      "template_script_name": "sample string 19",
      "template_script_code": "sample string 20",
      "voice_text": "sample string 21",
      "create_at": 22,
      "bot_id": "sample string 23",
      "trans_id": "sample string 24",
      "create_by": "sample string 25",
      "score": 26.1,
      "is_record": true
    },
    {
      "phone": "sample string 1",
      "name": "sample string 2",
      "customer_uid": "sample string 3",
      "duration": 4,
      "billsec": 5,
      "sip_code": "sample string 6",
      "disposition": "sample string 7",
      "input_log": "sample string 8",
      "status": 9,
      "postage": 10.1,
      "service_charge": 11.1,
      "postage_bot_service": 12.1,
      "member": {
        "name": "sample string 1",
        "color": "sample string 2",
        "vbot_id": "sample string 3"
      },
      "hotline": {
        "code": "sample string 1",
        "name": "sample string 2",
        "phone_number": "sample string 3"
      },
      "call_collected_data": [
        {
          "cfkey": "sample string 1",
          "cfname": "sample string 2",
          "cfvalue": "sample string 3",
          "description": "sample string 4"
        },
        {
          "cfkey": "sample string 1",
          "cfname": "sample string 2",
          "cfvalue": "sample string 3",
          "description": "sample string 4"
        }
      ],
      "answer_at": 13,
      "end_call_at": 14,
      "campaign_name": "sample string 15",
      "campaign_code": "sample string 16",
      "campaign_group_name": "sample string 17",
      "campaign_group_code": "sample string 18",
      "template_script_name": "sample string 19",
      "template_script_code": "sample string 20",
      "voice_text": "sample string 21",
      "create_at": 22,
      "bot_id": "sample string 23",
      "trans_id": "sample string 24",
      "create_by": "sample string 25",
      "score": 26.1,
      "is_record": true
    }
  ]
}
```

---

## Count Call History

<div class="api-container">
  <span class="api-method method-get">GET</span>
  <span>[URL]/api/campaignCall/cdr/countAll?vbot_id={vbot_id}&project_code={project_code}&bot_id={bot_id}&campaign_code={campaign_code}&member={member}&template_script_code={template_script_code}&disposition={disposition}&key={key}&end_date={end_date}&start_date={start_date}&hotline={hotline}&input_log_search={input_log_search}&status={status}&page={page}&size={size}</span>
</div>

**Header**

| Parameter     | Value                 |
| ------------- | --------------------- |
| Authorization | Bearer `access_token` |

**Parameters**

| Parameter            | Type   | Description          |
| -------------------- | ------ | -------------------- |
| vbot_id              | String | VBotID               |
| project_code         | String | Group code           |
| bot_id               | String | Bot ID               |
| campaign_code        | String | Campaign code        |
| member               | String | Member               |
| template_script_code | String | Script template code |
| disposition          | String | Call status          |
| key                  | String | Search keyword       |
| end_date             | Int    | End date             |
| start_date           | Int    | Start date           |
| hotline              | String | Hotline              |
| input_log_search     | String | Log search           |
| status               | Int    | Status               |
| page                 | Int    | Page number          |
| size                 | Int    | Items per page       |

**Response**

| Parameter | Type   | Description                              |
| --------- | ------ | ---------------------------------------- |
| error     | Int    | Error code (0: Success, non-zero: Error) |
| message   | String | Information                              |
| data      | Int    | Returned data                            |

**Example response**

```json
{
  "error": 2,
  "message": "sample string 3",
  "data": 4
}
```

---
