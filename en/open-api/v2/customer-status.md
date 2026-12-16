---
outline: deep
---

# Customer Status

APIs for managing customer statuses.

## Create Status

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/crm/status/create</span>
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
| status_name  | String | Status name |
| status_no    | String | Status code |

**Example request**

```json
{
  "vbot_id": "sample string 1",
  "project_code": "sample string 2",
  "status_name": "sample string 3",
  "status_no": "sample string 4"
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

## Update Status

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/crm/status/update</span>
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
| status_name  | String | Status name |
| status_no    | String | Status code |

**Example request**

```json
{
  "vbot_id": "sample string 1",
  "project_code": "sample string 2",
  "status_name": "sample string 3",
  "status_no": "sample string 4"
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

## Delete Status

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/crm/status/delete</span>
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
| status_no    | String | Status code |

**Example request**

```json
{
  "vbot_id": "sample string 1",
  "project_code": "sample string 2",
  "status_no": "sample string 3"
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

## Update Status Code

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/crm/status/updateNo</span>
</div>

**Header**

| Parameter     | Value                 |
| ------------- | --------------------- |
| Authorization | Bearer `access_token` |

**Body**

| Parameter     | Type   | Description     |
| ------------- | ------ | --------------- |
| vbot_id       | String | VBotID          |
| project_code  | String | Group code      |
| status_no_old | String | Old status code |
| status_no_new | String | New status code |

**Example request**

```json
{
  "vbot_id": "sample string 1",
  "project_code": "sample string 2",
  "status_no_old": "sample string 3",
  "status_no_new": "sample string 4"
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
