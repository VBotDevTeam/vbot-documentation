---
outline: deep
---

# Group Management

APIs for managing member groups.

## Get Member Group List

<div class="api-container">
  <span class="api-method method-get">GET</span>
  <span>[URL]/api/groupmember/getAll?key={key}&page={page}&size={size}</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Parameters**

| Parameter | Type   | Description              |
| --------- | ------ | ------------------------ |
| key       | String | Search keyword           |
| page      | Int    | Page number              |
| size      | Int    | Number of items per page |

**Response**

| Parameter | Type         | Description                              |
| --------- | ------------ | ---------------------------------------- |
| error     | Int          | Error code (0: Success, non-zero: Error) |
| message   | String       | Information                              |
| data      | List[Object] | List of member groups                    |

**Structure of each item in `data` (Member group information)**

| Parameter        | Type   | Description                     |
| ---------------- | ------ | ------------------------------- |
| group_no         | String | Member group code               |
| group_name       | String | Member group name               |
| description      | String | Description                     |
| group_ext_number | Int    | Extension number                |
| is_internal      | Bool   | Whether it is an internal group |

**Example response**

```json
{
  "error": 2,
  "message": "sample string 3",
  "data": [
    {
      "group_no": "sample string 1",
      "group_name": "sample string 2",
      "description": "sample string 3",
      "group_ext_number": 4,
      "is_internal": true
    },
    {
      "group_no": "sample string 1",
      "group_name": "sample string 2",
      "description": "sample string 3",
      "group_ext_number": 4,
      "is_internal": true
    }
  ]
}
```

---

## Create Member Group

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/groupmember/create</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Body**

| Parameter        | Type   | Description            |
| ---------------- | ------ | ---------------------- |
| group_no         | String | Member group code      |
| group_name       | String | Member group name      |
| description      | String | Description            |
| group_ext_number | Int    | Group extension number |
| is_internal      | Bool   |                        |

**Example request**

```json
{
  "group_no": "sample string 3",
  "group_name": "sample string 4",
  "description": "sample string 5",
  "group_ext_number": 6,
  "is_internal": true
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

## Update Member Group

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/groupmember/update</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Body**

| Parameter   | Type   | Description       |
| ----------- | ------ | ----------------- |
| group_no    | String | Member group code |
| group_name  | String | Member group name |
| description | String | Description       |

**Example request**

```json
{
  "group_no": "sample string 3",
  "group_name": "sample string 4",
  "description": "sample string 5"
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

## Update Member Group Code

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/groupmember/updateNo</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Body**

| Parameter    | Type   | Description       |
| ------------ | ------ | ----------------- |
| group_no     | String | Member group code |
| group_no_new | String | New group code    |

**Example request**

```json
{
  "group_no": "sample string 3",
  "group_no_new": "sample string 4"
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

## Update Member Group Extension Number

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/groupmember/updateExtNumber</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Body**

| Parameter        | Type   | Description            |
| ---------------- | ------ | ---------------------- |
| group_no         | String | Member group code      |
| group_ext_number | Int    | Group extension number |

**Example request**

```json
{
  "group_no": "sample string 3",
  "group_ext_number": 4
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

## Delete Member Group

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/groupmember/delete</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Body**

| Parameter | Type   | Description       |
| --------- | ------ | ----------------- |
| group_no  | String | Member group code |

**Example request**

```json
{
  "group_no": "sample string 3"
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
