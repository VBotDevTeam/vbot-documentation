---
outline: deep
---

# Hotline Management

APIs for managing hotlines (switchboard numbers). Use `hotline_code` from this API when calling the Call Confirmation APIs.

## Get Hotline List

Get a list of all hotlines (switchboard numbers) in the project.

<div class="api-container">
  <span class="api-method method-get">GET</span>
  <span>[URL]/api/hotline/getAll?vbot_id={vbot_id}&project_code={project_code}</span>
</div>

**Header**

| Parameter     | Value                 |
| ------------- | --------------------- |
| Authorization | Bearer `access_token` |

**Parameters**

| Parameter    | Type   | Required | Description  |
| ------------ | ------ | -------- | ------------ |
| vbot_id      | String | Yes      | VBot ID      |
| project_code | String | Yes      | Project code |

**Response**

| Parameter             | Type   | Description                                   |
| --------------------- | ------ | --------------------------------------------- |
| error                 | Int    | Error code (0: Success, non-zero: Error)      |
| message               | String | Information                                   |
| data                  | Array  | List of hotlines                              |
| data[].hotline_name   | String | Hotline name                                  |
| data[].hotline_number | String | Hotline number                                |
| data[].hotline_code   | String | Hotline code (used when calling callConfirm API) |
| data[].hotline_type   | String | Hotline type (`ALIAS` or `HOTLINE`)           |

**Example response**

```json
{
  "error": 0,
  "message": "Success",
  "data": [
    {
      "hotline_name": "Sales Hotline",
      "hotline_number": "0812345678",
      "hotline_code": "HL_SALES",
      "hotline_type": "HOTLINE"
    },
    {
      "hotline_name": "Support Hotline",
      "hotline_number": "0887654321",
      "hotline_code": "HL_SUPPORT",
      "hotline_type": "ALIAS"
    }
  ]
}
```

---
