---
outline: deep
---

# SIP Account

APIs for managing member SIP device accounts.

## Create SIP Account

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/memeber/sip/create</span>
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
| member_username   | String | Username                                   |
| member_password   | String | Password                                   |
| member_phone      | String | Member phone number                        |
| member_email      | String | Member email                               |
| member_no         | String | Member code (alphanumeric only: a-zA-Z0-9) |
| type_account      | String |                                            |
| member_ext_number | Int    | Extension number                           |

**Example request**

```json
{
  "vbot_id": "sample string 1",
  "project_code": "sample string 2",
  "member_name": "sample string 3",
  "member_username": "sample string 4",
  "member_password": "sample string 5",
  "member_phone": "sample string 6",
  "member_email": "sample string 7",
  "member_no": "sample string 8",
  "type_account": "sample string 9",
  "member_ext_number": 10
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

## Update SIP Account

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/memeber/sip/update</span>
</div>

**Header**

| Parameter     | Value                 |
| ------------- | --------------------- |
| Authorization | Bearer `access_token` |

**Body**

| Parameter    | Type   | Description                                |
| ------------ | ------ | ------------------------------------------ |
| member_name  | String | Member name                                |
| member_phone | String | Member phone number                        |
| member_email | String | Member email                               |
| member_no    | String | Member code (alphanumeric only: a-zA-Z0-9) |

**Example request**

```json
{
  "member_name": "sample string 3",
  "member_phone": "sample string 4",
  "member_email": "sample string 5",
  "member_no": "sample string 6"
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

## Update SIP Account Password

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/memeber/sip/updatePassword</span>
</div>

**Header**

| Parameter     | Value                 |
| ------------- | --------------------- |
| Authorization | Bearer `access_token` |

**Body**

| Parameter           | Type   | Description                                |
| ------------------- | ------ | ------------------------------------------ |
| vbot_id             | String | VBotID                                     |
| project_code        | String | Group code                                 |
| member_no           | String | Member code (alphanumeric only: a-zA-Z0-9) |
| member_password_old | String | Old password                               |
| member_password_new | String | New password                               |

**Example request**

```json
{
  "vbot_id": "sample string 1",
  "project_code": "sample string 2",
  "member_no": "sample string 3",
  "member_password_old": "sample string 4",
  "member_password_new": "sample string 5"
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

## Get SIP Login Info

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/memeber/sip/info</span>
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

**Example response**

```json
{
  "error": 2,
  "message": "sample string 3",
  "data": {
    "username": "sample string 1",
    "domain": "sample string 2",
    "port": "sample string 3"
  }
}
```

---
