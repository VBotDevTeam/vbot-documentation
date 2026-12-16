---
outline: deep
---

# Create Call

API for creating automated calls with a call script. Supports calling a single phone number (single call) or multiple numbers at once (batch call) from a list of phone numbers. To call SDK members, please refer to [Call SDK Members](/en/open-api/v3/campaign-sdk-member).

## Authentication & Interaction Flow

![VBot Call Automation Authentication Flow](/call-automation-flow-v3.png)

## Create Single Call {#create-single-call}

Create an automated call to a single phone number.

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/m-auto-call/api/call/create</span>
</div>

**Header**

| Parameter    | Value              | Required |
| ------------ | ------------------ | -------- |
| Content-Type | `application/json` | Yes      |
| X-API-Key    | `token-open-api`   | Yes      |

**Body**

| Parameter        | Type   | Required | Description                                                                   |
| ---------------- | ------ | -------- | ----------------------------------------------------------------------------- |
| phone            | String | Yes      | Phone number to call                                                          |
| template_code    | String | Yes      | Call script template code                                                     |
| hotline_code     | String | Yes      | Hotline number (outbound caller ID)                                           |
| external_call_id | String |          | Call ID from external system                                                  |
| name             | String |          | Customer name                                                                 |
| customer_uid     | String |          | Customer identifier                                                           |
| max_time         | Int    |          | Maximum call duration (seconds), default: -1 (unlimited)                      |
| max_waiting_time | Int    |          | Maximum waiting time (seconds), default: 30                                   |
| datas            | Object |          | Variable replacement data for the script (keys are `cfkey` from custom field) |

<div class="note">
<strong>Note on the <code>external_call_id</code> value:</strong><br/>
The provided <code>external_call_id</code> value must meet the following requirements:
<ul>
  <li>Maximum length: <strong>32 characters</strong>.</li>
  <li>Only lowercase letters (<code>a</code>–<code>z</code>) and digits (<code>0</code>–<code>9</code>) are allowed.</li>
  <li>Must <strong>not</strong> contain special characters, uppercase letters, or spaces.</li>
</ul>
</div>

**Example request**

```json
{
  "phone": "0987654321",
  "template_code": "SCRIPT_001",
  "hotline_code": "HL_001",
  "name": "Nguyen Van A",
  "customer_uid": "CUST_001",
  "external_call_id": "extcall001",
  "max_time": -1,
  "max_waiting_time": 30,
  "datas": {
    "cf_ho_ten": "Nguyen Van A",
    "cf_so_tien": "5000000"
  }
}
```

**Response**

| Parameter | Type    | Description                                            |
| --------- | ------- | ------------------------------------------------------ |
| status    | Int     | HTTP status code (`200`, `500`)                        |
| msg       | String  | Response message (`Success`, `error`)                  |
| errorCode | Int     | Business error code (`0`: Success, `500`: System error) |
| data      | Boolean | Call creation result (`true`/`false`)                  |

**Example response**

Success:

```json
{
  "status": 200,
  "msg": "Success",
  "errorCode": 0,
  "data": true
}
```

Error:

```json
{
  "status": 500,
  "msg": "error",
  "errorCode": 500,
  "data": null
}
```

**Error Codes**

| errorCode | status | Description  |
| --------- | ------ | ------------ |
| `0`       | `200`  | Success      |
| `500`     | `500`  | System error |

---

## Create Batch Call by Phone Number {#create-batch-call-by-phone-number}

Create automated calls to a list of phone numbers (up to 5 numbers; duplicates are automatically removed).

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/m-auto-call/api/call/create-list-phone</span>
</div>

**Header**

| Parameter    | Value              | Required |
| ------------ | ------------------ | -------- |
| Content-Type | `application/json` | Yes      |
| X-API-Key    | `token-open-api`   | Yes      |

**Body**

