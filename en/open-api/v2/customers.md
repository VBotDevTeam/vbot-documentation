---
outline: deep
---

# Customer Management

APIs for managing customer information.

## Create Customer

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/crm/customer/create</span>
</div>

**Header**

| Parameter     | Value                 |
| ------------- | --------------------- |
| Authorization | Bearer `access_token` |

**Body**

| Parameter            | Type         | Description            |
| -------------------- | ------------ | ---------------------- |
| vbot_id              | String       | VBotID                 |
| project_code         | String       | Group code             |
| customer_name        | String       | Customer name          |
| customer_no          | String       | Customer code          |
| customer_address     | String       | Customer address       |
| customer_email       | String       | Customer email         |
| customer_phones      | List[String] | List of phone numbers  |
| customer_status_code | String       | Status code            |
| customer_type_code   | String       | Type code              |
| customer_group_name  | String       | Group name             |

**Example request**

```json
{
  "vbot_id": "sample string 1",
  "project_code": "sample string 2",
  "customer_name": "sample string 3",
  "customer_no": "sample string 4",
  "customer_address": "sample string 5",
  "customer_email": "sample string 6",
  "customer_phones": ["sample string 1", "sample string 2"],
  "customer_status_code": "sample string 7",
  "customer_type_code": "sample string 8",
  "customer_group_name": "sample string 9",
  "fileds": [
    {
      "field_key": "sample string 1",
      "field_value": "sample string 2"
    },
    {
      "field_key": "sample string 1",
      "field_value": "sample string 2"
    }
  ]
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

## Update Customer

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/crm/customer/update</span>
</div>

**Header**

| Parameter     | Value                 |
| ------------- | --------------------- |
| Authorization | Bearer `access_token` |

**Body**

| Parameter            | Type         | Description            |
| -------------------- | ------------ | ---------------------- |
| vbot_id              | String       | VBotID                 |
| project_code         | String       | Group code             |
| customer_name        | String       | Customer name          |
| customer_no          | String       | Customer code          |
| customer_address     | String       | Customer address       |
| customer_email       | String       | Customer email         |
| customer_phones      | List[String] | List of phone numbers  |
| customer_status_code | String       | Status code            |
| customer_type_code   | String       | Type code              |
| customer_group_name  | String       | Group name             |

**Example request**

```json
{
  "vbot_id": "sample string 1",
  "project_code": "sample string 2",
  "customer_name": "sample string 3",
  "customer_no": "sample string 4",
  "customer_address": "sample string 5",
  "customer_email": "sample string 6",
  "customer_phones": ["sample string 1", "sample string 2"],
  "customer_status_code": "sample string 7",
  "customer_type_code": "sample string 8",
  "customer_group_name": "sample string 9",
  "fileds": [
    {
      "field_key": "sample string 1",
      "field_value": "sample string 2"
    },
    {
      "field_key": "sample string 1",
      "field_value": "sample string 2"
    }
  ]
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

## Delete Customer

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/crm/customer/delete</span>
</div>

**Header**

| Parameter     | Value                 |
| ------------- | --------------------- |
| Authorization | Bearer `access_token` |

**Body**

| Parameter    | Type   | Description   |
| ------------ | ------ | ------------- |
| vbot_id      | String | VBotID        |
| project_code | String | Group code    |
| customer_no  | String | Customer code |

**Example request**

```json
{
  "vbot_id": "sample string 1",
  "project_code": "sample string 2",
  "customer_no": "sample string 3"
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

## Delete All Customers

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/crm/customer/deleteAll</span>
</div>

**Header**

| Parameter     | Value                 |
| ------------- | --------------------- |
| Authorization | Bearer `access_token` |

**Response**

---

## Update Customer Code

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/crm/customer/updateNo</span>
</div>

**Header**

| Parameter     | Value                 |
| ------------- | --------------------- |
| Authorization | Bearer `access_token` |

**Body**

| Parameter       | Type   | Description       |
| --------------- | ------ | ----------------- |
| vbot_id         | String | VBotID            |
| project_code    | String | Group code        |
| customer_no_old | String | Old customer code |
| customer_no_new | String | New customer code |

**Example request**

```json
{
  "vbot_id": "sample string 1",
  "project_code": "sample string 2",
  "customer_no_old": "sample string 3",
  "customer_no_new": "sample string 4"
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
