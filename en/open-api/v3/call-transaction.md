---
outline: deep
---

# Call History

APIs for managing and looking up call history data.

## Get Call History List {#get-call-history-list}

Get the list of all calls (by group) in the project. Supports pagination and multiple filter conditions.

If a numeric filter parameter is passed as `-1`, it is treated as **ignoring that filter condition**.

<div class="api-container">
  <span class="api-method method-get">GET</span>
  <span>[URL]/m-cdr/api/call/get-all?key_search={key_search}&group_member_no={group_member_no}&member_no={member_no}&hotline={hotline}&disposition={disposition}&customer_code={customer_code}&from={from}&to={to}&type_call={type_call}&min_postage={min_postage}&max_postage={max_postage}&has_hotline={has_hotline}&page={page}&size={size}</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Parameters**

| Parameter       | Type   | Required | Description                                                                                      |
| --------------- | ------ | -------- | ------------------------------------------------------------------------------------------------ |
| key_search      | String |          | Search keyword (phone number)                                                                    |
| group_member_no | String |          | Staff group code (e.g., `mem_12345`)                                                             |
| member_no       | String |          | Member code (e.g., `1001`)                                                                       |
| hotline         | String |          | Hotline number used (e.g., `19001001`)                                                           |
| disposition     | String |          | Call status (see [Status Lookup Table](#status-lookup-table))                                    |
| customer_code   | String |          | Customer code (e.g., `cus_556677`)                                                               |
| from            | Long   |          | Start time (Unix timestamp - epoch milliseconds)                                                 |
| to              | Long   |          | End time (Unix timestamp - epoch milliseconds)                                                   |
| type_call       | Int    |          | Call type (see [Call Types (`type_call`)](#call-types-type-call)). Default: `-1` (all)           |
| min_postage     | Double |          | Minimum charge. Default: `-1` (ignore)                                                           |
| max_postage     | Double |          | Maximum charge. Default: `-1` (ignore)                                                           |
| page            | Int    |          | Current page (starts from `0`, default: `0`)                                                     |
| size            | Int    |          | Number of records per page (default: `20`)                                                       |
| has_hotline     | Int    |          | Hotline filter: `-1` or empty (has hotline), `0` (no hotline), `1` (all). Default: `-1`          |

**Response**

| Parameter | Type         | Description                              |
| --------- | ------------ | ---------------------------------------- |
| error     | Int          | Error code (0: Success, non-zero: Error) |
| message   | String       | Result message                           |
| data      | List[Object] | List of calls by group                   |

**Structure of each item in `data` (Call information):**

| Parameter                | Type    | Description                                                      |
| ------------------------ | ------- | ---------------------------------------------------------------- |
| trans_id                 | String  | Call transaction ID                                              |
| group_id                 | String  | Call group ID                                                    |
| create_at                | Long    | Call creation time (Unix timestamp - ms)                         |
| call_at                  | Long    | Conversation start time (Unix timestamp - ms)                    |
| caller_info              | Object  | Caller information (see [CallPartyInfo](#call-party-info))       |
| callee_info              | Object  | Callee information (see [CallPartyInfo](#call-party-info))       |
| hotline                  | String  | Hotline number used                                              |
| type_call                | Int     | Call type (see [Call Types (`type_call`)](#call-types-type-call))|
| end_call                 | String  | Channel/party that ended the call (`CALLER`, `CALLEE`, ...)      |
| postage                  | Double  | Call charge                                                      |
| time_call                | Int     | Talk duration (seconds)                                          |
| duration                 | Int     | Total call duration including ringing (seconds)                  |
| disposition              | String  | Call status (see [Status Lookup Table](#status-lookup-table))    |
| is_record                | Boolean | `true` if a recording file exists, `false` otherwise             |
| customer_code            | String  | Customer code in the system                                      |
| payment_channel          | String  | Payment channel (e.g., `MONEY`)                                  |
| group_member_no          | String  | Assigned staff group code                                        |
| external_call_id         | String  | Call ID from an external system                                  |
| auto_dial_service_charge | Double  | Autocall service fee                                             |

<div id="call-party-info" style="scroll-margin-top: 80px;"></div>

**Structure of `CallPartyInfo` (`caller_info` / `callee_info`):**

| Parameter  | Type   | Description                                              |
| ---------- | ------ | -------------------------------------------------------- |
| member_no  | String | Extension/member code (caller_member_no / callee_member_no) |
| number     | String | Phone number                                             |
| name       | String | Caller / callee name                                     |
| channel    | String | Connection channel (e.g., `SIP/1000`, `PSTN`)            |
| type       | String | Party type (`USER`, `Phone`, `SIP`, ...)                 |
| telco_code | String | Telecom carrier code (`VTL`, `VNP`, `VMS`, ...)          |

**Example response**

```json
{
  "error": 0,
  "message": "SUCCESS",
  "data": [
    {
      "create_at": 1712034000000,
      "call_at": 1712034002000,
      "group_id": "GRP_98765",
      "caller_info": {
        "member_no": "MEM_001",
        "number": "0987654321",
        "name": "Nguyen Van A",
        "channel": "SIP/1000",
        "type": "USER",
        "telco_code": ""
      },
      "callee_info": {
        "member_no": "MEM_002",
        "number": "0123456789",
        "name": "Khách Hàng",
        "channel": "PSTN",
        "type": "Phone",
        "telco_code": "VTL"
      },
      "hotline": "19001000",
      "type_call": 1,
      "end_call": "CALLER",
      "postage": 1500.0,
      "time_call": 120,
      "duration": 135,
      "disposition": "ANSWERED",
      "trans_id": "CALL_ABC123",
      "is_record": true,
      "customer_code": "cus_556677",
      "payment_channel": "MONEY",
      "group_member_no": "mem_12345",
      "external_call_id": "ext_9999",
      "auto_dial_service_charge": 0.0
    }
  ]
}
```

**Error Codes**

| error | Description                                |
| ----- | ------------------------------------------ |
| `0`   | Success                                    |
| `409` | Invalid API Key or insufficient permission |
| `500` | System error                               |

---

## Get Call Count {#get-call-count}

Get the total number of calls matching the filter criteria.

If a numeric filter parameter is passed as `-1`, it is treated as **ignoring that filter condition**.

<div class="api-container">
  <span class="api-method method-get">GET</span>
  <span>[URL]/m-cdr/api/call/count-all?key_search={key_search}&group_member_no={group_member_no}&member_no={member_no}&hotline={hotline}&disposition={disposition}&customer_code={customer_code}&from={from}&to={to}&type_call={type_call}&min_postage={min_postage}&max_postage={max_postage}&has_hotline={has_hotline}&page={page}&size={size}</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Parameters**

| Parameter       | Type   | Required | Description                                                                                      |
| --------------- | ------ | -------- | ------------------------------------------------------------------------------------------------ |
| key_search      | String |          | Search keyword (phone number)                                                                    |
| group_member_no | String |          | Staff group code (e.g., `mem_12345`)                                                             |
| member_no       | String |          | Member code (e.g., `1001`)                                                                       |
| hotline         | String |          | Hotline number used (e.g., `19001001`)                                                           |
| disposition     | String |          | Call status (see [Status Lookup Table](#status-lookup-table))                                    |
| customer_code   | String |          | Customer code (e.g., `cus_556677`)                                                               |
| from            | Long   |          | Start time (Unix timestamp - epoch milliseconds)                                                 |
| to              | Long   |          | End time (Unix timestamp - epoch milliseconds)                                                   |
| type_call       | Int    |          | Call type (see [Call Types (`type_call`)](#call-types-type-call)). Default: `-1` (all)           |
| min_postage     | Double |          | Minimum charge. Default: `-1` (ignore)                                                           |
| max_postage     | Double |          | Maximum charge. Default: `-1` (ignore)                                                           |
| page            | Int    |          | Current page (starts from `0`, default: `0`)                                                     |
| size            | Int    |          | Number of records per page (default: `20`)                                                       |
| has_hotline     | Int    |          | Hotline filter: `-1` or empty (has hotline), `0` (no hotline), `1` (all). Default: `-1`          |

**Response**

| Parameter | Type   | Description                                   |
| --------- | ------ | --------------------------------------------- |
| error     | Int    | Error code (0: Success, non-zero: Error)      |
| message   | String | Result information                            |
| data      | Int    | Total number of calls matching the conditions |

**Example response**

```json
{
  "error": 0,
  "message": "SUCCESS",
  "data": 1450
}
```

**Error Codes**

| error | Description                                |
| ----- | ------------------------------------------ |
| `0`   | Success                                    |
| `409` | Invalid API Key or insufficient permission |
| `500` | System error                               |

---

## Get Call Details {#get-call-details}

Get the detailed list of call legs for a call by `group_id`.

<div class="api-container">
  <span class="api-method method-get">GET</span>
  <span>[URL]/m-cdr/api/call/get-detail?group_id={group_id}</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Parameters**

| Parameter | Type   | Required | Description                                        |
| --------- | ------ | -------- | -------------------------------------------------- |
| group_id  | String | Yes      | Call group ID (obtained from the `group_id` field) |

**Response**

| Parameter | Type         | Description                              |
| --------- | ------------ | ---------------------------------------- |
| error     | Int          | Error code (0: Success, non-zero: Error) |
| message   | String       | Result information                       |
| data      | List[Object] | List of detailed call legs               |

**Structure of each item in `data` (Call leg details):**

| Parameter                | Type    | Description                                                   |
| ------------------------ | ------- | ------------------------------------------------------------- |
| trans_id                 | String  | Transaction ID of the call leg                                |
| group_id                 | String  | Call group ID                                                 |
| create_at                | Long    | Creation time (Unix timestamp - ms)                           |
| call_at                  | Long    | Conversation start time (Unix timestamp - ms)                 |
| time_call                | Int     | Talk duration of the leg (seconds)                            |
| duration                 | Int     | Total duration of the leg (seconds)                           |
| caller_info              | Object  | Caller information (see [CallPartyInfo](#call-party-info))    |
| callee_info              | Object  | Callee information (see [CallPartyInfo](#call-party-info))    |
| disposition              | String  | Leg status (see [Status Lookup Table](#status-lookup-table))  |
| hangup_cause             | String  | Hangup cause (see [Status Lookup Table](#status-lookup-table))|
| sip_code                 | String  | SIP response code (see [Status Lookup Table](#status-lookup-table)) |
| end_call                 | String  | Party that ended the call leg (`CALLER`, `CALLEE`)            |
| hotline                  | String  | Hotline number                                                |
| is_record                | Boolean | `true` if this leg has a recording file                       |
| postage                  | Double  | Charge incurred on this leg                                   |
| conference_id            | String  | Conference room ID (if any)                                   |
| payment_channel          | String  | Payment channel                                               |
| auto_dial_service_charge | Double  | Autocall service fee                                          |
| customer_code            | String  | Customer code                                                 |
| type_call                | Int     | Call type (see [Call Types (`type_call`)](#call-types-type-call)) |
| external_call_id         | String  | Call ID from an external system                               |
| group_member_no          | String  | Staff group code                                              |

**Example response**

```json
{
  "error": 0,
  "message": "SUCCESS",
  "data": [
    {
      "create_at": 1712034000000,
      "call_at": 1712034002000,
      "time_call": 120,
      "duration": 135,
      "trans_id": "CALL_ABC123",
      "group_id": "GRP_98765",
      "caller_info": {
        "member_no": "MEM_001",
        "number": "0987654321",
        "name": "Nguyen Van A",
        "channel": "SIP/1000",
        "type": "USER",
        "telco_code": ""
      },
      "callee_info": {
        "member_no": "MEM_002",
        "number": "0123456789",
        "name": "Khách Hàng",
        "channel": "PSTN",
        "type": "Phone",
        "telco_code": "VTL"
      },
      "disposition": "ANSWERED",
      "hangup_cause": "NORMAL_CLEARING",
      "sip_code": "200",
      "end_call": "CALLER",
      "hotline": "19001000",
      "is_record": true,
      "postage": 1500.0,
      "conference_id": "",
      "payment_channel": "MONEY",
      "auto_dial_service_charge": 0.0,
      "customer_code": "cus_556677",
      "type_call": 1,
      "external_call_id": "ext_9999",
      "group_member_no": "mem_12345"
    }
  ]
}
```

**Error Codes**

| error | Description                                |
| ----- | ------------------------------------------ |
| `0`   | Success                                    |
| `409` | Invalid API Key or insufficient permission |
| `500` | System error                               |

---

## Get Call Recording {#get-call-recording}

Get the recording file of a call where `is_record: true`.

<div class="api-container">
  <span class="api-method method-get">GET</span>
  <span>[URL]/api/crm/historycall/record/{trans_id}</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Parameters**

| Parameter | Type   | Required | Description                                              |
| --------- | ------ | -------- | -------------------------------------------------------- |
| trans_id  | String | Yes      | Call transaction ID (obtained from the `trans_id` field) |

**Response**

Call recording file.

**Error Codes**

| error | Description                                |
| ----- | ------------------------------------------ |
| `0`   | Success                                    |
| `404` | Recording file not found                   |
| `409` | Invalid API Key or insufficient permission |
| `500` | System error                               |

---

## Get Call Quality {#get-call-quality}

Get call quality metrics (MOS score, PDD, RTP audio quality) by call transaction ID (`trans_id`).

<div class="api-container">
  <span class="api-method method-get">GET</span>
  <span>[URL]/m-cdr/api/agi/get-by-trans-id?trans_id={trans_id}</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Parameters**

| Parameter | Type   | Required | Description         |
| --------- | ------ | -------- | ------------------- |
| trans_id  | String | Yes      | Call transaction ID |

**Response**

| Parameter | Type   | Description                              |
| --------- | ------ | ---------------------------------------- |
| error     | Int    | Error code (0: Success, non-zero: Error) |
| message   | String | Result message                           |
| data      | Object | Detailed call quality metrics            |

**Structure of the object in `data` (Call quality information):**

| Parameter                | Type   | Description                                    |
| ------------------------ | ------ | ---------------------------------------------- |
| id                       | Long   | Record identifier ID                           |
| trans_id                 | String | Call transaction ID                            |
| caller_number            | String | Caller phone number                            |
| callee_number            | String | Callee phone number                            |
| pdd_caller               | Double | Caller post-dial delay (seconds)               |
| pdd_callee               | Double | Callee post-dial delay (seconds)               |
| rtp_audio_in_mos_caller  | Double | Caller voice quality MOS score                 |
| rtp_audio_in_mos_callee  | Double | Callee voice quality MOS score                 |
| rtp_audio_quality_caller | Double | Caller RTP audio quality percentage (%)        |
| rtp_audio_quality_callee | Double | Callee RTP audio quality percentage (%)        |
| create_at                | Long   | Creation time (Unix timestamp - ms)            |

**Example response**

```json
{
  "message": "string",
  "data": {
    "id": 1,
    "trans_id": "CALL_ABC123",
    "caller_number": "0987654321",
    "callee_number": "0123456789",
    "pdd_caller": 1.5,
    "pdd_callee": 1.2,
    "rtp_audio_in_mos_caller": 4.5,
    "rtp_audio_in_mos_callee": 4.2,
    "rtp_audio_quality_caller": 99.5,
    "rtp_audio_quality_callee": 98,
    "create_at": 1672531200000
  },
  "error": 0
}
```

**Error Codes**

| error | Description                                |
| ----- | ------------------------------------------ |
| `0`   | Success                                    |
| `409` | Invalid API Key or insufficient permission |
| `500` | System error                               |

---

## Call Types, Statuses, and Hangup Causes {#call-types-statuses-and-hangup-causes}

### Call Types (`type_call`) {#call-types-type-call}

| Value | Type Name | Description                                                     |
| ----- | --------- | --------------------------------------------------------------- |
| `1`   | Inbound   | Incoming call to the switchboard                                |
| `2`   | Outbound  | Outgoing call from the switchboard                              |
| `3`   | MissCall  | Missed call                                                     |
| `-1`  | All       | Used when passed as a filter parameter to return all call types |

### Status Lookup Table {#status-lookup-table}

<span id="combined-status-lookup-table"></span><span id="call-status-disposition"></span><span id="call-hangup-cause"></span>

Below is the correlation between `sip_code`, `disposition`, `hangup_cause`, and their detailed meanings in the system:

| sip_code | disposition                 | hangup_cause                | Meaning                                        |
| -------- | --------------------------- | --------------------------- | ---------------------------------------------- |
| `200`    | `ANSWER`                    | `NORMAL_CLEARING`           | Answered                                       |
| `400`    | `BAD_REQUEST`               | `NORMAL_TEMPORARY_FAILURE`  | Invalid information                            |
| `401`    | `UNAUTHORIZED`              | `UNAUTHORIZED`              | Unauthorized                                   |
| `402`    | `OUT_OF_MONEY`              | `OUT_OF_MONEY`              | Insufficient account balance to place the call |
| `403`    | `DO_NOT_CALL`               | `DO_NOT_CALL`               | Recipient blocked promotional calls            |
| `404`    | `NOT_FOUND`                 | `UNALLOCATED_NUMBER`        | Number does not exist                          |
| `405`    | `CALL_INTERVAL_NOT_ALLOWED` | `CALL_INTERVAL_NOT_ALLOWED` | Calling time window not allowed                |
| `406`    | `MEMBER_NOT_ACTIVATED`      | `MEMBER_NOT_ACTIVATED`      | Member is not activated                        |
| `407`    | `MEMBER_NOT_IN_PROJECT`     | `MEMBER_NOT_IN_PROJECT`     | Member does not belong to the project          |
| `408`    | `TIME_OUT`                  | `RECOVERY_ON_TIMER_EXPIRE`  | Request timed out                              |
| `409`    | `DO_NOT_DISTURB`            | `DO_NOT_DISTURB`            | Do not disturb                                 |
| `410`    | `GONE`                      | `NUMBER_CHANGED`            | Number no longer exists                        |
| `411`    | `ABSENT`                    | `ABSENT`                    | Absent                                         |
| `412`    | `PACKAGE_EXPIRED`           | `PACKAGE_EXPIRED`           | Plan has expired                               |
| `413`    | `HOTLINE_NOT_SUPPORT_TELCO` | `HOTLINE_NOT_SUPPORT_TELCO` | Hotline does not support this carrier          |
| `414`    | `TELCO_NOT_FOUND`           | `TELCO_NOT_FOUND`           | Carrier not found for this phone number        |
| `415`    | `INVALID_PARAMETER`         | `INVALID_PARAMETER`         | Invalid parameter                              |
| `416`    | `PROJECT_EXPIRED`           | `PROJECT_EXPIRED`           | Project has expired                            |
| `480`    | `NOANSWER`                  | `NO_USER_RESPONSE`          | Recipient temporarily unreachable              |
| `486`    | `BUSY`                      | `USER_BUSY`                 | Recipient is currently busy                    |
| `487`    | `CANCEL`                    | `ORIGINATOR_CANCEL`         | Caller canceled                                |
| `500`    | `SERVER_ERROR`              | `NORMAL_TEMPORARY_FAILURE`  | Connection error                               |
| `502`    | `BAD_GATEWAY`               | `DESTINATION_OUT_OF_ORDER`  | Transmission error                             |
| `603`    | `DECLINE`                   | `CALL_REJECTED`             | Recipient declined the call                    |

---

## Legacy APIs (Deprecated) {#legacy-apis-deprecated}

::: warning Recommendation
The APIs below belong to the legacy version (Deprecated). The system **still supports them and keeps them operating normally**. However, VBot **recommends** that customers prioritize migrating to the newer APIs above (`/m-cdr/api/call/get-all`, `/m-cdr/api/call/count-all`) for optimal performance and future feature updates.
:::

### Get Call History List (Deprecated) {#get-call-history-list-deprecated}

API to retrieve the call history list (legacy version).

<div class="api-container">
  <span class="api-method method-get">GET</span>
  <span>[URL]/api/crm/historycall/getAll?phone={phone}&page={page}&size={size}</span>
</div>

Or filter by date range:

<div class="api-container">
  <span class="api-method method-get">GET</span>
  <span>[URL]/api/crm/historycall/getAll?from={from}&to={to}&phone={phone}&page={page}&size={size}</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Parameters**

| Parameter | Type   | Description              |
| --------- | ------ | ------------------------ |
| phone     | String | Phone number             |
| from      | Int    | From date (timestamp)    |
| to        | Int    | To date (timestamp)      |
| page      | Int    | Page number              |
| size      | Int    | Number of items per page |

**Response**

| Parameter | Type   | Description                              |
| --------- | ------ | ---------------------------------------- |
| error     | Int    | Error code (0: Success, non-zero: Error) |
| message   | String | Information                              |
| data      | Object | Call history list                        |

**Example response**

```json
{
  "error": 0,
  "message": "success",
  "data": [
    {
      "hotline_number": "19001001",
      "date_create": "02/27/2026 14:33:47",
      "caller": [
        {
          "phone": "0987654321",
          "date_create": "02/27/2026 14:33:47",
          "disposition": "answer",
          "time_call": "120",
          "postage": 1500.0,
          "duration_call": 135,
          "source": "App_SDK",
          "member_no": "MEM_001"
        }
      ],
      "callee": [
        {
          "phone": "0123456789",
          "date_create": "02/27/2026 14:33:47",
          "disposition": "answer",
          "time_call": "120",
          "postage": 1500.0,
          "duration_call": 135,
          "source": "Phone",
          "member_no": "MEM_002"
        }
      ],
      "time_call": "120",
      "duration_call": "135",
      "type_call": "OUTCALL",
      "group_id": "GRP_98765",
      "disposition": "answer",
      "record_file": ["https://recordings.vbot.vn/sample.mp3"],
      "external_call_id": "sample_ext_id"
    }
  ]
}
```

---

### Get Call Count (Deprecated) {#get-call-count-deprecated}

API to count the total number of calls (legacy version).

<div class="api-container">
  <span class="api-method method-get">GET</span>
  <span>[URL]/api/crm/historycall/countAll?phone={phone}</span>
</div>

Or filter by date range:

<div class="api-container">
  <span class="api-method method-get">GET</span>
  <span>[URL]/api/crm/historycall/countAll?from={from}&to={to}&phone={phone}</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Parameters**

| Parameter | Type   | Description           |
| --------- | ------ | --------------------- |
| phone     | String | Phone number          |
| from      | Int    | From date (timestamp) |
| to        | Int    | To date (timestamp)   |

**Response**

| Parameter | Type   | Description                            |
| --------- | ------ | -------------------------------------- |
| error     | Int    | Error code (0: Success, non-zero: Error) |
| message   | String | Information                            |
| data      | Int    | Returned data (number of calls)        |

**Example response**

```json
{
  "error": 0,
  "message": "success",
  "data": 128
}
```