| Parameter        | Type   | Required | Description                                                |
| ---------------- | ------ | -------- | ---------------------------------------------------------- |
| template_code    | String | Yes      | Call script template code                                  |
| hotline_code     | String | Yes      | Hotline number (outbound caller ID)                        |
| phone_infos      | Array  | Yes      | List of phone numbers to call (maximum 5 numbers)          |
| max_time         | Int    |          | Maximum call duration (seconds), default: -1               |
| max_waiting_time | Int    |          | Maximum waiting time (seconds), default: 30                |

**Structure of each item in `phone_infos`:**

| Parameter        | Type   | Required | Description                                                                   |
| ---------------- | ------ | -------- | ----------------------------------------------------------------------------- |
| phone            | String | Yes      | Phone number to call                                                          |
| external_call_id | String |          | Call ID from external system                                                  |
| customer_uid     | String |          | Customer identifier                                                           |
| name             | String |          | Customer name                                                                 |
| datas            | Object |          | Variable replacement data for the script (keys are `cfkey` from custom field) |

<div class="note">
<strong>Notes:</strong>
<ul>
  <li>Maximum of <strong>5 phone numbers</strong> per request (counted after deduplicating by the <code>phone</code> field).</li>
  <li>The system <strong>automatically removes duplicate numbers</strong> (keeping the first occurrence).</li>
  <li>Maximum length of <code>external_call_id</code> is 32 characters, containing only lowercase letters <code>a-z</code> and digits <code>0-9</code>.</li>
</ul>
</div>

**Example request**

```json
{
  "template_code": "SCRIPT_001",
  "hotline_code": "HL_001",
  "phone_infos": [
    {
      "phone": "0987654321",
      "name": "Nguyen Van A",
      "customer_uid": "CUST_001",
      "external_call_id": "extcall001",
      "datas": {
        "cf_ho_ten": "Nguyen Van A",
        "cf_so_tien": "5000000"
      }
    },
    {
      "phone": "0912345678",
      "name": "Tran Thi B",
      "datas": {
        "cf_ho_ten": "Tran Thi B",
        "cf_so_tien": "3000000"
      }
    }
  ]
}
```

**Response**

| Parameter | Type    | Description                           |
| --------- | ------- | ------------------------------------- |
| status    | Int     | HTTP status code (`200`, `500`)       |
| msg       | String  | Response message                      |
| errorCode | Int     | Business error code                   |
| data      | Boolean | Call creation result (`true`/`false`) |

**Example response**

Success:

```json
{
  "status": 200,
  "msg": "Success",
  "errorCode": 0,
  "data": true
}
```

Error (`phone_infos` is null):

```json
{
  "status": 500,
  "msg": "phoneInfos is null",
  "errorCode": -1,
  "data": false
}
```

Error (exceeds 5 numbers):

```json
{
  "status": 500,
  "msg": "error",
  "errorCode": 403,
  "data": null
}
```

**Error Codes**

| errorCode | status | Description                                               |
| --------- | ------ | --------------------------------------------------------- |
| `0`       | `200`  | Success                                                   |
| `-1`      | `500`  | `phone_infos` is `null`                                   |
| `403`     | `500`  | Exceeds the limit of 5 phone numbers (after deduplication) |
| `500`     | `500`  | System error                                              |

---

## Legacy APIs (Deprecated)

::: warning Recommendation
The APIs below belong to the legacy version (Deprecated). The system **still supports and maintains them in normal operation**. However, VBot **recommends** migrating to the newer APIs above (`/m-auto-call/api/call/create`, `/m-auto-call/api/call/create-list-phone`) for optimal performance and access to future feature updates.
:::

### Create Single Call (Deprecated)

Create a call to a single phone number (legacy version).

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/campaignCall/callConfirm/insert</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Body**

| Parameter        | Type   | Required | Description                                                                   |
| ---------------- | ------ | -------- | ----------------------------------------------------------------------------- |
| phone            | String | Yes      | Phone number to call (format: 09xxxxxxxx)                                     |
| hotline_code     | String | Yes      | Hotline number (caller ID)                                                    |
| template_code    | String | Yes      | Script template code                                                          |
| max_time         | Int    |          | Maximum call duration (seconds), -1 = unlimited                               |
| max_waiting_time | Int    |          | Maximum waiting time (seconds), default: 30                                   |
| external_call_id | String |          | Call ID from external system                                                  |
| datas            | Object |          | Variable replacement data for the script (keys are `cfkey` from custom field) |

