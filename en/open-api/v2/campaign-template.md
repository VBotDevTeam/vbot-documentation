---
outline: deep
---

# Autocall Script Templates

APIs for managing autocall script templates.

## Get Script Template List

Get a list of active script templates in the group.

<div class="api-container">
  <span class="api-method method-get">GET</span>
  <span>[URL]/api/campaignCall/templateScript/getAll?vbot_id={vbot_id}&project_code={project_code}&key_search={key_search}&status={status}&page={page}&size={size}</span>
</div>

**Header**

| Parameter     | Value                 |
| ------------- | --------------------- |
| Authorization | Bearer `access_token` |

**Parameters**

| Parameter    | Type   | Required | Description                 |
| ------------ | ------ | -------- | --------------------------- |
| vbot_id      | String | Yes      | VBot ID                     |
| project_code | String | Yes      | Project code                |
| key_search   | String |          | Search keyword              |
| status       | Int    |          | Status (1 = active)         |
| page         | Int    |          | Page number (default: 1)    |
| size         | Int    |          | Items per page (default: 20)|

**Response**

| Parameter | Type         | Description                              |
| --------- | ------------ | ---------------------------------------- |
| error     | Int          | Error code (0: Success, non-zero: Error) |
| message   | String       | Information                              |
| data      | List[Object] | Script template list                     |

**Element structure in `data` (Script Template Info)**

| Parameter       | Type    | Description                                                                                                                                                                            |
| --------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`            | Long    | Script ID                                                                                                                                                                              |
| `name`          | String  | Script name                                                                                                                                                                            |
| `script_type`   | String  | Script type:<br>- `CONFIRM`: Script waiting for user confirmation after listening (e.g., press 1 to decline, press 2 to agree)<br>- `BOT`: Script using CallBot (interactive AI)<br>- `IVR`: Voice playback script with DTMF key branching |
| `description`   | String  | Script description                                                                                                                                                                     |
| `content`       | String  | Script content (may contain custom variables in `{variable_name}` format)                                                                                                              |
| `audio_service` | String  | Audio service/type used (e.g., if `script_type` is `CONFIRM`, then `audio_service` is `CONFIRM`, or the audio type uploaded to the system)                                              |
| `voice_file`    | String  | Uploaded audio/recording file path (if using a pre-recorded audio file)                                                                                                                |
| `ttx_language`  | String  | Text-To-Speech language, e.g. `vi-VN`                                                                                                                                                  |
| `ttx_name`      | String  | Text-To-Speech voice name                                                                                                                                                              |
| `is_ttx`        | Boolean | Whether Text-To-Speech is enabled (`true`: Enter text to convert to speech; `false`: Use an existing audio file)                                                                       |
| `replay`        | Int     | Number of times the script content is replayed                                                                                                                                         |
| `bot_id`        | String  | CallBot ID (used when `script_type` is `BOT`)                                                                                                                                          |
| `code`          | String  | Script code (passed into the `template_code` parameter when calling the create call API)                                                                                               |
| `create_at`     | Long    | Script creation time (Unix timestamp - ms)                                                                                                                                             |
| `status`        | Int     | Script status (`1`: Active, `0`: Inactive)                                                                                                                                             |

**Example response**

```json
{
  "error": 0,
  "message": "success",
  "data": [
    {
      "id": 171052,
      "name": "confirmation script",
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

## Count Script Templates

Get the total number of script templates matching the filter criteria (used for pagination).

<div class="api-container">
  <span class="api-method method-get">GET</span>
  <span>[URL]/api/campaignCall/templateScript/countAll?vbot_id={vbot_id}&project_code={project_code}&key_search={key_search}&status={status}</span>
</div>

**Header**

| Parameter     | Value                 |
| ------------- | --------------------- |
| Authorization | Bearer `access_token` |

**Parameters**

| Parameter    | Type   | Required | Description    |
| ------------ | ------ | -------- | -------------- |
| vbot_id      | String | Yes      | VBot ID        |
| project_code | String | Yes      | Project code   |
| key_search   | String |          | Search keyword |
| status       | Int    |          | Status         |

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

---
