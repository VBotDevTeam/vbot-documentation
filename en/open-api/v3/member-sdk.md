---
outline: deep
---

# SDK Accounts

APIs for managing member SDK accounts.

## Create SDK Account

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/member/sdk/create</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Body**

| Parameter         | Type   | Description                                      |
| ----------------- | ------ | ------------------------------------------------ |
| member_name       | String | Member name                                      |
| member_phone      | String | Member phone number                              |
| member_email      | String | Member email                                     |
| member_no         | String | Member code (letters and digits only: a-zA-Z0-9) |
| member_ext_number | Int    | Extension number                                 |

**Example request**

```json
{
  "member_name": "sample string 3",
  "member_phone": "sample string 4",
  "member_email": "sample string 5",
  "member_no": "sample string 6",
  "member_ext_number": 7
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

## Update SDK Account

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/member/sdk/update</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Body**

| Parameter    | Type   | Description                                      |
| ------------ | ------ | ------------------------------------------------ |
| member_no    | String | Member code (letters and digits only: a-zA-Z0-9) |
| member_name  | String | Member name                                      |
| member_phone | String | Member phone number                              |
| member_email | String | Member email                                     |

**Example request**

```json
{
  "member_no": "sample string 3",
  "member_name": "sample string 4",
  "member_phone": "sample string 5",
  "member_email": "sample string 6"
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

## Create Account & Get SDK Token (One-Step Provisioning)

This API endpoint helps your partner backend automatically obtain a JWT token for an SDK account. If the member code (`member_no`) does not yet exist in the VBot system, the API will automatically create the new account and assign the corresponding hotline list in a single step.

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/sdk/tokenSdk</span>
</div>

**Header**

| Parameter | Type   | Description                       |
| --------- | ------ | --------------------------------- |
| X-API-Key | String | Partner API Key (Token Open API)  |

**Body**

| Parameter       | Type               | Required | Description                                                                                                                  |
| --------------- | ------------------ | -------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `member_no`     | String             | Yes      | Unique member identifier in your system (letters and digits only: a-zA-Z0-9).                                                |
| `hotline_codes` | Collection (Array) | No       | List of hotline codes allowed for the SDK (only needs to be added once). See how to get valid hotline codes in [Hotline List](/en/open-api/v3/hotline). |

**Example request**

```json
{
  "member_no": "agent001",
  "hotline_codes": ["hotline_main", "hotline_staging"]
}
```

**Response**

| Parameter | Type   | Description                                              |
| --------- | ------ | -------------------------------------------------------- |
| `error`   | Int    | Error code (0: Success, non-zero: Error)                 |
| `message` | String | Result description message                               |
| `data`    | String | SDK account JWT Token to pass into the Widget Client     |

**Example response**

```json
{
  "error": 0,
  "message": "success",
  "data": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.ey..."
}
```
