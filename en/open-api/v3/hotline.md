---
outline: deep
---

# Hotline Management

APIs for managing hotlines (switchboard numbers). Use `hotline_code` from this API when calling Call Confirmation APIs.

## Get Hotline List

Get the list of all hotlines (switchboard numbers) in the project.

<div class="api-container">
  <span class="api-method method-get">GET</span>
  <span>[URL]/api/hotline/getAll</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Parameters**

| Parameter | Type | Required | Description |
| --------- | ---- | -------- | ----------- |

**Response**

| Parameter             | Type   | Description                                      |
| --------------------- | ------ | ------------------------------------------------ |
| error                 | Int    | Error code (0: Success, non-zero: Error)         |
| message               | String | Information                                      |
| data                  | Array  | List of hotlines                                 |
| data[].hotline_name   | String | Hotline name                                     |
| data[].hotline_number | String | Hotline number                                   |
| data[].hotline_code   | String | Hotline code (used when calling the callConfirm API) |
| data[].hotline_type   | String | Hotline type (`ALIAS` or `HOTLINE`)              |

**Example response**

```json
{
  "error": 0,
  "message": "Success",
  "data": [
    {
      "hotline_name": "Hotline Bán Hàng",
      "hotline_number": "0812345678",
      "hotline_code": "HL_SALES",
      "hotline_type": "HOTLINE"
    },
    {
      "hotline_name": "Hotline Hỗ Trợ",
      "hotline_number": "0887654321",
      "hotline_code": "HL_SUPPORT",
      "hotline_type": "ALIAS"
    }
  ]
}
```

---
