---
outline: deep
---

# Custom Fields

Manage custom fields in addition to the customer's default fields.

## Field Types

| Type       | Description                                 |
| ---------- | ------------------------------------------- |
| `STRING`   | Text up to 255 characters                   |
| `TEXT`     | Long text                                   |
| `NUMBER`   | Number up to 18 digits, 6 decimal places    |
| `DATE`     | Date                                        |
| `PHONE`    | Phone number                                |
| `SELECT`   | Dropdown selection                          |
| `CHECKBOX` | Multi-select checkboxes                     |
| `RADIO`    | Single-select radio buttons                 |

> **Note:** `type` cannot be changed after a field is created.

## Fields

### Get Field List

<div class="api-container">
  <span class="api-method">GET</span>
  <span>[URL]/m-crm/api/customerfield/get-all</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Parameters**

| Parameter | Type   | Description                                                  |
| --------- | ------ | ------------------------------------------------------------ |
| key       | String | Search by field code or field name                           |
| from      | Long   | Filter from date (Unix timestamp - ms). `-1` = not applied   |
| to        | Long   | Filter to date (Unix timestamp - ms). `-1` = not applied     |
| page      | Int    | Page number                                                  |
| size      | Int    | Number of items per page                                     |

**Response**

| Parameter | Type         | Description                              |
| --------- | ------------ | ---------------------------------------- |
| error     | Int          | Error code (0: Success, non-zero: Error) |
| message   | String       | Information                              |
| data      | List[Object] | List of fields                           |

**Example response**

```json
{
  "error": 0,
  "message": "success",
  "data": [
    {
      "create_at": 1718000000000,
      "number": 1,
      "code": "birth_date",
      "name": "Birth Date",
      "color": "#EEEEEE",
      "text_color": "#000000",
      "description": "Customer birth date",
      "type": "DATE",
      "is_required": false,
      "is_unique": false,
      "is_default": false
    }
  ]
}
```

**Structure of each item in `data`**

| Parameter   | Type   | Description                                          |
| ----------- | ------ | ---------------------------------------------------- |
| create_at   | Long   | Creation time (Unix timestamp - ms)                  |
| number      | Long   | Display order                                        |
| code        | String | Field code (`customer_field_code`)                   |
| name        | String | Display name                                         |
| color       | String | Background color (hex). Defaults to white            |
| text_color  | String | Text color (hex). Defaults to black                  |
| description | String | Description                                          |
| type        | String | Field type                                           |
| is_required | Bool   | Required field                                       |
| is_unique   | Bool   | Value must be unique                                 |
| is_default  | Bool   | System default field (cannot be deleted)             |

---

### Count Fields

<div class="api-container">
  <span class="api-method">GET</span>
  <span>[URL]/m-crm/api/customerfield/count-all</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Parameters**

| Parameter | Type   | Required | Description                                                |
| --------- | ------ | -------- | ---------------------------------------------------------- |
| key       | String | No       | Search by field code or field name                         |
| from      | Long   | No       | Filter from date (Unix timestamp - ms). `-1` = not applied |
| to        | Long   | No       | Filter to date (Unix timestamp - ms). `-1` = not applied   |

**Response**

| Parameter | Type   | Description                              |
| --------- | ------ | ---------------------------------------- |
| error     | Int    | Error code (0: Success, non-zero: Error) |
| message   | String | Information                              |
| data      | Int    | Total count                              |

**Example response**

```json
{
  "error": 0,
  "message": "success",
  "data": 8
}
```

---

### Get Field Details

<div class="api-container">
  <span class="api-method">GET</span>
  <span>[URL]/m-crm/api/customerfield/get-detail</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Parameters**

| Parameter           | Type   | Required | Description |
| ------------------- | ------ | -------- | ----------- |
| customer_field_code | String | Yes      | Field code  |

**Response**

| Parameter | Type   | Description                              |
| --------- | ------ | ---------------------------------------- |
| error     | Int    | Error code (0: Success, non-zero: Error) |
| message   | String | Information                              |
| data      | Object | Field details                            |

