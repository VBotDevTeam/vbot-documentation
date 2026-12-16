---
outline: deep
---

# Member Group Management

APIs for managing member groups.

## Get Member Group List

<div class="api-container">
  <span class="api-method method-get">GET</span>
  <span>[URL]/api/groupmember/getAll?vbot_id={vbot_id}&project_code={project_code}&key={key}&page={page}&size={size}</span>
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
| key          | String | Search keyword |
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
      "group_no": "sample string 1",
      "group_name": "sample string 2",
      "description": "sample string 3",
      "group_ext_number": 4,
      "is_internal": true
    },
    {
      "group_no": "sample string 1",
      "group_name": "sample string 2",
      "description": "sample string 3",
      "group_ext_number": 4,
      "is_internal": true
    }
  ]
}
```

---

## Create Member Group

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/groupmember/create</span>
</div>

**Header**

| Parameter     | Value                 |
| ------------- | --------------------- |
| Authorization | Bearer `access_token` |

**Body**

| Parameter        | Type   | Description            |
| ---------------- | ------ | ---------------------- |
| vbot_id          | String | VBotID                 |
| project_code     | String | Group code             |
| group_no         | String | Member group code      |
| group_name       | String | Member group name      |
| description      | String | Description            |
| group_ext_number | Int    | Group extension number |
| is_internal      | Bool   |                        |

**Example request**

```json
{
  "vbot_id": "sample string 1",
  "project_code": "sample string 2",
  "group_no": "sample string 3",
  "group_name": "sample string 4",
  "description": "sample string 5",
  "group_ext_number": 6,
  "is_internal": true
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

## Update Member Group

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/groupmember/update</span>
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
| group_name   | String | Member group name |
| description  | String | Description       |

**Example request**

```json
{
  "vbot_id": "sample string 1",
  "project_code": "sample string 2",
  "group_no": "sample string 3",
  "group_name": "sample string 4",
  "description": "sample string 5"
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

## Update Member Group Code

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/groupmember/updateNo</span>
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
| group_no_new | String | New group code    |

**Example request**

```json
{
  "vbot_id": "sample string 1",
  "project_code": "sample string 2",
  "group_no": "sample string 3",
  "group_no_new": "sample string 4"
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

## Update Member Group Extension

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/groupmember/updateExtNumber</span>
</div>

**Header**

| Parameter     | Value                 |
| ------------- | --------------------- |
| Authorization | Bearer `access_token` |

**Body**

| Parameter        | Type   | Description            |
| ---------------- | ------ | ---------------------- |
| vbot_id          | String | VBotID                 |
| project_code     | String | Group code             |
| group_no         | String | Member group code      |
| group_ext_number | Int    | Group extension number |

**Example request**

```json
{
  "vbot_id": "sample string 1",
  "project_code": "sample string 2",
  "group_no": "sample string 3",
  "group_ext_number": 4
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

## Delete Member Group

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/groupmember/delete</span>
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
