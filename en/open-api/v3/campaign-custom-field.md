---
outline: deep
---

# Campaign Custom Fields

APIs for managing custom fields in call campaigns.

## Get All Fields (Without Pagination)

<div class="api-container">
  <span class="api-method method-get">GET</span>
  <span>[URL]/api/campaignCall/customField/getAllNoPage?key_search={key_search}</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Parameters**

| Parameter  | Type   | Description    |
| ---------- | ------ | -------------- |
| key_search | String | Search keyword |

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
      "id": 1,
      "cfname": "sample string 2",
      "cfkey": "sample string 3",
      "description": "sample string 4",
      "cftype": "sample string 5",
      "is_required": true
    },
    {
      "id": 1,
      "cfname": "sample string 2",
      "cfkey": "sample string 3",
      "description": "sample string 4",
      "cftype": "sample string 5",
      "is_required": true
    }
  ]
}
```

---

## Get All Fields (Paginated)

<div class="api-container">
  <span class="api-method method-get">GET</span>
  <span>[URL]/api/campaignCall/customField/getAll?key_search={key_search}&page={page}&size={size}</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Parameters**

| Parameter  | Type   | Description     |
| ---------- | ------ | --------------- |
| key_search | String | Search keyword  |
| page       | Int    | Page number     |
| size       | Int    | Items per page  |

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
      "id": 1,
      "cfname": "sample string 2",
      "cfkey": "sample string 3",
      "description": "sample string 4",
      "cftype": "sample string 5",
      "is_required": true
    },
    {
      "id": 1,
      "cfname": "sample string 2",
      "cfkey": "sample string 3",
      "description": "sample string 4",
      "cftype": "sample string 5",
      "is_required": true
    }
  ]
}
```

---

## Get Custom Field Count

<div class="api-container">
  <span class="api-method method-get">GET</span>
  <span>[URL]/api/campaignCall/customField/countAll?key_search={key_search}</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Parameters**

| Parameter  | Type   | Description    |
| ---------- | ------ | -------------- |
| key_search | String | Search keyword |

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

## Get Custom Field Details

<div class="api-container">
  <span class="api-method method-get">GET</span>
  <span>[URL]/api/campaignCall/customField/getDetail?id={id}</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Parameters**

| Parameter | Type | Description |
| --------- | ---- | ----------- |
| id        | Int  | ID          |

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
  "data": {
    "id": 1,
    "cfname": "sample string 2",
    "cfkey": "sample string 3",
    "description": "sample string 4",
    "cftype": "sample string 5",
    "is_required": true
  }
}
```

---

## Check Field Name

<div class="api-container">
  <span class="api-method method-get">GET</span>
  <span>[URL]/api/campaignCall/customField/checkName?name={name}</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Parameters**

| Parameter | Type   | Description |
| --------- | ------ | ----------- |
| name      | String | Name        |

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

## Check Field Key

<div class="api-container">
  <span class="api-method method-get">GET</span>
  <span>[URL]/api/campaignCall/customField/checkKey?key={key}</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Parameters**

| Parameter | Type   | Description    |
| --------- | ------ | -------------- |
| key       | String | Search keyword |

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

## Add Custom Field

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/campaignCall/customField/insert</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Body**

| Parameter   | Type   | Description |
| ----------- | ------ | ----------- |
| description | String | Description |
| cfname      | String |             |
| cfkey       | String |             |
| cftype      | String |             |
| is_required | Bool   |             |

**Example request**

```json
{
  "description": "sample string 3",
  "cfname": "sample string 4",
  "cfkey": "sample string 5",
  "cftype": "sample string 6",
  "is_required": true
}
```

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

## Delete Custom Field

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/campaignCall/customField/delete</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Body**

| Parameter | Type | Description |
| --------- | ---- | ----------- |
| id        | Int  | ID          |

**Example request**

```json
{
  "id": 3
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