Returns a single object with the same structure as each item in `get-all`.

---

### Check Duplicate Field Code

<div class="api-container">
  <span class="api-method">GET</span>
  <span>[URL]/m-crm/api/customerfield/check-exist-code</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Parameters**

| Parameter           | Type   | Required | Description |
| ------------------- | ------ | -------- | ----------- |
| customer_field_code | String | Yes      | Field code  |

**Response**

| Parameter | Type   | Description                              |
| --------- | ------ | ---------------------------------------- |
| error     | Int    | Error code (0: Success, non-zero: Error) |
| message   | String | Information                              |
| data      | Bool   | Check result                             |

**Example response**

```json
{
  "error": 0,
  "message": "success",
  "data": false
}
```

| `data`  | Meaning                              |
| ------- | ------------------------------------ |
| `true`  | Code already exists                  |
| `false` | Code does not exist and is available |

---

### Create Field

<div class="api-container">
  <span class="api-method">POST</span>
  <span>[URL]/m-crm/api/customerfield/insert</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Body**

**Example request**

```json
{
  "customer_field_code": "birth_date",
  "name": "Birth Date",
  "type": "DATE",
  "description": "Customer birth date",
  "color": "#EEEEEE",
  "text_color": "#000000",
  "is_required": false,
  "number": 5,
  "is_unique": false
}
```

| Parameter           | Type   | Required | Description                                                          |
| ------------------- | ------ | -------- | -------------------------------------------------------------------- |
| customer_field_code | String | Yes      | Field code. Only contains letters/numbers/`_`/`-`, must be unique    |
| name                | String | Yes      | Display name. Must not contain special characters                    |
| type                | String | Yes      | Field type (see the Field Types table above)                         |
| description         | String | No       | Description                                                          |
| color               | String | Yes      | Background color (hex). Defaults to white                            |
| text_color          | String | Yes      | Text color (hex). Defaults to black                                  |
| is_required         | Bool   | No       | Defaults to `false`                                                  |
| number              | Int    | No       | Display order                                                        |
| is_unique           | Bool   | No       | Value must be unique. Defaults to `false`                            |

**Response**

| Parameter | Type   | Description                              |
| --------- | ------ | ---------------------------------------- |
| error     | Int    | Error code (0: Success, non-zero: Error) |
| message   | String | Information                              |
| data      | String | Newly created field code                 |

**Example response**

```json
{
  "error": 0,
  "message": "success",
  "data": "birth_date"
}
```

`data` returns the newly created `customer_field_code`.

### Update Field

<div class="api-container">
  <span class="api-method">POST</span>
  <span>[URL]/m-crm/api/customerfield/update</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

> `customer_field_code` and `type` cannot be changed via this API. Use `update-code` to change the code.  
> System default fields (`is_default = true`) cannot be updated.

**Body**

**Example request**

```json
{
  "customer_field_code": "birth_date",
  "name": "Birth Date (updated)",
  "type": "DATE",
  "description": "New description",
  "color": "#FFFFFF",
  "text_color": "#333333",
  "is_required": true,
  "number": 3,
  "is_unique": false
}
```

| Parameter           | Type   | Required | Description                                   |
| ------------------- | ------ | -------- | --------------------------------------------- |
| customer_field_code | String | Yes      | Field code                                    |
| name                | String | Yes      | New name                                      |
| type                | String | Yes      | Required in request, but value cannot change  |
| color               | String | Yes      | Background color (hex). Defaults to white     |
| text_color          | String | Yes      | Text color (hex). Defaults to black           |
| Remaining fields    |        | No       | Updated if provided                           |

**Response**

| Parameter | Type   | Description                              |
| --------- | ------ | ---------------------------------------- |
| error     | Int    | Error code (0: Success, non-zero: Error) |
| message   | String | Information                              |
| data      | String | Updated field code                       |

**Example response**

```json
{
  "error": 0,
  "message": "success",
  "data": "birth_date"
}
```

---

### Update Field Code

<div class="api-container">
  <span class="api-method">POST</span>
  <span>[URL]/m-crm/api/customerfield/update-code</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

