---
outline: deep
---

# Members in Group

APIs for adding and removing members in a member group.

## Add Members to Group

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/groupmember/member/add</span>
</div>

**Header**

| Parameter     | Value                 |
| ------------- | --------------------- |
| Authorization | Bearer `access_token` |

**Body**

| Parameter    | Type         | Description                                                  |
| ------------ | ------------ | ------------------------------------------------------------ |
| vbot_id      | String       | VBotID                                                       |
| project_code | String       | Group code                                                   |
| group_no     | String       | Member group code                                            |
| member_no    | List[String] | List of member codes (each code alphanumeric only: a-zA-Z0-9) |

**Example request**

```json
{
  "vbot_id": "sample string 1",
  "project_code": "sample string 2",
  "group_no": "sample string 3",
  "member_no": ["sample string 1", "sample string 2"]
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

## Remove Members from Group

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/groupmember/member/delete</span>
</div>

**Header**

| Parameter     | Value                 |
| ------------- | --------------------- |
| Authorization | Bearer `access_token` |

**Body**

| Parameter    | Type         | Description                                                  |
| ------------ | ------------ | ------------------------------------------------------------ |
| vbot_id      | String       | VBotID                                                       |
| project_code | String       | Group code                                                   |
| group_no     | String       | Member group code                                            |
| member_no    | List[String] | List of member codes (each code alphanumeric only: a-zA-Z0-9) |

**Example request**

```json
{
  "vbot_id": "sample string 1",
  "project_code": "sample string 2",
  "group_no": "sample string 3",
  "member_no": ["sample string 1", "sample string 2"]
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
