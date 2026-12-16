---
outline: deep
---

# Account Management

API for managing business accounts.

## Get Account Balance

Retrieve the account balance of the business/partner.

<div class="api-container">
  <span class="api-method method-get">GET</span>
  <span>[URL]/api/account/balance</span>
</div>

**Header**

| Parameter     | Value                 |
| ------------- | --------------------- |
| Authorization | Bearer `access_token` |

**Parameters**

No parameters.

**Response**

| Parameter | Type    | Description                              |
| --------- | ------- | ---------------------------------------- |
| error     | Int     | Error code (0: Success, non-zero: Error) |
| message   | String  | Information                              |
| data      | Decimal | Account balance                          |

**Example response**

```json
{
  "error": 0,
  "message": "Success",
  "data": 1500000.0
}
```