> Updates only the field code without modifying other data.  
> Default fields (`is_default = true`) cannot have their code changed.

**Body**

**Example request**

```json
{
  "customer_field_code": "birth_date",
  "customer_field_code_new": "date_of_birth"
}
```

| Parameter               | Type   | Required | Description                                                          |
| ----------------------- | ------ | -------- | -------------------------------------------------------------------- |
| customer_field_code     | String | Yes      | Field code                                                           |
| customer_field_code_new | String | Yes      | New code. Only contains letters/numbers/`_`/`-`, must be unique      |

**Response**

| Parameter | Type   | Description                              |
| --------- | ------ | ---------------------------------------- |
| error     | Int    | Error code (0: Success, non-zero: Error) |
| message   | String | Information                              |
| data      | Bool   | Execution status                         |

**Example response**

```json
{
  "error": 0,
  "message": "success",
  "data": true
}
```

---

### Delete Field

<div class="api-container">
  <span class="api-method">POST</span>
  <span>[URL]/m-crm/api/customerfield/delete</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

> System default fields (`is_default = true`) cannot be deleted.

**Body**

**Example request**

```json
{
  "customer_field_code": "birth_date"
}
```

**Response**

| Parameter | Type   | Description                              |
| --------- | ------ | ---------------------------------------- |
| error     | Int    | Error code (0: Success, non-zero: Error) |
| message   | String | Information                              |
| data      | Bool   | Execution status                         |

**Example response**

```json
{
  "error": 0,
  "message": "success",
  "data": true
}
```

---

## Field Options

### Option Types

| Type       | Description                                          |
| ---------- | ---------------------------------------------------- |
| `OPTION`   | Standard option                                      |
| `OPTGROUP` | Option group (only used for `SELECT` fields)         |

> Options belonging to an `OPTGROUP` have `customer_field_option_group_code` pointing to the parent group.

### Get Option List

<div class="api-container">
  <span class="api-method">GET</span>
  <span>[URL]/m-crm/api/customerfield/option/get-all</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Parameters**

| Parameter                        | Type   | Required | Description                                                      |
| -------------------------------- | ------ | -------- | ---------------------------------------------------------------- |
| customer_field_code              | String | Yes      | Field code                                                       |
| customer_field_option_group_code | String | No       | Filter by parent group (OPTGROUP). Leave empty = get all         |
| key                              | String | No       | Search by option name                                            |
| type                             | String | No       | Filter by type: `OPTION`, `OPTGROUP`. Leave empty = all          |
| page                             | Int    | No       | Page number                                                      |
| size                             | Int    | No       | Number of items per page                                         |

**Response**

| Parameter | Type         | Description                              |
| --------- | ------------ | ---------------------------------------- |
| error     | Int          | Error code (0: Success, non-zero: Error) |
| message   | String       | Information                              |
| data      | List[Object] | List of options                          |

**Example response**

```json
{
  "error": 0,
  "message": "success",
  "data": [
    {
      "create_at": 1718000000000,
      "code": "active",
      "customer_field_option_group_code": null,
      "number": 1,
      "name": "Active",
      "color": "#00AA00",
      "text_color": "#FFFFFF",
      "type": "OPTION"
    }
  ]
}
```

**Structure of each item in `data`**

| Parameter                        | Type    | Description                                         |
| -------------------------------- | ------- | --------------------------------------------------- |
| create_at                        | Long    | Creation time (Unix timestamp - ms)                 |
| code                             | String  | Option code (`customer_field_option_code`)          |
| customer_field_option_group_code | String? | Parent group code. `null` if it is a root option    |
| number                           | Long    | Display order                                       |
| name                             | String  | Display name                                        |
| color                            | String  | Background color (hex). Defaults to white           |
| text_color                       | String  | Text color (hex). Defaults to black                 |
| type                             | String  | `OPTION` or `OPTGROUP`                              |

---

### Count Options

<div class="api-container">
  <span class="api-method">GET</span>
  <span>[URL]/m-crm/api/customerfield/option/count-all</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Parameters**

