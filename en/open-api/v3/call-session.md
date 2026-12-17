---
outline: deep
---

# Call Sessions (Call Session)

Call Session API - Allows the partner's backend to create a session ID mapped to a customer's phone number, so an SDK user can place a call **without knowing the customer's actual phone number**.

## Why Use Call Session?

Previously, when using the VBot SDK to call a customer, you had to pass the customer's phone number directly into the SDK:

```javascript
client.invite("0901234567", hotlineNumber);
```

With **Call Session**, the flow becomes:

```javascript
client.invite(sessionId, hotlineNumber);
```

## Integration Flow

```
┌──────────────────┐      ┌───────────────────┐      ┌──────────────┐
│  Partner Backend │      │  VBot Open API    │      │  SDK (User)  │
└────────┬─────────┘      └────────┬──────────┘      └───────┬──────┘
         │                         │                         │
         │  1. POST /api/call-sessions                       │
         │    { phone_number: "0901234567" }                 │
         │ ───────────────────────►│                         │
         │                         │                         │
         │  2. Return session_id   │                         │
         │ ◄───────────────────────│                         │
         │                         │                         │
         │  3. Send session_id to user (no phone number)     │
         │ ─────────────────────────────────────────────────►│
         │                         │                         │
         │                         │  4. client.invite(      │
         │                         │     sessionId,          │
         │                         │     hotlineNumber)      │
         │                         │ ◄───────────────────────│
         │                         │                         │
         │                         │  5. VBot maps           │
         │                         │     session → phone     │
         │                         │     and places the call │
         │                         │                         │
```

**Explanation:**

1. **Partner Backend** calls the create call session API with the customer's phone number.
2. **VBot Open API** returns `session_id` - A temporary identifier that contains no phone number information.
3. Partner Backend sends `session_id` to the SDK user - The user **never sees the actual phone number**.
4. SDK user calls `client.invite(sessionId, hotlineNumber)` to place the call.
5. VBot automatically maps `session_id` → the actual phone number and processes the call on the server side.

::: tip Benefits

- **Data security**: Customer phone numbers only exist server-to-server and are never exposed to the client side.
- **MITM protection**: Even if the session ID is intercepted, an attacker cannot obtain the actual phone number.
- **Data protection compliance**: Ideal for enterprises with strict customer data privacy requirements.
:::

## Create Call Session

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/call-sessions</span>
</div>

**Header**

| Parameter | Value            |
| --------- | ---------------- |
| X-API-Key | `token-open-api` |

**Body**

| Parameter    | Type   | Required | Description                     |
| ------------ | ------ | -------- | ------------------------------- |
| phone_number | String | Yes      | Customer phone number to dial   |

**Example request**

```json
{
  "phone_number": "0901234567"
}
```

**Response**

| Parameter | Type   | Description                              |
| --------- | ------ | ---------------------------------------- |
| error     | Int    | Error code (0: Success, non-zero: Error) |
| message   | String | Detailed information                     |
| data      | Object | Call session data                        |

**Structure of `data`**

| Parameter  | Type   | Description                                         |
| ---------- | ------ | --------------------------------------------------- |
| session_id | String | Call session ID - Passed to the SDK user            |
| created_at | String | Session creation timestamp                          |

**Example response**

```json
{
  "error": 1,
  "message": "sample string 2",
  "data": {
    "session_id": "sample string 1",
    "created_at": "2026-06-11T10:39:30.2893453+07:00"
  }
}
```

## Using with VBot SDK

After the backend creates a call session and receives `session_id`, pass this `session_id` to the client side to place a call via the SDK. On the SDK side, pass `session_id` into the destination phone number parameter (`phoneNumber` / `number`).

### Web SDK

Use `client.invite` and pass `sessionId` as the first argument:

```javascript
// Backend has created a call session and sent sessionId to the client
const sessionId = "session_id_from_backend";

// Use sessionId instead of the destination phone number
const session = await client
  .invite(sessionId, hotlineNumber)
  .catch(logger.error);
```

### Android SDK

Use `client.startOutgoingCall` and pass `sessionId` into the `phoneNumber` parameter:

```kotlin
val sessionId = "session_id_from_backend"

// Use sessionId instead of the destination phone number (phoneNumber)
client.startOutgoingCall(name, hotline, sessionId, externalCallId)
```

### iOS SDK

Use `VBotPhone.sharedInstance.startOutgoingCall` and pass `sessionId` into the `number` parameter:

```swift
let sessionId = "session_id_from_backend"

// Use sessionId instead of the destination phone number (number)
VBotPhone.sharedInstance.startOutgoingCall(
    name: name,
    number: sessionId,
    hotline: hotline,
    externalCallId: "your-external-id"
) { resultAPI in
    switch resultAPI {
    case .success():
        // Outgoing call started successfully
    case .failure(let error):
        // Handle outgoing call error
    }
}
```

::: warning Important Note

- This API should only be called from your **backend** (server-to-server) and must not be called from the client side to avoid exposing your Open API token.
:::
