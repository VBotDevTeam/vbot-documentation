---
outline: deep
---

# Call SDK Members

VBot provides an Open API to place automated VoIP calls directly to member accounts (VBot or SDK).

::: tip Problem & Solution

- **Problem**: Deliver urgent alerts to customers effectively without being missed like standard push notifications.
- **Solution**: Integrate the Open API to place VoIP calls directly to the customer's SDK account, supporting customizable display names and call metadata.
  :::

## Business Flow Diagrams

### Backend Sequence Flow

![Backend Sequence Flow](/CampainCall/LuongBackend.png)

### Customer SDK Use Case

![Customer SDK Use Case](/CampainCall/LuongKhachHang.png)

When a partner's system triggers an alert call via the VBot Open API, all customer SDK accounts specified in `member_infos` will receive the call. The audio content played depends on the selected **call template**. The call details displayed on the customer's device (display name, call duration) come from the parameters passed by the partner when creating the call.

## Backend Integration Workflow

### Create Account & Get SDK Token

Your backend calls the API to create or retrieve a JWT token authorizing the SDK Client with a `member_no`. For new staff/customer accounts that do not yet exist in the system (`member_no` does not exist), the system automatically provisions the member.

**API details are documented in**: See [Create Account & Get SDK Token (One-Step Provisioning)](/en/open-api/v3/member-sdk#create-account-get-sdk-token-one-step-provisioning).

### Retrieve SDK Account Information

After successfully creating the SDK account, your backend calls the API to fetch the account details and stores `member_no` in your database for the next call-creation step.

**API details are documented in**: See [Get Member by Code](/en/open-api/v3/member#get-member-by-code).

### Place Automated Calls to SDK Accounts

To initiate an alert call directly to SDK accounts, your backend calls the API below:

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/m-auto-call/api/call/create-list-member</span>
</div>

**Header**

| Parameter    | Value              | Required |
| :----------- | :----------------- | :------- |
| Content-Type | `application/json` | Yes      |
| X-API-Key    | `token-open-api`   | Yes      |

**Body Request**

| Parameter                         | Type   | Required | Description                                                                                 |
| :-------------------------------- | :----- | :------- | :------------------------------------------------------------------------------------------ |
| `template_code`                   | String | Yes      | Call script template code.                                                                  |
| `member_infos`                    | Array  | Yes      | List of members to receive the call (maximum 5 members).                                    |
| `display_name`                    | String | No       | Display name shown on the customer app during the autocall (**must not contain spaces**).   |
| `type`                            | String | No       | Call type; pass the string `"MEMBER"` (auto-detected by the called endpoint by default).    |
| `max_time`                        | Int    | No       | Maximum call duration (seconds). Default: `-1` (unlimited).                                 |
| `max_waiting_time`                | Int    | No       | Maximum time waiting for the customer to answer (seconds). Default: `30`.                   |
| `member_infos[].member_no`        | String | Yes      | Internal extension / SDK member code (alphanumeric only: a-zA-Z0-9).                        |
| `member_infos[].external_call_id` | String | No       | Partner-side call identifier (used for mapping when querying CDR).                          |
| `member_infos[].name`             | String | No       | Member name.                                                                                |
| `member_infos[].datas`            | Object | No       | Variable replacement data for the script (keys are `cfkey` from custom field).              |

<div class="note">
<strong>Notes:</strong>
<ul>
  <li>Maximum of <strong>5 members</strong> per request (counted after deduplicating by the <code>member_no</code> field).</li>
  <li>The system <strong>automatically removes duplicate members</strong> (keeping the first occurrence).</li>
  <li>Maximum length of <code>external_call_id</code>: <strong>32 characters</strong>, using only lowercase letters (<code>a</code>–<code>z</code>) and digits (<code>0</code>–<code>9</code>); must <strong>not</strong> contain special characters, uppercase letters, or spaces.</li>
</ul>
</div>

**Example Request**

```json
{
  "display_name": "CanhBaoKhanCap",
  "type": "MEMBER",
  "template_code": "TMP_26070909305271137",
  "max_time": 120,
  "max_waiting_time": 30,
  "member_infos": [
    {
      "external_call_id": "extcall001",
      "member_no": "agent001",
      "name": "Nguyễn Văn A",
      "datas": {
        "order_content": "Thông báo đơn hàng bị hủy",
        "order_cod": "150000"
      }
    }
  ]
}
```

**Response**

| Parameter   | Type    | Description                           |
| :---------- | :------ | :------------------------------------ |
| `status`    | Int     | HTTP status code (`200`, `500`)       |
| `msg`       | String  | Response message                      |
| `errorCode` | Int     | Business error code                   |
| `data`      | Boolean | Call creation result (`true`/`false`) |

**Example Response**

Success:

```json
{
  "status": 200,
  "msg": "Success",
  "errorCode": 0,
  "data": true
}
```

Error (`member_infos` is null):

```json
{
  "status": 500,
  "msg": "memberInfos is null",
  "errorCode": -1,
  "data": false
}
```

Error (exceeds 5 members):

```json
{
  "status": 500,
  "msg": "error",
  "errorCode": 403,
  "data": null
}
```

**Error Codes**

| errorCode | status | Description                                          |
| --------- | ------ | ---------------------------------------------------- |
| `0`       | `200`  | Success                                              |
| `-1`      | `500`  | `member_infos` is `null`                             |
| `403`     | `500`  | Exceeds the limit of 5 members (after deduplication) |
| `500`     | `500`  | System error                                         |

### Related Supporting APIs

The APIs needed to retrieve prerequisite data before placing a call are available in this documentation:

1. **Get Member List & `member_no`**:  
   See [Get Member List](/en/open-api/v3/member#get-member-list).
2. **Get Call Template List & `template_code`**:
   Retrieve the list of call script templates and each template's code (returned in the `code` field). Each automated call uses 1 template, corresponding to 1 `template_code` passed in the request.
   See [Get Call Template List](/en/open-api/v3/campaign-template#get-call-template-list).

3. **Get Custom Fields in Template (`datas`)**:  
   For templates that contain custom fields, call this API to retrieve the variables in that template (fetch the custom field list immediately after selecting a template). Those variables and their values are passed into `datas` (keyed by `cfkey`) inside `member_infos` when creating the automated call.
   See [Get Custom Fields in Template](/en/open-api/v3/campaign-call#get-custom-fields-in-template).

## Receiving Webhook Events After Call Completion

For every automated call to a customer, once the call ends, VBot automatically sends a Webhook event to your pre-configured URL.

The delivered event payloads include:

- [`AUTO_CALL_COMPLETE`](/en/open-api/v3/webhooks#auto-call-complete): Full bundle containing call information, recording, and AI-extracted data.
- [`AUTO_CALL_AI_EXTRACTION`](/en/open-api/v3/webhooks#auto-call-ai-extraction): Payload containing customer response data extracted by AI.
- [`AUTO_CALL_RECORDING`](/en/open-api/v3/webhooks#auto-call-recording): Payload containing the call recording download URL.

**For Webhook configuration details and payload schemas**: See [Webhooks - Auto Call Events](/en/open-api/v3/webhooks#auto-call-complete) and [Autocall Logs](/en/open-api/v3/campaign-cdr).
