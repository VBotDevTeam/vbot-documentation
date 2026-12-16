---
outline: deep
---

# Customer Management

Customer management APIs.

## Default Fields

Every customer always has the following default fields (cannot be deleted):

| Field         | Name          | Description                                                                                                       |
| ------------- | ------------- | ----------------------------------------------------------------------------------------------------------------- |
| name          | Customer Name | Required                                                                                                          |
| customer_code | Customer Code | Required, unique, only contains letters/numbers/`_`/`-`                                                           |
| phone         | Phone Number  | —                                                                                                                 |
| member_no     | Manager       | Member code. <br/> Go to **Group Settings** -> **Members**, check the `Member Code` column to get the member code |

In addition, there are user-created custom fields (see [Custom Fields](./customer-field.md)).

## Get Customer List

<div class="api-container">
  <span class="api-method">POST</span>
  <span>[URL]/m-crm/api/customer/get-all</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Body**

| Parameter    | Type  | Required | Description                        |
| ------------ | ----- | -------- | ---------------------------------- |
| page         | Int   | No       | Page number                        |
| size         | Int   | No       | Number of items per page           |
| field_search | Array | No       | List of filters by each field      |

**Structure of each `field_search` item:**

| Parameter           | Type   | Description                                                                                    |
| ------------------- | ------ | ---------------------------------------------------------------------------------------------- |
| customer_field_code | String | Field code                                                                                     |
| value               | String | Filter value                                                                                   |
| type                | String | Comparison type: `EQUAL`, `CONTAIN`, `RANGER`                                                  |
| is_search           | Bool   | `true` = apply filter, `false` = only include that field's data in the response without filter |

**Comparison types (`type`):**

| Value     | Applicable Field Types | Description                            |
| --------- | ---------------------- | -------------------------------------- |
| `EQUAL`   | All                    | Exact match                            |
| `CONTAIN` | `STRING`               | Substring search                       |
| `RANGER`  | `NUMBER`, `DATE`       | Value range, `value` = `min \| max`    |

**Special field `create_at`:** Filter customers by creation date range; `value` format is `dd/MM/yyyy|dd/MM/yyyy` (from|to), and `type` must be `RANGER`.

> **Note:** Fields with type `TEXT` cannot be searched.

**Example request**

```json
{
  "page": 1,
  "size": 10,
  "field_search": [
    {
      "customer_field_code": "name",
      "value": "Nguyen",
      "type": "CONTAIN",
      "is_search": true
    },
    {
      "customer_field_code": "create_at",
      "value": "01/01/2026|31/12/2026",
      "type": "RANGER",
      "is_search": true
    },
    {
      "customer_field_code": "customer_code",
      "value": "",
      "type": "",
      "is_search": false
    }
  ]
}
```

**Response**

| Parameter | Type         | Description                              |
| --------- | ------------ | ---------------------------------------- |
| error     | Int          | Error code (0: Success, non-zero: Error) |
| message   | String       | Information                              |
| data      | List[Object] | Customer list                            |

**Structure of each item in `data`**

| Field                               | Type   | Description                                              |
| ----------------------------------- | ------ | -------------------------------------------------------- |
| create_at                           | Long   | Creation time (Unix timestamp - ms)                      |
| customer_field_items                | Array  | List of fields and their values                          |
| customer_field_items[].code         | String | Field code                                               |
| customer_field_items[].name         | String | Field name                                               |
| customer_field_items[].type         | String | Field type                                               |
| customer_field_items[].value        | String | Value (for non-option fields)                            |
| customer_field_items[].number       | Long   | Sort order                                               |
| customer_field_items[].value_option | Array  | List of selected options (for SELECT/CHECKBOX/RADIO)     |

---

**Example response**

```json
{
  "error": 0,
  "message": "success",
  "data": [
    {
      "create_at": 1718000000000,
      "customer_field_items": [
        {
          "code": "name",
          "name": "Customer Name",
          "type": "STRING",
          "value": "Nguyen Van A",
          "number": 1,
          "value_option": null
        },
        {
          "code": "status",
          "name": "Status",
          "type": "SELECT",
          "value": null,
          "number": 2,
          "value_option": [
            {
              "code": "active",
              "color": "#00FF00",
              "text_color": "#FFFFFF",
              "number": 1,
              "value": "Active"
            }
          ]
        }
      ]
    }
  ]
}
```

