---
outline: deep
---

# Call Templates

APIs for managing and retrieving automated call script templates and their branch structures (IVR/DTMF/CallBot).

## Get Call Template List {#get-call-template-list}

Retrieve a paginated list of call templates with support for multiple filters (keyword, AI bot, status, etc.).

<div class="api-container">
  <span class="api-method method-get">GET</span>
  <span>[URL]/m-auto-call/api/template-script/get-all?key_search={key_search}&bot_id={bot_id}&project_code={project_code}&is_bot={is_bot}&status={status}&page={page}&size={size}</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Parameters**

| Parameter    | Type   | Required | Description                                                                          |
| ------------ | ------ | -------- | ------------------------------------------------------------------------------------ |
| key_search   | String |          | Search keyword by template name                                                      |
| bot_id       | String |          | Filter by AI bot ID                                                                  |
| project_code | String |          | Project code. Automatically resolved from X-API-Key if omitted                       |
| is_bot       | Int    |          | Filter templates with bot: `-1` = all (default), `1` = with bot, `0` = without bot   |
| status       | Int    |          | Filter by template status                                                            |
| page         | Int    |          | Page number (default: 1)                                                             |
| size         | Int    |          | Items per page (default: 10)                                                         |

**Response**

| Parameter | Type         | Description                                            |
| --------- | ------------ | ------------------------------------------------------ |
| status    | Int          | HTTP status code (`200`, `500`)                        |
| msg       | String       | Response message (`Success`, `error`)                  |
| errorCode | Int          | Business error code (`0`: Success, `500`: System error) |
| data      | List[Object] | List of call templates                                 |

**Item structure in `data` (Template information):**

| Parameter       | Type    | Description                                                     |
| --------------- | ------- | --------------------------------------------------------------- |
| id              | Long    | Template ID                                                     |
| name            | String  | Template name                                                   |
| scriptType      | String  | Script type (`CONFIRM`, `BOT`, `IVR`, ...)                      |
| description     | String  | Template description                                            |
| content         | String  | Template content (contains replacement variables `{var_name}`)  |
| audioService    | String  | Audio service                                                   |
| voiceFile       | String  | Audio/recording file path                                       |
| ttxLanguage     | String  | Text-To-Speech language (e.g., `vi-VN`)                         |
| ttxName         | String  | Text-To-Speech voice name                                       |
| isTtx           | Boolean | Whether Text-To-Speech is enabled                               |
| replay          | Int     | Number of times to replay the script content                    |
| botId           | String  | AI bot ID (used when the template has a bot)                    |
| botName         | String  | AI bot name                                                     |
| hangUpBot       | String  | Bot ID for hangup handling                                      |
| hangUpBotName   | String  | Bot name for hangup handling                                    |
| code            | String  | Template code (used as `template_code` when creating calls)     |
| createAt        | Long    | Template creation time (Unix timestamp - ms)                    |
| status          | Int     | Template status (1 = active, 0 = inactive)                      |
| isCustomField   | Boolean | Whether custom fields are used                                  |
| campaignRunning | Int     | Number of active campaigns currently using this template        |

**Example response**

```json
{
  "status": 200,
  "msg": "Success",
  "errorCode": 0,
  "data": [
    {
      "id": 1,
      "name": "Kịch bản nhắc nợ",
      "scriptType": "CONFIRM",
      "description": "Kịch bản tự động nhắc nợ",
      "code": "SCRIPT_001",
      "botId": "BOT_001",
      "botName": "Bot nhắc nợ",
      "createAt": 1695254400000,
      "status": 1,
      "isCustomField": true,
      "campaignRunning": 2,
      "isTtx": true,
      "replay": 2
    }
  ]
}
```

**Error Codes**

| errorCode | status | Description  |
| --------- | ------ | ------------ |
| `0`       | `200`  | Success      |
| `500`     | `500`  | System error |

---

## Get Call Template Count {#get-call-template-count}

Retrieve the total number of call templates matching the filter criteria.

<div class="api-container">
  <span class="api-method method-get">GET</span>
  <span>[URL]/m-auto-call/api/template-script/count?key_search={key_search}&bot_id={bot_id}&project_code={project_code}&is_bot={is_bot}&status={status}</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Parameters**

| Parameter      | Type   | Required | Description                                                                          |
| -------------- | ------ | -------- | ------------------------------------------------------------------------------------ |
| `key_search`   | String |          | Search keyword by template name                                                      |
| `bot_id`       | String |          | Filter by AI bot ID                                                                  |
| `project_code` | String |          | Project code. Automatically resolved from X-API-Key if omitted                       |
| `is_bot`       | Int    |          | Filter templates with bot: `-1` = all (default), `1` = with bot, `0` = without bot   |
| `status`       | Int    |          | Filter by status                                                                     |

