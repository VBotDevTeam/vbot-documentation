---
outline: deep
---

# Member Hotlines

APIs for assigning and removing hotlines for members.

## Assign Hotline to Member

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/hotline/member/add</span>
</div>

**Header**

| Parameter     | Value                 |
| ------------- | --------------------- |
| Authorization | Bearer `access_token` |

**Body**

| Parameter      | Type   | Description                                |
| -------------- | ------ | ------------------------------------------ |
| vbot_id        | String | VBotID                                     |
| project_code   | String | Group code                                 |
| member_no      | String | Member code (alphanumeric only: a-zA-Z0-9) |
| hotline_number | String | Hotline number                             |
| allow_call     | Bool   | Allow calling                              |
| start_time     | String | Start time                                 |
| end_time       | String | End time                                   |

**Example request**

```json
{
  "vbot_id": "sample string 1",
  "project_code": "sample string 2",
  "member_no": "sample string 3",
  "hotline_number": "sample string 4",
  "allow_call": true,
  "start_time": "sample string 6",
  "end_time": "sample string 7"
}
```

**Response**

| Parameter | Type   | Description                              |
| --------- | ------ | ---------------------------------------- |
| error     | Int    | Error code (0: Success, non-zero: Error) |
| message   | String | Information                              |
| data      | Bool   | Returned data                            |

**Example response**

```json
{
  "error": 2,
  "message": "sample string 3",
  "data": true
}
```

---

## Remove Member Hotline

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/hotline/member/delete</span>
</div>

**Header**

| Parameter     | Value                 |
| ------------- | --------------------- |
| Authorization | Bearer `access_token` |

**Body**

| Parameter    | Type   | Description                                |
| ------------ | ------ | ------------------------------------------ |
| vbot_id      | String | VBotID                                     |
| project_code | String | Group code                                 |
| member_no    | String | Member code (alphanumeric only: a-zA-Z0-9) |

**Example request**

```json
{
  "vbot_id": "sample string 1",
  "project_code": "sample string 2",
  "member_no": "sample string 3"
}
```

**Response**

| Parameter | Type   | Description                              |
| --------- | ------ | ---------------------------------------- |
| error     | Int    | Error code (0: Success, non-zero: Error) |
| message   | String | Information                              |
| data      | Bool   | Returned data                            |

**Example response**

```json
{
  "error": 2,
  "message": "sample string 3",
  "data": true
}
```

---
