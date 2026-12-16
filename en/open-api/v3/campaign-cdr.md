---
outline: deep
---

# Campaign Call Logs

APIs for querying automated campaign call logs and Webhook events for receiving call data.

## Webhook: Automated Call Completed

When an automated call (auto call) completes, the system sends the `AUTO_CALL_COMPLETE` webhook event to the registered URL. The payload includes complete details: **call history**, **recording**, and **AI-extracted data**.

**Event**: `AUTO_CALL_COMPLETE`

**Method**: `POST` — Sent by the system to the configured webhook URL

### Payload Structure

The payload consists of 3 main sections:

| Section              | Type   | Description                            |
| -------------------- | ------ | -------------------------------------- |
| autoCallLog          | Object | Detailed call information              |
| autoCallAIExtraction | Object | AI-extracted data from the conversation |
| autoCallRecording    | Object | Call recording information             |

### `autoCallLog` — Call History

| Parameter           | Type   | Description                                                                        |
| ------------------- | ------ | ---------------------------------------------------------------------------------- |
| phone               | String | Customer phone number                                                              |
| duration            | Int    | Total call duration (seconds)                                                      |
| billsec             | Int    | Billable duration (seconds)                                                        |
| disposition         | String | Call status (see [Status Lookup Table](#autocall-status-lookup-table))             |
| hotlineCode         | String | Hotline code (caller ID)                                                           |
| inputLog            | String | Customer DTMF interaction log                                                      |
| voiceText           | String | Speech-to-text (STT) transcript                                                    |
| postage             | Double | Call charge                                                                        |
| serviceCharge       | Double | Service fee                                                                        |
| memberName          | String | Executing member name                                                              |
| memberAccId         | String | Member Account ID                                                                  |
| answerAt            | Long   | Answer time (Unix timestamp ms)                                                    |
| endCallAt           | Long   | Call end time (Unix timestamp ms)                                                  |
| botId               | String | ID of the bot handling the call                                                    |
| campaignName        | String | Campaign name                                                                      |
| campaignGroupName   | String | Campaign group name                                                                |
| templateScriptCode  | String | Script template code                                                               |
| templateScriptName  | String | Script template name                                                               |
| transId             | String | Call transaction ID (unique)                                                       |
| createAt            | Long   | Call creation time (Unix timestamp ms)                                             |
| postageService      | Double | Additional service charge                                                          |
| postageBotService   | Double | Bot service charge                                                                 |
| telcoCode           | String | Carrier code (`VTL`, `VNP`, `VMS`, ...)                                            |
| projectCode         | String | Project code                                                                       |
| callNet             | String | Call network type (`OFFNET`, `ONNET`)                                              |
| metaData            | String | Metadata (JSON string) — script input variables                                    |
| metaDataDescription | String | Metadata field descriptions (JSON string)                                          |
| externalCallId      | String | Call ID from external system                                                       |
| callCollectedData   | String | Data collected from the call (JSON string) — including AI extraction results       |

<div id="autocall-status-lookup-table" style="scroll-margin-top: 80px;"></div>

**Status Lookup Table**

Below are the `disposition` statuses and their detailed meanings:

| disposition       | Meaning                                        |
| ----------------- | ---------------------------------------------- |
| `NOT_FOUND_PRICE` | Insufficient funds                             |
| `NOT_FOUND_TELCO` | Carrier not found                              |
| `ANSWER`          | Answered                                       |
| `NOANSWER`        | Recipient temporarily unreachable              |
| `BUSY`            | Recipient is currently busy                    |
| `NOT_MONEY`       | Insufficient account balance to place the call |
| `SERVER_ERROR`    | Connection error                               |

### `autoCallAIExtraction` — AI-Extracted Data

| Parameter         | Type   | Description                                                       |
| ----------------- | ------ | ----------------------------------------------------------------- |
| transId           | String | Call transaction ID                                               |
| externalCallId    | String | Call ID from external system                                      |
| callCollectedData | String | AI-extracted results (JSON string) — list of extracted data fields |

**Structure of each item in `callCollectedData`:**

| Parameter   | Type   | Description        |
| ----------- | ------ | ------------------ |
| cfkey       | String | Data field key     |
| cfname      | String | Display name       |
| cfvalue     | String | AI-extracted value |
| description | String | Field description  |

### `autoCallRecording` — Call Recording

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
  <li>Only lowercase letters (<code>a</code>–<code>z</code>) and digits (<code>0</code>–<code>9</code>) are allowed.</li>
  <li>Must <strong>not</strong> contain special characters, uppercase letters, or spaces.</li>
</ul>
</div>

---

## Webhook: Automated Call AI Extraction

When AI completes extracting data from an automated call, the system sends the `AUTO_CALL_AI_EXTRACTION` webhook event to the registered URL.

**Event**: `AUTO_CALL_AI_EXTRACTION`

**Method**: `POST` — Sent by the system to the configured webhook URL

### Payload Structure

| Parameter         | Type   | Description                                                       |
| ----------------- | ------ | ----------------------------------------------------------------- |
| transId           | String | Call transaction ID                                               |
| externalCallId    | String | Call ID from external system                                      |
| callCollectedData | String | AI-extracted results (JSON string) — list of extracted data fields |

<div class="note">
<strong>Note on the <code>externalCallId</code> value:</strong><br/>
The provided <code>externalCallId</code> value must meet the following requirements:
<ul>
  <li>Maximum length: <strong>32 characters</strong>.</li>
  <li>Only lowercase letters (<code>a</code>–<code>z</code>) and digits (<code>0</code>–<code>9</code>) are allowed.</li>
  <li>Must <strong>not</strong> contain special characters, uppercase letters, or spaces.</li>
</ul>
</div>

**Structure of each item in `callCollectedData`:**

| Parameter   | Type   | Description        |
| ----------- | ------ | ------------------ |
| cfkey       | String | Data field key     |
| cfname      | String | Display name       |
| cfvalue     | String | AI-extracted value |
| description | String | Field description  |

---

## Webhook: Automated Call Recording

When an automated call recording file is ready, the system sends the `AUTO_CALL_RECORDING` webhook event to the registered URL.

**Event**: `AUTO_CALL_RECORDING`

**Method**: `POST` — Sent by the system to the configured webhook URL

### Payload Structure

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
  <li>Only lowercase letters (<code>a</code>–<code>z</code>) and digits (<code>0</code>–<code>9</code>) are allowed.</li>
  <li>Must <strong>not</strong> contain special characters, uppercase letters, or spaces.</li>
</ul>
</div>

---

## Get Bot Conversation {#get-bot-conversation}

Retrieve the detailed AI bot conversation transcript from a call. Used for scripts integrated with an AI bot.

<div class="api-container">
  <span class="api-method method-get">GET</span>
  <span>[URL]/m-auto-call/api/cdr/get-bot-conversation?trans_id={trans_id}&bot_id={bot_id}</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Parameters**

| Parameter  | Type   | Required | Description                                                                          |
| ---------- | ------ | -------- | ------------------------------------------------------------------------------------ |
| `trans_id` | String | Yes      | Call transaction ID (obtained from CDR)                                              |
| `bot_id`   | String | No       | AI bot ID. If omitted, the system resolves it automatically from CDR via `trans_id`  |

**Response**

| Parameter | Type   | Description                                        |
| --------- | ------ | -------------------------------------------------- |
| status    | Int    | HTTP Status code (`200` - Success)                 |
| msg       | String | Response message (`Success`)                       |
| errorCode | Int    | Business error code (`0` - Success)                |
| data      | String | Conversation transcript between AI bot and customer |

**Example response**

Success:

```json
{
  "status": 200,
  "msg": "Success",
  "errorCode": 0,
  "data": "assistant: Xin chào, tôi là trợ lý ảo của công ty ABC. Hôm nay tôi gọi để nhắc anh/chị về khoản thanh toán. | user: Vâng, tôi biết rồi. | assistant: Anh/chị có muốn thanh toán ngay không ạ? | user: Để tôi thanh toán chiều nay. | assistant: Dạ vâng, cảm ơn anh/chị. Chúc anh/chị một ngày tốt lành. |"
}
```

Error (CDR or bot not found):

```json
{
  "status": 500,
  "msg": "error",
  "errorCode": 500,
  "data": null
}
```

**Error Codes**

| errorCode | status | Description  |
| --------- | ------ | ------------ |
| `0`       | `200`  | Success      |
| `500`     | `500`  | System error |

<div class="note">
<strong>Notes:</strong>
<ul>
  <li>The conversation transcript is returned as a string with turns separated by the <code>|</code> character.</li>
  <li>Each turn follows the format: <code>role: content |</code>, where <code>role</code> is <code>assistant</code> (AI bot) or <code>user</code> (customer).</li>
  <li>If <code>bot_id</code> is omitted, the system automatically looks it up from the CDR record using <code>trans_id</code>.</li>
</ul>
</div>

---

## Get Call Log List {#get-call-log-list}

Retrieve a paginated list of detailed call logs, supporting multiple advanced filters (by keyword, time range, status, script, call charge, AI bot recognition results, etc.).

<div class="api-container">
  <span class="api-method method-get">GET</span>
  <span>[URL]/m-auto-call/api/cdr/get-all?key_search={key_search}&input_log_search={input_log_search}&disposition_search={disposition_search}&project_code={project_code}&bot_id={bot_id}&campaign_code={campaign_code}&member={member}&template_script_code={template_script_code}&status={status}&hotline={hotline}&min_postage={min_postage}&max_postage={max_postage}&start_date={start_date}&end_date={end_date}&page={page}&size={size}</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Parameters**

| Parameter            | Type   | Required | Description                                                               |
| -------------------- | ------ | -------- | ------------------------------------------------------------------------- |
| key_search           | String |          | Search keyword (phone number, customerUid, name)                          |
| input_log_search     | String |          | Filter by bot recognition / keypad input                                  |
| disposition_search   | String |          | Filter by call status (see [Status Lookup Table](#status-lookup-table))   |
| project_code         | String |          | Project code. Automatically resolved from X-API-Key if omitted            |
| bot_id               | String |          | AI bot ID                                                                 |
| campaign_code        | String |          | Campaign code                                                             |
| member               | String |          | Creator's MemberUid (members can only view their own CDRs)                |
| template_script_code | String |          | Call script template code                                                 |
| status               | Int    |          | CDR status, default: -1 (all)                                             |
| hotline              | String |          | Outbound hotline code                                                     |
| min_postage          | Double |          | Minimum call charge                                                       |
| max_postage          | Double |          | Maximum call charge                                                       |
| start_date           | Long   |          | Start time (Unix timestamp - epoch milliseconds)                          |
| end_date             | Long   |          | End time (Unix timestamp - epoch milliseconds)                            |
| page                 | Int    |          | Page number (default: 1)                                                  |
| size                 | Int    |          | Items per page (default: 10)                                              |

**Response**

| Parameter | Type                | Description                         |
| --------- | ------------------- | ----------------------------------- |
| status    | Int                 | HTTP Status code (`200` - Success)  |
| msg       | String              | Response message (`Success`)        |
| errorCode | Int                 | Business error code (`0` - Success) |
| data      | Array\<CdrDetails\> | List of CDR records                 |

**Item structure in `data` (Call details):**

| Parameter              | Type    | Description                                                               |
| ---------------------- | ------- | ------------------------------------------------------------------------- |
| phone                  | String  | Recipient phone number                                                    |
| name                   | String  | Customer name                                                             |
| customerUid            | String  | Customer ID                                                               |
| duration               | Int     | Total call duration (seconds)                                             |
| billsec                | Int     | Billable talk duration (seconds)                                          |
| sipCode                | String  | SIP response code (see [Status Lookup Table](#status-lookup-table))       |
| disposition            | String  | Call status (see [Status Lookup Table](#status-lookup-table))             |
| hotline                | Object  | Outbound hotline information                                              |
| inputLog               | String  | Bot recognition / keypad input                                            |
| voiceText              | String  | Speech-to-text transcript                                                 |
| status                 | Int     | CDR status                                                                |
| botMemberStatusConnect | String  | Bot-member connection status                                              |
| postage                | Double  | Call charge                                                               |
| serviceCharge          | Double  | Service fee                                                               |
| postageBotService      | Double  | AI bot service fee                                                        |
| externalCallId         | String  | Call ID from external system                                              |
| member                 | Object  | Assigned member information                                               |
| answerAt               | Long    | Answer time (Unix timestamp - ms)                                         |
| endCallAt              | Long    | End time (Unix timestamp - ms)                                            |
| botId                  | String  | AI bot ID                                                                 |
| campaignId             | Long    | Campaign ID                                                               |
| campaignCode           | String  | Campaign code                                                             |
| campaignName           | String  | Campaign name                                                             |
| campaignGroupId        | Long    | Campaign group ID                                                         |
| campaignGroupCode      | String  | Campaign group code                                                       |
| campaignGroupName      | String  | Campaign group name                                                       |
| templateScriptId       | Long    | Script template ID                                                        |
| templateScriptCode     | String  | Script template code                                                      |
| templateScriptName     | String  | Script template name                                                      |
| transId                | String  | Call transaction ID (unique)                                              |
| createAt               | Long    | Creation time (Unix timestamp - ms)                                       |
| isRecord               | Boolean | Whether a recording file exists                                           |
| score                  | Float   | Call evaluation score                                                     |
| callCollectedData      | Array   | Collected / AI-extracted data from the call                               |

**Structure of each item in `callCollectedData`:**

| Parameter   | Type   | Description                  |
| ----------- | ------ | ---------------------------- |
| cfkey       | String | Custom field key             |
| cfname      | String | Custom field name            |
| cfvalue     | String | Collected / AI-extracted value |
| description | String | Field description            |

**Example response**

```json
{
  "status": 200,
  "msg": "Success",
  "errorCode": 0,
  "data": [
    {
      "phone": "0987654321",
      "name": "Nguyen Van A",
      "customerUid": "CUST_001",
      "duration": 45,
      "billsec": 30,
      "sipCode": "200",
      "disposition": "ANSWERED",
      "status": 1,
      "postage": 500.0,
      "externalCallId": "extcall001",
      "campaignCode": "CAMP_001",
      "campaignName": "Chiến dịch 1",
      "templateScriptCode": "SCRIPT_001",
      "templateScriptName": "Kịch bản 1",
      "transId": "trans_abc123",
      "createAt": 1695254400000,
      "answerAt": 1695254410000,
      "endCallAt": 1695254440000,
      "isRecord": true,
      "callCollectedData": [
        {
          "cfkey": "cf_ho_ten",
          "cfname": "Họ tên",
          "cfvalue": "Nguyen Van A",
          "description": ""
        }
      ]
    }
  ]
}
```

**Error Codes**

| errorCode | status | Description        |
| --------- | ------ | ------------------ |
| `0`       | `200`  | Success            |
| `803`     | `500`  | Permission denied  |
| `500`     | `500`  | System error       |

---

## Get Call Log Count {#get-call-log-count}

Returns the total number of automated call log records matching the filter criteria.

<div class="api-container">
  <span class="api-method method-get">GET</span>
  <span>[URL]/m-auto-call/api/cdr/count?key_search={key_search}&input_log_search={input_log_search}&disposition_search={disposition_search}&project_code={project_code}&bot_id={bot_id}&campaign_code={campaign_code}&member={member}&template_script_code={template_script_code}&status={status}&hotline={hotline}&min_postage={min_postage}&max_postage={max_postage}&start_date={start_date}&end_date={end_date}&page={page}&size={size}</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Parameters**

| Parameter              | Type   | Required | Description                                                               |
| ---------------------- | ------ | -------- | ------------------------------------------------------------------------- |
| `key_search`           | String |          | Search keyword (phone number, customerUid, name)                          |
| `input_log_search`     | String |          | Filter by bot recognition content                                         |
| `disposition_search`   | String |          | Filter by call status (see [Status Lookup Table](#status-lookup-table))   |
| `project_code`         | String |          | Project code. Automatically resolved from X-API-Key if omitted            |
| `bot_id`               | String |          | AI bot ID                                                                 |
| `campaign_code`        | String |          | Campaign code                                                             |
| `member`               | String |          | Creator's MemberUid (members can only view their own CDRs)                |
| `template_script_code` | String |          | Call script template code                                                 |
| `status`               | Int    |          | CDR status. Default: `-1` (all)                                           |
| `hotline`              | String |          | Hotline code                                                              |
| `min_postage`          | Double |          | Minimum call charge                                                       |
| `max_postage`          | Double |          | Maximum call charge                                                       |
| `start_date`           | Long   |          | Start time (Unix timestamp - epoch milliseconds)                          |
| `end_date`             | Long   |          | End time (Unix timestamp - epoch milliseconds)                            |
| `page`                 | Int    |          | Current page (default: `1`)                                               |
| `size`                 | Int    |          | Records per page (default: `10`)                                          |

**Response**

| Parameter | Type   | Description                         |
| --------- | ------ | ----------------------------------- |
| status    | Int    | HTTP Status code (`200` - Success)  |
| msg       | String | Response message (`Success`)        |
| errorCode | Int    | Business error code (`0` - Success) |
| data      | Int    | Total number of matching CDR records |

**Example response**

```json
{
  "status": 200,
  "msg": "Success",
  "errorCode": 0,
  "data": 1250
}
```

**Error Codes**

| errorCode | status | Description  |
| --------- | ------ | ------------ |
| `0`       | `200`  | Success      |
| `500`     | `500`  | System error |

---

<div id="status-lookup-table" style="scroll-margin-top: 80px;"></div>

**Status Lookup Table**

Below is the mapping between `sipCode`, `disposition`, and their detailed meanings in the system:

| sipCode | disposition       | Meaning                                        |
| ------- | ----------------- | ---------------------------------------------- |
| `101`   | `NOT_FOUND_PRICE` | Insufficient funds                             |
| `102`   | `NOT_FOUND_TELCO` | Carrier not found                              |
| `200`   | `ANSWER`          | Answered                                       |
| `480`   | `NOANSWER`        | Recipient temporarily unreachable              |
| `486`   | `BUSY`            | Recipient is currently busy                    |
| `402`   | `NOT_MONEY`       | Insufficient account balance to place the call |
| `500`   | `SERVER_ERROR`    | Connection error                               |

---

## Legacy APIs (Deprecated)

::: warning Recommendation
The APIs below belong to the legacy version (Deprecated). The system **still supports and maintains them in normal operation**. However, VBot **recommends** migrating to the newer APIs above (`/m-auto-call/api/cdr/get-all`, `/m-auto-call/api/cdr/count`, `/m-auto-call/api/cdr/get-bot-conversation`) for optimal performance and access to future feature updates.
:::

### Get Call Log List (Deprecated) {#get-call-log-list-deprecated}

<div class="api-container">
  <span class="api-method method-get">GET</span>
  <span>[URL]/api/campaignCall/cdr/getAll?bot_id={bot_id}&campaign_code={campaign_code}&member={member}&template_script_code={template_script_code}&disposition={disposition}&key={key}&end_date={end_date}&start_date={start_date}&hotline={hotline}&input_log_search={input_log_search}&status={status}&page={page}&size={size}</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Parameters**

| Parameter            | Type   | Description                                                               |
| -------------------- | ------ | ------------------------------------------------------------------------- |
| bot_id               | String | Bot ID                                                                    |
| campaign_code        | String | Campaign code                                                             |
| member               | String | Member                                                                    |
| template_script_code | String | Script template code                                                      |
| disposition          | String | Call status (see [Status Lookup Table](#status-lookup-table))             |
| key                  | String | Search keyword                                                            |
| end_date             | Int    | End date                                                                  |
| start_date           | Int    | Start date                                                                |
| hotline              | String | Hotline                                                                   |
| input_log_search     | String | Search log                                                                |
| status               | Int    | Status                                                                    |
| page                 | Int    | Page number                                                               |
| size                 | Int    | Items per page                                                            |

**Response**

| Parameter | Type   | Description                              |
| --------- | ------ | ---------------------------------------- |
| error     | Int    | Error code (0: Success, non-zero: Error) |
| message   | String | Information                              |
| data      | Array  | List of call history records             |

**Example response**

```json
{
  "error": 0,
  "message": "Success",
  "data": [
    {
      "phone": "0987654321",
      "name": "Nguyễn Văn A",
      "customer_uid": "CUST_001",
      "duration": 45,
      "billsec": 30,
      "sip_code": "200",
      "disposition": "answer",
      "input_log": "",
      "status": 1,
      "postage": 500.0,
      "service_charge": 0.0,
      "postage_bot_service": 100.0,
      "member": {
        "name": "Admin",
        "color": "#19b24f"
      },
      "hotline": {
        "code": "HL01",
        "name": "Hotline CSKH",
        "phone_number": "02473001234"
      },
      "call_collected_data": [
        {
          "cfkey": "cf_ho_ten",
          "cfname": "Họ tên",
          "cfvalue": "Nguyễn Văn A",
          "description": ""
        }
      ],
      "answer_at": 1695254410000,
      "end_call_at": 1695254440000,
      "campaign_name": "Chiến dịch xác nhận đơn hàng",
      "campaign_code": "CAMP_001",
      "campaign_group_name": "Nhóm CSKH",
      "campaign_group_code": "GRP_001",
      "template_script_name": "Kịch bản xác nhận",
      "template_script_code": "SCRIPT_001",
      "voice_text": "Khách hàng đồng ý nhận hàng",
      "create_at": 1695254400000,
      "bot_id": "BOT_001",
      "trans_id": "TRANS_123456",
      "create_by": "user01",
      "score": 5.0,
      "is_record": true
    }
  ]
}
```

---

### Get Call Log Count (Deprecated) {#get-call-log-count-deprecated}

<div class="api-container">
  <span class="api-method method-get">GET</span>
  <span>[URL]/api/campaignCall/cdr/countAll?bot_id={bot_id}&campaign_code={campaign_code}&member={member}&template_script_code={template_script_code}&disposition={disposition}&key={key}&end_date={end_date}&start_date={start_date}&hotline={hotline}&input_log_search={input_log_search}&status={status}&page={page}&size={size}</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Parameters**

| Parameter            | Type   | Description                                                               |
| -------------------- | ------ | ------------------------------------------------------------------------- |
| bot_id               | String | Bot ID                                                                    |
| campaign_code        | String | Campaign code                                                             |
| member               | String | Member                                                                    |
| template_script_code | String | Script template code                                                      |
| disposition          | String | Call status (see [Status Lookup Table](#status-lookup-table))             |
| key                  | String | Search keyword                                                            |
| end_date             | Int    | End date                                                                  |
| start_date           | Int    | Start date                                                                |
| hotline              | String | Hotline                                                                   |
| input_log_search     | String | Search log                                                                |
| status               | Int    | Status                                                                    |
| page                 | Int    | Page number                                                               |
| size                 | Int    | Items per page                                                            |

**Response**

| Parameter | Type   | Description                              |
| --------- | ------ | ---------------------------------------- |
| error     | Int    | Error code (0: Success, non-zero: Error) |
| message   | String | Information                              |
| data      | Int    | Total number of CDR records              |

**Example response**

```json
{
  "error": 0,
  "message": "Success",
  "data": 128
}
```

---

### Get Bot Conversation (Deprecated) {#get-bot-conversation-deprecated}

Retrieve the detailed AI bot conversation transcript from a call (legacy version).

<div class="api-container">
  <span class="api-method method-get">GET</span>
  <span>[URL]/api/campaignCall/cdr/getBotConversation?bot_id={bot_id}&trans_id={trans_id}</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Parameters**

| Parameter  | Type   | Description    |
| ---------- | ------ | -------------- |
| `bot_id`   | String | Bot ID         |
| `trans_id` | String | Transaction ID |

**Response**

| Parameter | Type   | Description                              |
| --------- | ------ | ---------------------------------------- |
| `error`   | Int    | Error code (0: Success, non-zero: Error) |
| `message` | String | Information                              |
| `data`    | String | Returned data                            |

**Example response**

```json
{
  "error": 0,
  "message": "Success",
  "data": "Nội dung cuộc hội thoại"
}
```
