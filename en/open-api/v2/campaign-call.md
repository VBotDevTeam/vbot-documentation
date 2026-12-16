---
outline: deep
---

# Create Call

APIs for creating automated calls with scripts. Supports calling a single phone number (single call) or multiple numbers at once (batch call).

## Authentication & Interaction Flow

![VBot Call Automation Authentication Flow](/call-automation-flow.png)

## Create Single Call

Create a call to a single phone number.

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/campaignCall/callConfirm/insert</span>
</div>

**Header**

| Parameter     | Value                 |
| ------------- | --------------------- |
| Authorization | Bearer `access_token` |

**Body**

| Parameter        | Type   | Required | Description                                        |
| ---------------- | ------ | -------- | -------------------------------------------------- |
| vbot_id          | String | Yes      | VBot ID                                            |
| project_code     | String | Yes      | Project code                                       |
| phone            | String | Yes      | Phone number to call (format: 09xxxxxxxx)          |
| hotline_code     | String | Yes      | Hotline number (switchboard number)                |
| template_code    | String | Yes      | Script template code                               |
| max_time         | Int    |          | Maximum call duration (seconds), -1 = unlimited    |
| max_waiting_time | Int    |          | Maximum waiting time (seconds), default: 30        |
| external_call_id | String |          | Call ID from an external system                    |
| datas            | Object |          | Variable data to substitute in the script          |

<div class="note">
<strong>Note on <code>external_call_id</code> value:</strong><br/>
The passed <code>external_call_id</code> value must satisfy the following conditions:
<ul>
  <li>Maximum length: <strong>32 characters</strong>.</li>
  <li>Use only lowercase letters (<code>a</code>–<code>z</code>) and digits (<code>0</code>–<code>9</code>).</li>
  <li><strong>Must not</strong> contain special characters, uppercase letters, or spaces.</li>
</ul>
</div>

**Example request**

```json
{
  "vbot_id": "123",
  "project_code": "PROJ_001",
  "phone": "0912345678",
  "hotline_code": "0812345678",
  "template_code": "CONFIRM_ORDER",
  "max_time": -1,
  "max_waiting_time": 30,
  "external_call_id": "extcall001",
  "datas": {
    "customer_name": "Nguyen Van A",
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

## Create Batch Call

Create calls to multiple phone numbers at once.

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/campaignCall/callConfirm/insertListPhone</span>
</div>

**Header**

| Parameter     | Value                 |
| ------------- | --------------------- |
| Authorization | Bearer `access_token` |

**Body**

| Parameter                | Type   | Required | Description                         |
| ------------------------ | ------ | -------- | ----------------------------------- |
| vbot_id                  | String | Yes      | VBot ID                             |
| project_code             | String | Yes      | Project code                        |
| hotline_code             | String | Yes      | Hotline number (switchboard number) |
| template_code            | String | Yes      | Script template code                |
| phoneInfos               | Array  | Yes      | List of phone numbers               |
| phoneInfos[].phone       | String | Yes      | Phone number                        |
| phoneInfos[].name        | String |          | Customer name                       |
| phoneInfos[].customerUid | String |          | Customer ID (unique)                |
| phoneInfos[].datas       | Object |          | Variable substitution data          |

**Example request**

```json
{
  "vbot_id": "123",
  "project_code": "PROJ_001",
  "hotline_code": "0812345678",
  "template_code": "CONFIRM_ORDER",
  "phoneInfos": [
    {
      "phone": "0912345678",
      "name": "Nguyen Van A",
      "customerUid": "CUST_001"
    },
    {
      "phone": "0987654321",
      "name": "Tran Thi B",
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

## Get Custom Fields in Script

Get the list of custom fields used in a specific template script.

<div class="api-container">
  <span class="api-method method-get">GET</span>
  <span>[URL]/api/campaignCall/callConfirm/getCustomFieldInScript?vbot_id={vbot_id}&project_code={project_code}&template_script_code={template_script_code}</span>
</div>

**Header**

| Parameter     | Value                 |
| ------------- | --------------------- |
| Authorization | Bearer `access_token` |

**Parameters**

| Parameter            | Type   | Description          |
| -------------------- | ------ | -------------------- |
| vbot_id              | String | VBotID               |
| project_code         | String | Group code           |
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
      "cfname": "Customer Name",
      "cfkey": "customer_name",
      "description": "Customer name used for addressing",
      "cftype": "text",
      "isRequired": true
    },
    {
      "id": 2,
      "cfname": "Order ID",
      "cfkey": "order_id",
      "description": "Order ID to confirm",
      "cftype": "text",
      "isRequired": false
    }
  ]
}
```

---
