---
outline: deep
---

# Customer Groups

APIs for managing customer groups.

## Create Customer Group

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/crm/group/create</span>
</div>

**Header**

| Parameter     | Value                 |
| ------------- | --------------------- |
| Authorization | Bearer `access_token` |

**Body**

| Parameter         | Type   | Description       |
| ----------------- | ------ | ----------------- |
| vbot_id           | String | VBotID            |
| project_code      | String | Group code        |
| group_no          | String | Member group code |
| group_name        | String | Member group name |
| group_description | String | Group description |

**Example request**

```json
{
  "vbot_id": "sample string 1",
  "project_code": "sample string 2",
  "group_no": "sample string 3",
  "group_name": "sample string 4",
  "group_description": "sample string 5"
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

## Update Customer Group

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/crm/group/update</span>
</div>

**Header**

| Parameter     | Value                 |
| ------------- | --------------------- |
| Authorization | Bearer `access_token` |

**Body**

| Parameter         | Type   | Description       |
| ----------------- | ------ | ----------------- |
| vbot_id           | String | VBotID            |
| project_code      | String | Group code        |
| group_no          | String | Member group code |
| group_name        | String | Member group name |
| group_description | String | Group description |

**Example request**

```json
{
  "vbot_id": "sample string 1",
  "project_code": "sample string 2",
  "group_no": "sample string 3",
  "group_name": "sample string 4",
  "group_description": "sample string 5"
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

## Delete Customer Group

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/crm/group/delete</span>
</div>

**Header**

| Parameter     | Value                 |
| ------------- | --------------------- |
| Authorization | Bearer `access_token` |

**Body**

| Parameter    | Type   | Description       |
| ------------ | ------ | ----------------- |
| vbot_id      | String | VBotID            |
| project_code | String | Group code        |
| group_no     | String | Member group code |

**Example request**

```json
{
  "vbot_id": "sample string 1",
  "project_code": "sample string 2",
  "group_no": "sample string 3"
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

## Update Customer Group Code

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/crm/group/updateNo</span>
</div>

**Header**

| Parameter     | Value                 |
| ------------- | --------------------- |
| Authorization | Bearer `access_token` |

**Response**

---