| Parameter                        | Type   | Required | Description                                              |
| -------------------------------- | ------ | -------- | -------------------------------------------------------- |
| customer_field_code              | String | Yes      | Field code                                               |
| customer_field_option_group_code | String | No       | Filter by parent group (OPTGROUP). Leave empty = get all |
| key                              | String | No       | Search by option name                                    |
| type                             | String | No       | Filter by type: `OPTION`, `OPTGROUP`. Leave empty = all  |

**Response**

| Parameter | Type   | Description                              |
| --------- | ------ | ---------------------------------------- |
| error     | Int    | Error code (0: Success, non-zero: Error) |
| message   | String | Information                              |
| data      | Int    | Total count                              |

**Example response**

```json
{
  "error": 0,
  "message": "success",
  "data": 5
}
```

---

### Get Option Details

<div class="api-container">
  <span class="api-method">GET</span>
  <span>[URL]/m-crm/api/customerfield/option/get-detail</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Parameters**

| Parameter                  | Type   | Required | Description |
| -------------------------- | ------ | -------- | ----------- |
| customer_field_code        | String | Yes      | Field code  |
| customer_field_option_code | String | Yes      | Option code |

**Response**

| Parameter | Type   | Description                              |
| --------- | ------ | ---------------------------------------- |
| error     | Int    | Error code (0: Success, non-zero: Error) |
| message   | String | Information                              |
| data      | Object | Option details                           |

Returns a single object with the same structure as each item in `option/get-all`.

---

### Check Duplicate Option Code

<div class="api-container">
  <span class="api-method">GET</span>
  <span>[URL]/m-crm/api/customerfield/option/check-exist-code</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

> Option codes are unique across the entire field (regardless of OPTGROUP).

**Parameters**

| Parameter                  | Type   | Required | Description |
| -------------------------- | ------ | -------- | ----------- |
| customer_field_code        | String | Yes      | Field code  |
| customer_field_option_code | String | Yes      | Option code |

**Response**

| Parameter | Type   | Description                              |
| --------- | ------ | ---------------------------------------- |
| error     | Int    | Error code (0: Success, non-zero: Error) |
| message   | String | Information                              |
| data      | Bool   | Check result                             |

**Example response**

```json
{
  "error": 0,
  "message": "success",
  "data": false
}
```

| `data`  | Meaning                              |
| ------- | ------------------------------------ |
| `true`  | Code already exists                  |
| `false` | Code does not exist and is available |

---

### Create Option

<div class="api-container">
  <span class="api-method">POST</span>
  <span>[URL]/m-crm/api/customerfield/option/insert</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Body — Add standard OPTION**

**Example request**

```json
{
  "customer_field_option_code": "active",
  "customer_field_code": "status",
  "customer_field_option_group_code": null,
  "name": "Active",
  "color": "#00AA00",
  "text_color": "#FFFFFF",
  "type": "OPTION",
  "number": 1
}
```

**Body — Add OPTGROUP (parent group)**

**Example request**

```json
{
  "customer_field_option_code": "group_vip",
  "customer_field_code": "customer_tier",
  "customer_field_option_group_code": null,
  "name": "VIP Group",
  "color": "#FFD700",
  "text_color": "#000000",
  "type": "OPTGROUP",
  "number": 1
}
```

**Body — Add OPTION under OPTGROUP**

**Example request**

```json
{
  "customer_field_option_code": "vip_gold",
  "customer_field_code": "customer_tier",
  "customer_field_option_group_code": "group_vip",
  "name": "Gold",
  "color": "#FFD700",
  "text_color": "#000000",
  "type": "OPTION",
  "number": 1
}
```

