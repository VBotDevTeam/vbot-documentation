---
outline: deep
---

# Call History

APIs for managing call history.

## Get Call History List

<div class="api-container">
  <span class="api-method method-get">GET</span>
  <span>[URL]/api/crm/historycall/getAll?vbot_id={vbot_id}&project_code={project_code}&phone={phone}&page={page}&size={size}</span>
</div>

**Header**

| Parameter     | Value                 |
| ------------- | --------------------- |
| Authorization | Bearer `access_token` |

**Parameters**

| Parameter    | Type   | Description    |
| ------------ | ------ | -------------- |
| vbot_id      | String | VBotID         |
| project_code | String | Group code     |
| phone        | String | Phone number   |
| page         | Int    | Page number    |
| size         | Int    | Items per page |

**Response**

| Parameter | Type   | Description                              |
| --------- | ------ | ---------------------------------------- |
| error     | Int    | Error code (0: Success, non-zero: Error) |
| message   | String | Information                              |
| data      | Object | Call history list                        |

**`disposition` Values**

| Value           | Description               |
| --------------- | ------------------------- |
| misscall        | Missed call               |
| answer          | Answered                  |
| busy            | Busy                      |
| noanswer        | No answer                 |
| cancel          | Call cancelled            |
| congestion      | Network error             |
| chanunavail     | Unreachable               |
| dontcall        | Rejected by recipient     |
| torture         | Network error             |
| invalidargs     | Invalid parameters        |
| someoneanswered | Answered by someone else  |
| logout          | Logged out                |
| botivr          | CallBot                   |
| more            | No answer                 |

**Example response**

```json
{
  "error": 0,
  "message": "success",
  "data": [
    {
      "hotline_number": "sample string 1",
      "date_create": "02/27/2026 14:33:47",
      "caller": [
        {
          "phone": "sample string 1",
          "vbot_id": "sample string 2",
          "date_create": "02/27/2026 14:33:47",
          "disposition": "sample string 4",
          "time_call": "sample string 5",
          "postage": 6.1,
          "duration_call": 7,
          "source": "sample string 8",
          "member_no": "sample string 9"
        }
      ],
      "callee": [
        {
          "phone": "sample string 1",
          "vbot_id": "sample string 2",
          "date_create": "02/27/2026 14:33:47",
          "disposition": "sample string 4",
          "time_call": "sample string 5",
          "postage": 6.1,
          "duration_call": 7,
          "source": "sample string 8",
          "member_no": "sample string 9"
        }
      ],
      "time_call": "sample string 3",
      "duration_call": "sample string 4",
      "type_call": "sample string 5",
      "group_id": "sample string 6",
      "disposition": "sample string 7",
      "record_file": ["sample string 1", "sample string 2"],
      "external_call_id": "sample string 8"
    }
  ]
}
```

---

## Get Call History List by Date Range

<div class="api-container">
  <span class="api-method method-get">GET</span>
  <span>[URL]/api/crm/historycall/getAll?vbot_id={vbot_id}&project_code={project_code}&from={from}&to={to}&phone={phone}&page={page}&size={size}</span>
</div>

**Header**

| Parameter     | Value                 |
| ------------- | --------------------- |
| Authorization | Bearer `access_token` |

**Parameters**

| Parameter    | Type   | Description    |
| ------------ | ------ | -------------- |
| vbot_id      | String | VBotID         |
| project_code | String | Group code     |
| from         | Int    | From date      |
| to           | Int    | To date        |
| phone        | String | Phone number   |
| page         | Int    | Page number    |
| size         | Int    | Items per page |

**Response**

| Parameter | Type   | Description                              |
| --------- | ------ | ---------------------------------------- |
| error     | Int    | Error code (0: Success, non-zero: Error) |
| message   | String | Information                              |

**`disposition` Values**

| Value           | Description               |
| --------------- | ------------------------- |
| misscall        | Missed call               |
| answer          | Answered                  |
| busy            | Busy                      |
| noanswer        | No answer                 |
| cancel          | Call cancelled            |
| congestion      | Network error             |
| chanunavail     | Unreachable               |
| dontcall        | Rejected by recipient     |
| torture         | Network error             |
| invalidargs     | Invalid parameters        |
| someoneanswered | Answered by someone else  |
| logout          | Logged out                |
| botivr          | CallBot                   |
| more            | No answer                 |

**Example response**

```json
{
  "error": 0,
  "message": "success",
  "data": [
    {
      "hotline_number": "sample string 1",
      "date_create": "02/27/2026 14:33:47",
      "caller": [
        {
          "phone": "sample string 1",
          "vbot_id": "sample string 2",
          "date_create": "02/27/2026 14:33:47",
          "disposition": "sample string 4",
          "time_call": "sample string 5",
          "postage": 6.1,
          "duration_call": 7,
          "source": "sample string 8",
          "member_no": "sample string 9"
        }
      ],
      "callee": [
        {
          "phone": "sample string 1",
          "vbot_id": "sample string 2",
          "date_create": "02/27/2026 14:33:47",
          "disposition": "sample string 4",
          "time_call": "sample string 5",
          "postage": 6.1,
          "duration_call": 7,
          "source": "sample string 8",
          "member_no": "sample string 9"
        }
      ],
      "time_call": "sample string 3",
      "duration_call": "sample string 4",
      "type_call": "sample string 5",
      "group_id": "sample string 6",
      "disposition": "sample string 7",
      "record_file": ["sample string 1", "sample string 2"],
      "external_call_id": "sample string 8"
    }
  ]
}
```

---

## Count Calls

<div class="api-container">
  <span class="api-method method-get">GET</span>
  <span>[URL]/api/crm/historycall/countAll?vbot_id={vbot_id}&project_code={project_code}&phone={phone}</span>
</div>

**Header**

| Parameter     | Value                 |
| ------------- | --------------------- |
| Authorization | Bearer `access_token` |

**Parameters**

| Parameter    | Type   | Description  |
| ------------ | ------ | ------------ |
| vbot_id      | String | VBotID       |
| project_code | String | Group code   |
| phone        | String | Phone number |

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

## Count Calls by Date Range

<div class="api-container">
  <span class="api-method method-get">GET</span>
  <span>[URL]/api/crm/historycall/countAll?vbot_id={vbot_id}&project_code={project_code}&from={from}&to={to}&phone={phone}</span>
</div>

**Header**

| Parameter     | Value                 |
| ------------- | --------------------- |
| Authorization | Bearer `access_token` |

**Parameters**

| Parameter    | Type   | Description  |
| ------------ | ------ | ------------ |
| vbot_id      | String | VBotID       |
| project_code | String | Group code   |
| from         | Int    | From date    |
| to           | Int    | To date      |
| phone        | String | Phone number |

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

## Get Call Recording File

<div class="api-container">
  <span class="api-method method-get">GET</span>
  <span>[URL]/api/crm/historycall/record/{trans_id}</span>
</div>

**Header**

| Parameter     | Value                 |
| ------------- | --------------------- |
| Authorization | Bearer `access_token` |

**Parameters**

| Parameter | Type   | Description    |
| --------- | ------ | -------------- |
| trans_id  | String | Transaction ID |

**Response**

---
