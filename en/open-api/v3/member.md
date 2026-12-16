---
outline: deep
---

# Member Management

APIs for managing members in the business.

## Get Member List

<div class="api-container">
  <span class="api-method method-get">GET</span>
  <span>[URL]/api/member/getAll?page={page}&size={size}</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Parameters**

| Parameter | Type | Description              |
| --------- | ---- | ------------------------ |
| page      | Int  | Page number              |
| size      | Int  | Number of items per page |

**Response**

| Parameter | Type         | Description                              |
| --------- | ------------ | ---------------------------------------- |
| error     | Int          | Error code (0: Success, non-zero: Error) |
| message   | String       | Information                              |
| data      | List[Object] | List of member details                   |

**Structure of each item in `data` (Member information)**

| Parameter         | Type    | Description      |
| ----------------- | ------- | ---------------- |
| member_name       | String  | Member name      |
| member_type       | Int     | Member type      |
| member_color      | String  | Color            |
| member_ext_number | Int     | Extension number |
| member_no         | String  | Member code      |
| member_status     | Int     | Status           |
| member_money      | Decimal | Account balance  |
| expiration_date   | String  | Expiration date  |

**Example response**

```json
{
  "error": 2,
  "message": "sample string 3",
  "data": [
    {
      "member_name": "sample string 1",
      "member_type": 2,
      "member_color": "sample string 3",
      "member_ext_number": 4,
      "member_no": "sample string 5",
      "member_status": 6,
      "member_money": 7.1,
      "expiration_date": "sample string 8"
    },
    {
      "member_name": "sample string 1",
      "member_type": 2,
      "member_color": "sample string 3",
      "member_ext_number": 4,
      "member_no": "sample string 5",
      "member_status": 6,
      "member_money": 7.1,
      "expiration_date": "sample string 8"
    }
  ]
}
```

---

## Get Member Count

<div class="api-container">
  <span class="api-method method-get">GET</span>
  <span>[URL]/api/member/countAll</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Parameters**

| Parameter | Type | Description |
| --------- | ---- | ----------- |

**Response**

| Parameter | Type   | Description                              |
| --------- | ------ | ---------------------------------------- |
| error     | Int    | Error code (0: Success, non-zero: Error) |
| message   | String | Information                              |
| data      | Int    | Returned data                            |

**Example response**

```json
{
  "error": 2,
  "message": "sample string 3",
  "data": 4
}
```

---

## Get Member by Code

<div class="api-container">
  <span class="api-method method-get">GET</span>
  <span>[URL]/api/member/getByMemberNo?member_no={member_no}</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Parameters**

| Parameter | Type   | Description                                            |
| --------- | ------ | ------------------------------------------------------ |
| member_no | String | Member code (letters and digits only: a-zA-Z0-9)       |

**Response**

| Parameter | Type   | Description                              |
| --------- | ------ | ---------------------------------------- |
| error     | Int    | Error code (0: Success, non-zero: Error) |
| message   | String | Information                              |
| data      | Object | Member details                           |

**Structure of `data`**

| Parameter         | Type    | Description      |
| ----------------- | ------- | ---------------- |
| member_name       | String  | Member name      |
| member_type       | Int     | Member type      |
| member_color      | String  | Color            |
| member_ext_number | Int     | Extension number |
| member_no         | String  | Member code      |
| member_status     | Int     | Status           |
| member_money      | Decimal | Account balance  |
| expiration_date   | String  | Expiration date  |

**Example response**

```json
{
  "error": 2,
  "message": "sample string 3",
  "data": {
    "member_name": "sample string 1",
    "member_type": 2,
    "member_color": "sample string 3",
    "member_ext_number": 4,
    "member_no": "sample string 5",
    "member_status": 6,
    "member_money": 7.1,
    "expiration_date": "sample string 8"
  }
}
```

---

## Add Member Balance

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/member/addMoney</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Body**

| Parameter | Type           | Description                                      |
| --------- | -------------- | ------------------------------------------------ |
| member_no | String         | Member code (letters and digits only: a-zA-Z0-9) |
| money     | decimal number | Amount to add                                    |

**Example request**

```json
{
  "member_no": "sample string 3",
  "money": 4.1
}
```

**Response**

| Parameter | Type   | Description                                                                                                                    |
| --------- | ------ | ------------------------------------------------------------------------------------------------------------------------------ |
| error     | Int    | Error code:<br>- `0`: Success<br>- `404`: Manager or member not found<br>- `402`: Insufficient balance or failed to add funds<br>- `-1`: Member is currently on a call |
| message   | String | Information                                                                                                                    |
| data      | String | Returned data                                                                                                                  |

**Example response**

```json
{
  "error": 2,
  "message": "sample string 3",
  "data": "sample string 4"
}
```

---

## Update Member Code

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/member/updateNo</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Body**

| Parameter     | Type   | Description                                          |
| ------------- | ------ | ---------------------------------------------------- |
| member_no     | String | Member code (letters and digits only: a-zA-Z0-9)     |
| member_no_new | String | New member code (letters and digits only: a-zA-Z0-9) |

**Example request**

```json
{
  "member_no": "sample string 3",
  "member_no_new": "sample string 4"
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

## Update Member Extension

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/member/updateExtNumber</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Body**

| Parameter         | Type   | Description                                      |
| ----------------- | ------ | ------------------------------------------------ |
| member_no         | String | Member code (letters and digits only: a-zA-Z0-9) |
| member_ext_number | Int    | Extension number                                 |

**Example request**

```json
{
  "member_no": "sample string 3",
  "member_ext_number": 4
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

## Delete Member

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/member/delete</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Body**

| Parameter | Type   | Description                                      |
| --------- | ------ | ------------------------------------------------ |
| member_no | String | Member code (letters and digits only: a-zA-Z0-9) |

**Example request**

```json
{
  "member_no": "sample string 3"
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