## Count Customers

<div class="api-container">
  <span class="api-method">POST</span>
  <span>[URL]/m-crm/api/customer/count-all</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Body**

| Parameter    | Type  | Required | Description                 |
| ------------ | ----- | -------- | --------------------------- |
| field_search | Array | No       | List of filters by field    |

**Structure of each `field_search` item:**

| Parameter           | Type   | Description                                   |
| ------------------- | ------ | --------------------------------------------- |
| customer_field_code | String | Field code                                    |
| value               | String | Filter value                                  |
| type                | String | Comparison type: `EQUAL`, `CONTAIN`, `RANGER` |
| is_search           | Bool   | `true` = apply filter, `false` = ignore       |

**Example request**

```json
{
  "field_search": [
    {
      "customer_field_code": "name",
      "value": "Nguyen",
      "type": "CONTAIN",
      "is_search": true
    }
  ]
}
```

**Response**

| Parameter | Type   | Description                              |
| --------- | ------ | ---------------------------------------- |
| error     | Int    | Error code (0: Success, non-zero: Error) |
| message   | String | Information                              |
| data      | Int    | Number of customers                      |

---

**Example response**

```json
{
  "error": 0,
  "message": "success",
  "data": 125
}
```

## Get Customer Details

<div class="api-container">
  <span class="api-method">GET</span>
  <span>[URL]/m-crm/api/customer/get-detail</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Parameters**

| Parameter     | Type   | Required | Description                                                                                                                   |
| ------------- | ------ | -------- | ----------------------------------------------------------------------------------------------------------------------------- |
| customer_code | String | No       | Customer code. **Leave empty** → returns a template form (structure of all fields without values). Used to render input form. |

**Response**

| Parameter | Type   | Description                              |
| --------- | ------ | ---------------------------------------- |
| error     | Int    | Error code (0: Success, non-zero: Error) |
| message   | String | Information                              |
| data      | Object | Customer details                         |

**Note on `value_options` in `data.fields`:**

- For option-based fields (SELECT/CHECKBOX/RADIO): returns a list of all options, `is_select: true` = currently selected option
- For other fields: empty array

---

**Example response**

```json
{
  "error": 0,
  "message": "success",
  "data": {
    "customer_code": "KH001",
    "fields": [
      {
        "code": "name",
        "name": "Customer Name",
        "type": "STRING",
        "color": "",
        "text_color": "",
        "is_required": true,
        "value": "Nguyen Van A",
        "number": 1,
        "is_unique": false,
        "value_options": []
      },
      {
        "code": "status",
        "name": "Status",
        "type": "SELECT",
        "color": "#EEEEEE",
        "text_color": "#000000",
        "is_required": false,
        "value": "",
        "number": 2,
        "is_unique": false,
        "value_options": [
          {
            "code": "active",
            "is_select": true,
            "name": "Active",
            "color": "#00FF00",
            "text_color": "#FFFFFF",
            "number": 1,
            "type": "OPTION",
            "customer_field_option_code": "active"
          },
          {
            "code": "inactive",
            "is_select": false,
            "name": "Inactive",
            "color": "#FF0000",
            "text_color": "#FFFFFF",
            "number": 2,
            "type": "OPTION",
            "customer_field_option_code": "inactive"
          }
        ]
      }
    ]
  }
}
```

## Check Duplicate Customer Field Value

<div class="api-container">
  <span class="api-method">GET</span>
  <span>[URL]/m-crm/api/customer/check-exist-field-value</span>
</div>

> Only applies to fields with `is_unique = true`.

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Parameters**

| Parameter           | Type   | Required | Description                                                                                                                |
| ------------------- | ------ | -------- | -------------------------------------------------------------------------------------------------------------------------- |
| customer_field_code | String | Yes      | Field code                                                                                                                 |
| value               | String | Yes      | Value to check                                                                                                             |
| customer_code       | String | No       | Leave empty when checking for a new customer. Pass the `customer_code` of the customer being edited to avoid self-conflict |

