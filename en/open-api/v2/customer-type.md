---
outline: deep
---

# Customer Type

APIs for managing customer types.

## Create Customer Type

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/crm/type/create</span>
</div>

**Header**

| Parameter     | Value                 |
| ------------- | --------------------- |
| Authorization | Bearer `access_token` |

**Body**

| Parameter    | Type   | Description |
| ------------ | ------ | ----------- |
| vbot_id      | String | VBotID      |
| project_code | String | Group code  |
| type_name    | String | Type name   |
| type_no      | String | Type code   |

**Example request**

```json
{
  "vbot_id": "sample string 1",
  "project_code": "sample string 2",
  "type_name": "sample string 3",
  "type_no": "sample string 4"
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

## Update Customer Type

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/crm/type/update</span>
</div>

**Header**

| Parameter     | Value                 |
| ------------- | --------------------- |
| Authorization | Bearer `access_token` |

**Body**

| Parameter    | Type   | Description |
| ------------ | ------ | ----------- |
| vbot_id      | String | VBotID      |
| project_code | String | Group code  |
| type_name    | String | Type name   |
| type_no      | String | Type code   |

**Example request**

```json
{
  "vbot_id": "sample string 1",
  "project_code": "sample string 2",
  "type_name": "sample string 3",
  "type_no": "sample string 4"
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

## Delete Customer Type

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/crm/type/delete</span>
</div>

**Header**

| Parameter     | Value                 |
| ------------- | --------------------- |
| Authorization | Bearer `access_token` |

**Body**

| Parameter    | Type   | Description |
| ------------ | ------ | ----------- |
| vbot_id      | String | VBotID      |
| project_code | String | Group code  |
| type_no      | String | Type code   |

**Example request**

```json
{
  "vbot_id": "sample string 1",
  "project_code": "sample string 2",
  "type_no": "sample string 3"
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

## Update Customer Type Code

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/crm/type/updateNo</span>
</div>

**Header**

| Parameter     | Value                 |
| ------------- | --------------------- |
| Authorization | Bearer `access_token` |

**Response**

---
