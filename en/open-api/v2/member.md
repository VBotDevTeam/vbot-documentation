---
outline: deep
---

# Member Management

APIs for managing members in a business.

## Get Member List

<div class="api-container">
  <span class="api-method method-get">GET</span>
  <span>[URL]/api/member/getAll?vbot_id={vbot_id}&project_code={project_code}&page={page}&size={size}</span>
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
| page         | Int    | Page number    |
| size         | Int    | Items per page |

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
      "member_name": "sample string 1",
      "member_type": 2,
      "member_color": "sample string 3",
      "member_ext_number": 4,
      "member_no": "sample string 5",
      "member_status": 6,
      "member_money": 7.1,
      "expiration_date": "sample string 8"
    },
    {
      "member_name": "sample string 1",
      "member_type": 2,
      "member_color": "sample string 3",
      "member_ext_number": 4,
      "member_no": "sample string 5",
      "member_status": 6,
      "member_money": 7.1,
      "expiration_date": "sample string 8"
    }
  ]
}
```

---

## Count Members

<div class="api-container">
  <span class="api-method method-get">GET</span>
  <span>[URL]/api/member/countAll?vbot_id={vbot_id}&project_code={project_code}</span>
</div>

**Header**

| Parameter     | Value                 |
| ------------- | --------------------- |
| Authorization | Bearer `access_token` |

**Parameters**

| Parameter    | Type   | Description |
| ------------ | ------ | ----------- |
| vbot_id      | String | VBotID      |
| project_code | String | Group code  |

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

## Get Member by Code

<div class="api-container">
  <span class="api-method method-get">GET</span>
  <span>[URL]/api/member/getByMemberNo?vbot_id={vbot_id}&project_code={project_code}&member_no={member_no}</span>
</div>

**Header**

| Parameter     | Value                 |
| ------------- | --------------------- |
| Authorization | Bearer `access_token` |

**Parameters**

| Parameter    | Type   | Description                                      |
| ------------ | ------ | ------------------------------------------------ |
| vbot_id      | String | VBotID                                           |
| project_code | String | Group code                                       |
| member_no    | String | Member code (alphanumeric only: a-zA-Z0-9)       |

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
    "member_name": "sample string 1",
    "member_type": 2,
    "member_color": "sample string 3",
    "member_ext_number": 4,
    "member_no": "sample string 5",
    "member_status": 6,
    "member_money": 7.1,
    "expiration_date": "sample string 8"
  }
}
```

---

## Add Money to Member

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/member/addMoney</span>
</div>

**Header**

| Parameter     | Value                 |
| ------------- | --------------------- |
| Authorization | Bearer `access_token` |

**Body**

| Parameter    | Type           | Description                                      |
| ------------ | -------------- | ------------------------------------------------ |
| vbot_id      | String         | VBotID                                           |
| project_code | String         | Group code                                       |
| member_no    | String         | Member code (alphanumeric only: a-zA-Z0-9)       |
| money        | decimal number | Amount                                           |

**Example request**

```json
{
  "vbot_id": "sample string 1",
  "project_code": "sample string 2",
  "member_no": "sample string 3",
  "money": 4.1
}
```

**Response**

| Parameter | Type   | Description                                                                                                                          |
| --------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| error     | Int    | Error code:<br>- `0`: Success<br>- `404`: Manager or member not found<br>- `402`: Insufficient balance or failed to add money<br>- `-1`: Member is currently on a call |
| message   | String | Information                                                                                                                          |
| data      | String | Returned data                                                                                                                        |

**Example response**

```json
{
  "error": 2,
  "message": "sample string 3",
  "data": "sample string 4"
}
```

---

## Update Member Code

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/member/updateNo</span>
</div>

**Header**

| Parameter     | Value                 |
| ------------- | --------------------- |
| Authorization | Bearer `access_token` |

**Body**

| Parameter     | Type   | Description                                          |
| ------------- | ------ | ---------------------------------------------------- |
| vbot_id       | String | VBotID                                               |
| project_code  | String | Group code                                           |
| member_no     | String | Member code (alphanumeric only: a-zA-Z0-9)           |
| member_no_new | String | New member code (alphanumeric only: a-zA-Z0-9)       |

**Example request**

```json
{
  "vbot_id": "sample string 1",
  "project_code": "sample string 2",
  "member_no": "sample string 3",
  "member_no_new": "sample string 4"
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

## Update Member Extension

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/member/updateExtNumber</span>
</div>

**Header**

| Parameter     | Value                 |
| ------------- | --------------------- |
| Authorization | Bearer `access_token` |

**Body**

| Parameter         | Type   | Description                                      |
| ----------------- | ------ | ------------------------------------------------ |
| vbot_id           | String | VBotID                                           |
| project_code      | String | Group code                                       |
| member_no         | String | Member code (alphanumeric only: a-zA-Z0-9)       |
| member_ext_number | Int    | Extension number                                 |

**Example request**

```json
{
  "vbot_id": "sample string 1",
  "project_code": "sample string 2",
  "member_no": "sample string 3",
  "member_ext_number": 4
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

## Delete Member

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/member/delete</span>
</div>

**Header**

| Parameter     | Value                 |
| ------------- | --------------------- |
| Authorization | Bearer `access_token` |

**Body**

| Parameter    | Type   | Description                                      |
| ------------ | ------ | ------------------------------------------------ |
| vbot_id      | String | VBotID                                           |
| project_code | String | Group code                                       |
| member_no    | String | Member code (alphanumeric only: a-zA-Z0-9)       |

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
