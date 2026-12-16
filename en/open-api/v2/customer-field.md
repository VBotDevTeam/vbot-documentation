---
outline: deep
---

# Custom Fields

APIs for managing custom customer information fields.

## Create Custom Field

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/crm/field/create</span>
</div>

**Header**

| Parameter     | Value                 |
| ------------- | --------------------- |
| Authorization | Bearer `access_token` |

**Body**

| Parameter         | Type   | Description |
| ----------------- | ------ | ----------- |
| vbot_id           | String | VBotID      |
| project_code      | String | Group code  |
| field_name        | String | Field name  |
| field_no          | String | Field code  |
| field_type        | String | Field type  |
| field_description | String |             |

**Example request**

```json
{
  "vbot_id": "sample string 1",
  "project_code": "sample string 2",
  "field_name": "sample string 3",
  "field_no": "sample string 4",
  "field_type": "sample string 5",
  "field_description": "sample string 6"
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

## Update Custom Field

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/crm/field/update</span>
</div>

**Header**

| Parameter     | Value                 |
| ------------- | --------------------- |
| Authorization | Bearer `access_token` |

**Body**

| Parameter    | Type   | Description    |
| ------------ | ------ | -------------- |
| vbot_id      | String | VBotID         |
| project_code | String | Group code     |
| field_no_old | String | Old field code |
| field_no_new | String | New field code |

**Example request**

```json
{
  "vbot_id": "sample string 1",
  "project_code": "sample string 2",
  "field_no_old": "sample string 3",
  "field_no_new": "sample string 4"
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

## Delete Custom Field

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/crm/field/delete</span>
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
| field_no     | String | Field code  |

**Example request**

```json
{
  "vbot_id": "sample string 1",
  "project_code": "sample string 2",
  "field_no": "sample string 3"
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

## Update Custom Field Code

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/crm/field/updateNo</span>
</div>

**Header**

| Parameter     | Value                 |
| ------------- | --------------------- |
| Authorization | Bearer `access_token` |

**Response**

---
