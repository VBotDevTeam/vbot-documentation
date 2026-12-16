---
outline: deep
---

# SDK Account

APIs for managing member SDK accounts.

## Create SDK Account

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/member/sdk/create</span>
</div>

**Header**

| Parameter     | Value                 |
| ------------- | --------------------- |
| Authorization | Bearer `access_token` |

**Body**

| Parameter         | Type   | Description                                |
| ----------------- | ------ | ------------------------------------------ |
| vbot_id           | String | VBotID                                     |
| project_code      | String | Group code                                 |
| member_name       | String | Member name                                |
| member_phone      | String | Member phone number                        |
| member_email      | String | Member email                               |
| member_no         | String | Member code (alphanumeric only: a-zA-Z0-9) |
| member_ext_number | Int    | Extension number                           |

**Example request**

```json
{
  "vbot_id": "sample string 1",
  "project_code": "sample string 2",
  "member_name": "sample string 3",
  "member_phone": "sample string 4",
  "member_email": "sample string 5",
  "member_no": "sample string 6",
  "member_ext_number": 7
}
```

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

## Update SDK Account

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/member/sdk/update</span>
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
| member_name  | String | Member name                                |
| member_phone | String | Member phone number                        |
| member_email | String | Member email                               |

**Example request**

```json
{
  "vbot_id": "sample string 1",
  "project_code": "sample string 2",
  "member_no": "sample string 3",
  "member_name": "sample string 4",
  "member_phone": "sample string 5",
  "member_email": "sample string 6"
}
```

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