**Example request**

```json
{
  "phone": "0912345678",
  "hotline_code": "0812345678",
  "template_code": "CONFIRM_ORDER",
  "max_time": -1,
  "max_waiting_time": 30,
  "external_call_id": "extcall001",
  "datas": {
    "customer_name": "Nguyễn Văn A",
    "order_id": "ORD_12345"
  }
}
```

**Response**

| Parameter | Type   | Description                              |
| --------- | ------ | ---------------------------------------- |
| error     | Int    | Error code (0: Success, non-zero: Error) |
| message   | String | Information                              |
| data      | Object | Call information                         |

**Example response**

```json
{
  "error": 0,
  "message": "success",
  "data": true
}
```

---

### Create Batch Call (Deprecated)

Create calls to multiple phone numbers at once (legacy version).

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/campaignCall/callConfirm/insertListPhone</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Body**

| Parameter                | Type   | Required | Description                                                                   |
| ------------------------ | ------ | -------- | ----------------------------------------------------------------------------- |
| hotline_code             | String | Yes      | Hotline number (caller ID)                                                    |
| template_code            | String | Yes      | Script template code                                                          |
| phoneInfos               | Array  | Yes      | List of phone numbers                                                         |
| phoneInfos[].phone       | String | Yes      | Phone number                                                                  |
| phoneInfos[].name        | String |          | Customer name                                                                 |
| phoneInfos[].customerUid | String |          | Customer ID (unique)                                                          |
| phoneInfos[].datas       | Object |          | Variable replacement data for the script (keys are `cfkey` from custom field) |

**Example request**

```json
{
  "hotline_code": "0812345678",
  "template_code": "CONFIRM_ORDER",
  "phoneInfos": [
    {
      "phone": "0912345678",
      "name": "Nguyễn Văn A",
      "customerUid": "CUST_001"
    },
    {
      "phone": "0987654321",
      "name": "Trần Thị B",
      "customerUid": "CUST_002"
    }
  ]
}
```

**Response**

| Parameter | Type   | Description                              |
| --------- | ------ | ---------------------------------------- |
| error     | Int    | Error code (0: Success, non-zero: Error) |
| message   | String | Information                              |
| data      | Object | Batch call information                   |

**Example response**

```json
{
  "error": 0,
  "message": "Batch call campaign created successfully",
  "data": {
    "batch_id": "BATCH_20240110_001",
    "phone_count": 2,
    "status": "processing"
  }
}
```

---

### Get Custom Fields in Template (Deprecated) {#get-custom-fields-in-template}

Retrieve the list of custom fields used in a specific script template.

<div class="api-container">
  <span class="api-method method-get">GET</span>
  <span>[URL]/api/campaignCall/callConfirm/getCustomFieldInScript?template_script_code={template_script_code}</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Parameters**

| Parameter            | Type   | Description          |
| -------------------- | ------ | -------------------- |
| template_script_code | String | Script template code |

**Response**

| Parameter | Type   | Description                              |
| --------- | ------ | ---------------------------------------- |
| error     | Int    | Error code (0: Success, non-zero: Error) |
| message   | String | Information                              |

**Example response**

```json
{
  "error": 0,
  "message": "Success",
  "data": [
    {
      "id": 1,
      "cfname": "Tên khách hàng",
      "cfkey": "customer_name",
      "description": "Tên khách hàng để xưng hô",
      "cftype": "text",
      "isRequired": true
    },
    {
      "id": 2,
      "cfname": "Mã đơn hàng",
      "cfkey": "order_id",
      "description": "Mã đơn hàng cần xác nhận",
      "cftype": "text",
      "isRequired": false
    }
  ]
}
```