| Parameter                        | Type    | Required | Description                                                              |
| -------------------------------- | ------- | -------- | ------------------------------------------------------------------------ |
| customer_field_option_code       | String  | Yes      | Option code. Only contains letters/numbers/`_`/`-`, unique within field  |
| customer_field_code              | String  | Yes      | Field code                                                               |
| customer_field_option_group_code | String? | No       | Parent group code (OPTGROUP). `null` if it is a root option              |
| name                             | String  | Yes      | Display name                                                             |
| color                            | String  | Yes      | Background color (hex). Defaults to white                                |
| text_color                       | String  | Yes      | Text color (hex). Defaults to black                                      |
| type                             | String  | Yes      | `OPTION` or `OPTGROUP`                                                   |
| number                           | Int     | No       | Display order                                                            |

> **Note:** `OPTGROUP` can only be used with fields of type `SELECT`.

**Response**

| Parameter | Type   | Description                              |
| --------- | ------ | ---------------------------------------- |
| error     | Int    | Error code (0: Success, non-zero: Error) |
| message   | String | Information                              |
| data      | String | Newly created option code                |

**Example response**

```json
{
  "error": 0,
  "message": "success",
  "data": "active"
}
```

`data` returns the newly created `customer_field_option_code`.

---

### Update Option

<div class="api-container">
  <span class="api-method">POST</span>
  <span>[URL]/m-crm/api/customerfield/option/update</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

> `type` and `customer_field_option_code` cannot be changed via this API. Use `option/update-code` to change the code.

**Body**

**Example request**

```json
{
  "customer_field_option_code": "active",
  "customer_field_code": "status",
  "name": "Active",
  "color": "#00CC00",
  "text_color": "#FFFFFF",
  "number": 1
}
```

| Parameter                  | Type   | Required | Description                                |
| -------------------------- | ------ | -------- | ------------------------------------------ |
| customer_field_option_code | String | Yes      | Option code                                |
| customer_field_code        | String | Yes      | Field code                                 |
| name                       | String | Yes      | New name                                   |
| color                      | String | Yes      | New background color (hex). Defaults white |
| text_color                 | String |          | New text color (hex). Defaults black       |
| number                     | Int    | No       | New display order                          |

**Response**

| Parameter | Type   | Description                              |
| --------- | ------ | ---------------------------------------- |
| error     | Int    | Error code (0: Success, non-zero: Error) |
| message   | String | Information                              |
| data      | String | Updated option code                      |

**Example response**

```json
{
  "error": 0,
  "message": "success",
  "data": "active"
}
```

### Update Option Code

<div class="api-container">
  <span class="api-method">POST</span>
  <span>[URL]/m-crm/api/customerfield/option/update-code</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Body**

**Example request**

```json
{
  "customer_field_code": "status",
  "customer_field_option_code": "active",
  "customer_field_option_code_new": "status_active"
}
```

| Parameter                      | Type   | Required | Description                                                               |
| ------------------------------ | ------ | -------- | ------------------------------------------------------------------------- |
| customer_field_code            | String | Yes      | Field code                                                                |
| customer_field_option_code     | String | Yes      | Option code                                                               |
| customer_field_option_code_new | String | Yes      | New option code. Only contains letters/numbers/`_`/`-`, unique in field   |

**Response**

| Parameter | Type   | Description                              |
| --------- | ------ | ---------------------------------------- |
| error     | Int    | Error code (0: Success, non-zero: Error) |
| message   | String | Information                              |
| data      | Bool   | Execution status                         |

**Example response**

```json
{
  "error": 0,
  "message": "success",
  "data": true
}
```

---

### Delete Option

<div class="api-container">
  <span class="api-method">POST</span>
  <span>[URL]/m-crm/api/customerfield/option/delete</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Body**

**Example request**

```json
{
  "customer_field_code": "status",
  "customer_field_option_code": "active"
}
```

| Parameter                  | Type   | Required | Description |
| -------------------------- | ------ | -------- | ----------- |
| customer_field_code        | String | Yes      | Field code  |
| customer_field_option_code | String | Yes      | Option code |

**Response**

| Parameter | Type   | Description                              |
| --------- | ------ | ---------------------------------------- |
| error     | Int    | Error code (0: Success, non-zero: Error) |
| message   | String | Information                              |
| data      | Bool   | Execution status                         |

**Example response**

```json
{
  "error": 0,
  "message": "success",
  "data": true
}
```
