---
outline: deep
---

# Action Timeline

View the activity history related to a customer (calls, profile updates, notes, etc.).

## Action Types

Each event has 2 classification fields:

| Field    | Description            |
| -------- | ---------------------- |
| type     | Parent event group     |
| type_sub | Detailed event type    |

**Value table:**

| type           | type_sub                 | Description                |
| -------------- | ------------------------ | -------------------------- |
| `CUSTOMER`     | `CUSTOMER_CREATE`        | Create customer            |
|                | `CUSTOMER_UPDATE`        | Update customer details    |
| `NOTE`         | `NOTE_INSERT`            | Create note                |
|                | `NOTE_UPDATE`            | Edit note                  |
|                | `NOTE_DELETE`            | Delete note                |
| `HISTORY_CALL` | `HISTORY_CALL_IN`        | Incoming call              |
|                | `HISTORY_CALL_OUT`       | Outgoing call              |
|                | `HISTORY_MISS_CALL`      | Missed call                |
| `TICKET`       | `NEW_TICKET`             | Create new ticket          |
|                | `REOPEN_TICKET`          | Reopen ticket              |
|                | `UPDATE_STATUS_TICKET`   | Update status              |
|                | `UPDATE_ASSIGNEE_TICKET` | Change assignee            |
| `TODO`         | `NEW_TODO`               | Create new todo            |
|                | `REOPEN_TODO`            | Reopen todo                |
|                | `UPDATE_STATUS_TODO`     | Update status              |
|                | `UPDATE_ASSIGNEE_TODO`   | Change assignee            |

## Get Action Timeline List

<div class="api-container">
  <span class="api-method">GET</span>
  <span>[URL]/m-crm/api/ActionTimeline/get-all</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Parameters**

| Parameter     | Type   | Required | Description                                                               |
| ------------- | ------ | -------- | ------------------------------------------------------------------------- |
| customer_code | String | Yes      | Customer code                                                             |
| type          | String | No       | Filter by type. [See the table above](#action-types). Default `ALL` = all |
| from          | Long   | No       | Filter from date (Unix timestamp - ms). `-1` = not applied                |
| to            | Long   | No       | Filter to date (Unix timestamp - ms). `-1` = not applied                  |
| page          | Int    | No       | Page number                                                               |
| size          | Int    | No       | Number of items per page                                                  |

> Results are sorted by time **newest first**.

**Filtering by `type`:**

- Pass `CUSTOMER`, `NOTE`, `HISTORY_CALL`, `TICKET`, or `TODO` → retrieves all events in that group
- Omit or pass `ALL` → retrieves all events

**Response**

| Parameter | Type         | Description                              |
| --------- | ------------ | ---------------------------------------- |
| error     | Int          | Error code (0: Success, non-zero: Error) |
| message   | String       | Information                              |
| data      | List[Object] | List of interactions                     |

**Example response**

```json
{
  "error": 0,
  "message": "success",
  "data": [
    {
      "create_at": 1718100000000,
      "member_no": "MEM01",
      "type": "CUSTOMER",
      "type_sub": "CUSTOMER_UPDATE",
      "content": "Updated customer details",
      "customer_code": "KH001"
    },
    {
      "create_at": 1718050000000,
      "member_no": "MEM02",
      "type": "HISTORY_CALL",
      "type_sub": "HISTORY_CALL_IN",
      "content": "",
      "customer_code": "KH001"
    }
  ]
}
```

**Structure of each item in `data`**

| Parameter     | Type   | Description                         |
| ------------- | ------ | ----------------------------------- |
| create_at     | Long   | Event time (Unix timestamp - ms)    |
| member_no     | String | Member code                         |
| type          | String | Parent event group                  |
| type_sub      | String | Detailed event type                 |
| content       | String | Action description                  |
| customer_code | String | Customer code                       |

---

## Count Actions

<div class="api-container">
  <span class="api-method">GET</span>
  <span>[URL]/m-crm/api/ActionTimeline/count-all</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Parameters**

| Parameter     | Type   | Required | Description                                                               |
| ------------- | ------ | -------- | ------------------------------------------------------------------------- |
| customer_code | String | Yes      | Customer code                                                             |
| type          | String | No       | Filter by type. [See the table above](#action-types). Default `ALL` = all |
| from          | Long   | No       | Filter from date (Unix timestamp - ms). `-1` = not applied                |
| to            | Long   | No       | Filter to date (Unix timestamp - ms). `-1` = not applied                  |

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
  "data": 42
}
```