**Response**

| Parameter | Type   | Description                                |
| --------- | ------ | ------------------------------------------ |
| status    | Int    | HTTP Status code (`200` - Success)         |
| msg       | String | Response message (`Success`)               |
| errorCode | Int    | Business error code (`0` - Success)        |
| data      | Int    | Total number of matching call templates    |

**Example response**

```json
{
  "status": 200,
  "msg": "Success",
  "errorCode": 0,
  "data": 15
}
```

**Error Codes**

| errorCode | status | Description  |
| --------- | ------ | ------------ |
| `0`       | `200`  | Success      |
| `500`     | `500`  | System error |

---

## Get Template Branch List {#get-template-branch-list}

Retrieve the list of script template branches in a **tree structure**, supporting multi-level nested branching for IVR and keypad inputs.

<div class="api-container">
  <span class="api-method method-get">GET</span>
  <span>[URL]/m-auto-call/api/template-script-sub/get-all?template_script_code={template_script_code}&project_code={project_code}</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Parameters**

| Parameter            | Type   | Required | Description                                                    |
| -------------------- | ------ | -------- | -------------------------------------------------------------- |
| template_script_code | String | Yes      | Call script template code                                      |
| project_code         | String |          | Project code. Automatically resolved from X-API-Key if omitted |

**Response**

| Parameter | Type         | Description                                            |
| --------- | ------------ | ------------------------------------------------------ |
| status    | Int          | HTTP status code (`200`, `500`)                        |
| msg       | String       | Response message (`Success`, `error`)                  |
| errorCode | Int          | Business error code (`0`: Success, `500`: System error) |
| data      | List[Object] | List of script branches in tree structure              |

**Item structure in `data` (Template branch):**

| Parameter             | Type    | Description                                                     |
| --------------------- | ------- | --------------------------------------------------------------- |
| id                    | Long    | Template branch ID                                              |
| name                  | String  | Branch name                                                     |
| description           | String  | Branch description                                              |
| content               | String  | Branch content                                                  |
| audioService          | String  | Audio service                                                   |
| ttxLanguage           | String  | Text-To-Speech language                                         |
| ttxName               | String  | Text-To-Speech voice name                                       |
| voiceFile             | String  | Audio file                                                      |
| isTtx                 | Boolean | Whether Text-To-Speech is enabled                               |
| code                  | String  | Branch code                                                     |
| NumberKey             | Int     | Keypad digit mapped to this branch                              |
| templateScriptSubId   | Long    | Parent branch ID                                                |
| templateScriptSubCode | String  | Parent branch code                                              |
| templateScriptId      | Long    | Root template ID                                                |
| templateScriptCode    | String  | Root template code                                              |
| createAt              | Long    | Creation time (Unix timestamp - ms)                             |
| subItems              | Array   | List of child branches (multi-level nested). Empty `[]` if none |

**Example response**

```json
{
  "status": 200,
  "msg": "Success",
  "errorCode": 0,
  "data": [
    {
      "id": 1,
      "name": "Nhánh xác nhận",
      "code": "SUB_001",
      "NumberKey": 1,
      "templateScriptCode": "SCRIPT_001",
      "content": "Nhấn phím 1 để xác nhận",
      "isTtx": true,
      "createAt": 1695254400000,
      "subItems": []
    },
    {
      "id": 2,
      "name": "Nhánh từ chối",
      "code": "SUB_002",
      "NumberKey": 2,
      "templateScriptCode": "SCRIPT_001",
      "content": "Nhấn phím 2 để từ chối",
      "isTtx": true,
      "createAt": 1695254400000,
      "subItems": [
        {
          "id": 3,
          "name": "Nhánh lý do",
          "code": "SUB_003",
          "NumberKey": 1,
          "templateScriptCode": "SCRIPT_001",
          "content": "Vui lòng cho biết lý do",
          "subItems": []
        }
      ]
    }
  ]
}
```

**Error Codes**

| errorCode | status | Description  |
| --------- | ------ | ------------ |
| `0`       | `200`  | Success      |
| `500`     | `500`  | System error |

---

## Legacy APIs (Deprecated)