**Response**

| Parameter | Type   | Description                              |
| --------- | ------ | ---------------------------------------- |
| error     | Int    | Error code (0: Success, non-zero: Error) |
| message   | String | Information                              |
| data      | Bool   | Check result                             |

**Meaning of `data`**

| `data`  | Meaning                                          |
| ------- | ------------------------------------------------ |
| `true`  | Value already exists (duplicate)                 |
| `false` | Not a duplicate, or the field is not unique      |

---

**Example response**

```json
{
  "error": 0,
  "message": "success",
  "data": false
}
```

## Create Customer

<div class="api-container">
  <span class="api-method">POST</span>
  <span>[URL]/m-crm/api/customer/insert</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Body**

| Parameter | Type   | Description                                                                        |
| --------- | ------ | ---------------------------------------------------------------------------------- |
| fields    | Object | Key-value object containing customer data where each key is `customer_field_code`  |

**Special keys in `fields`:**

| Key           | Required     | Description                                                              |
| ------------- | ------------ | ------------------------------------------------------------------------ |
| customer_code | **Required** | Customer code. Unique within the project. Only contains letters, digits, `_`, `-` |
| member_no     | No           | Manager member code                                                      |

**Value format by field type (See also [Field Types](./customer-field.md#field-types)):**

| Type                          | Format                                            |
| ----------------------------- | ------------------------------------------------- |
| `STRING`, `PHONE`, `TEXT`     | Text string                                       |
| `NUMBER`                      | Number (e.g., `"1500000"`)                        |
| `DATE`                        | `dd/MM/yyyy`                                      |
| `SELECT`, `RADIO`, `CHECKBOX` | `customer_field_option_code` of the chosen option |

**Example request**

```json
{
  "fields": {
    "customer_code": "KH001",
    "name": "Nguyen Van A",
    "phone": "0901234567",
    "member_no": "MEM01",
    "birth_date": "15/06/1990",
    "status": "active"
  }
}
```

**Response**

| Parameter | Type   | Description                              |
| --------- | ------ | ---------------------------------------- |
| error     | Int    | Error code (0: Success, non-zero: Error) |
| message   | String | Information                              |
| data      | Bool   | Execution status                         |

---

**Example response**

```json
{
  "error": 0,
  "message": "success",
  "data": true
}
```

## Update Customer

<div class="api-container">
  <span class="api-method">POST</span>
  <span>[URL]/m-crm/api/customer/update</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

> Only updates fields present in `fields`. Fields omitted from the request retain their current values.

**Body**

| Parameter     | Type   | Required | Description      |
| ------------- | ------ | -------- | ---------------- |
| customer_code | String | Yes      | Customer code    |
| fields        | Object | Yes      | Fields to update |

**Special keys in `fields`:**

| Key           | Description                                                                   |
| ------------- | ----------------------------------------------------------------------------- |
| customer_code | Customer code. The new code must be unique, letters/numbers/`_`/`-` only      |
| member_no     | Manager member code. Pass an empty string `""` to remove the manager          |

**Example request**

```json
{
  "customer_code": "KH001",
  "fields": {
    "name": "Nguyen Van B",
    "customer_code": "KH001_NEW",
    "member_no": "MEM02"
  }
}
```

**Response**

| Parameter | Type   | Description                              |
| --------- | ------ | ---------------------------------------- |
| error     | Int    | Error code (0: Success, non-zero: Error) |
| message   | String | Information                              |
| data      | Bool   | Execution status                         |

---

**Example response**

```json
{
  "error": 0,
  "message": "success",
  "data": true
}
```

## Delete Customer

<div class="api-container">
  <span class="api-method">POST</span>
  <span>[URL]/m-crm/api/customer/delete</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Body**

| Parameter     | Type   | Required | Description              |
| ------------- | ------ | -------- | ------------------------ |
| customer_code | String | Yes      | Customer code to delete  |

**Example request**

```json
{
  "customer_code": "KH001"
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