::: warning Recommendation
The APIs below belong to the legacy version (Deprecated). The system **still supports and maintains them in normal operation**. However, VBot **recommends** migrating to the newer APIs above (`/m-auto-call/api/template-script/get-all`, `/m-auto-call/api/template-script/count`, `/m-auto-call/api/template-script-sub/get-all`) for optimal performance and access to future feature updates.
:::

### Get Call Template List (Deprecated) {#get-call-template-list-deprecated}

Retrieve the list of active templates in a group (legacy version).

<div class="api-container">
  <span class="api-method method-get">GET</span>
  <span>[URL]/api/campaignCall/templateScript/getAll?key_search={key_search}&status={status}&page={page}&size={size}</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Parameters**

| Parameter  | Type   | Required | Description                  |
| ---------- | ------ | -------- | ---------------------------- |
| key_search | String |          | Search keyword               |
| status     | Int    | Yes      | Status (1 = active)          |
| page       | Int    |          | Page number (default: 1)     |
| size       | Int    |          | Items per page (default: 20) |

**Response**

| Parameter | Type         | Description                              |
| --------- | ------------ | ---------------------------------------- |
| error     | Int          | Error code (0: Success, non-zero: Error) |
| message   | String       | Information                              |
| data      | List[Object] | List of call templates                   |

**Item structure in `data` (Template information):**

| Parameter       | Type    | Description                                                                                                                                                                                                    |
| --------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`            | Long    | Template ID                                                                                                                                                                                                    |
| `name`          | String  | Template name                                                                                                                                                                                                  |
| `script_type`   | String  | Script type:<br>- `CONFIRM`: Script awaiting user confirmation after playback (e.g., press 1 to decline, press 2 to accept)<br>- `BOT`: Script using CallBot (interactive AI)<br>- `IVR`: Voice script with keypad branching |
| `description`   | String  | Template description                                                                                                                                                                                           |
| `content`       | String  | Script content (may contain custom variables in `{var_name}` format)                                                                                                                                           |
| `audio_service` | String  | Audio type/service used (e.g., if `script_type` is `CONFIRM`, `audio_service` is `CONFIRM`, or the audio type uploaded to the system)                                                                          |
| `voice_file`    | String  | Path to uploaded audio/recording file (if using a pre-recorded audio file)                                                                                                                                     |
| `ttx_language`  | String  | Text-To-Speech language, e.g., `vi-VN`                                                                                                                                                                         |
| `ttx_name`      | String  | Text-To-Speech voice name                                                                                                                                                                                      |
| `is_ttx`        | Boolean | Whether Text-To-Speech is enabled (`true`: enter text to convert to speech; `false`: use pre-recorded audio file)                                                                                              |
| `replay`        | Int     | Number of times to replay the script content                                                                                                                                                                   |
| `bot_id`        | String  | CallBot ID (used when `script_type` is `BOT`)                                                                                                                                                                  |
| `code`          | String  | Template code (passed into `template_code` when calling the create call API)                                                                                                                                   |
| `create_at`     | Long    | Template creation time (Unix timestamp - ms)                                                                                                                                                                   |
| `status`        | Int     | Template status (`1`: active, `0`: inactive)                                                                                                                                                                   |

**Example response**

```json
{
  "error": 0,
  "message": "success",
  "data": [
    {
      "id": 171052,
      "name": "kịch bản blgd",
      "script_type": "CONFIRM",
      "description": "",
      "content": "{ten_khach_hang}{dia_chi}{Phone}{ticket_title}{diem_danh_gia_kh}",
      "audio_service": "",
      "voice_file": "",
      "ttx_language": "vi-VN",
      "ttx_name": null,
      "is_ttx": true,
      "replay": 2,
      "bot_id": "",
      "code": "TMP_26082816195416743",
      "create_at": 1787883594968,
      "status": 1
    }
  ]
}
```

---

### Get Call Template Count (Deprecated) {#get-call-template-count-deprecated}

Retrieve the total number of templates matching the filter criteria (used for pagination in the legacy version).

<div class="api-container">
  <span class="api-method method-get">GET</span>
  <span>[URL]/api/campaignCall/templateScript/countAll?key_search={key_search}&status={status}</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Parameters**

| Parameter  | Type   | Required | Description    |
| ---------- | ------ | -------- | -------------- |
| key_search | String |          | Search keyword |
| status     | Int    |          | Status         |

**Response**

| Parameter | Type   | Description                              |
| --------- | ------ | ---------------------------------------- |
| error     | Int    | Error code (0: Success, non-zero: Error) |
| message   | String | Information                              |
| data      | Int    | Total number of templates                |

**Example response**

```json
{
  "error": 0,
  "message": "Success",
  "data": 15
}
```
