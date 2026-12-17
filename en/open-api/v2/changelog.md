---
outline: deep
---

# Changelog

This page records important changes to the VBot Open API. Please follow it to keep your integration up to date.

::: warning Important Updates
- **[13/02/2026]** The `HISTORY_CALL` and `HISTORY_CALL_PEERTOPEER` webhooks now return the additional `external_call_id` field.
- **[28/02/2026]** Official Base URL: `https://open-api.vbot.vn/v2.0`
- **[03/04/2026]** API responses no longer return the `status` field - Use the `error` field to check the result (`0` = Success).
- **[03/04/2026]** Added new webhook events: `MANUAL_CALL_COMPLETE`, `MANUAL_CALL_RECORDING`, `MANUAL_CALL_AI_EXTRACTION`, `AUTO_CALL_COMPLETE`, `AUTO_CALL_AI_EXTRACTION`, `AUTO_CALL_RECORDING`, `P2P_CALL_LOG`, `IN_COMINGCALL`.
- **[03/04/2026]** Deprecated 3 legacy webhook events: `CAMPAIGN_CALL`, `HISTORY_CALL`, `HISTORY_CALL_PEERTOPEER`.
- **[26/05/2026]** Changed Base URL to: `https://open-api-h01.vbot.vn/v2.0`
:::

## 26/05/2026

### Base URL Change

The system has updated the Base URL for all APIs. Please update your integrations to use the following Base URL:

```text
https://open-api-h01.vbot.vn/v2.0
```

---

## 03/04/2026

### Response Format Change

API responses **no longer** return the `status` field. Please use the `error` field to check the result:

| Field     | Type   | Description                            |
| --------- | ------ | -------------------------------------- |
| `error`   | Int    | `0` = Success, non-zero = Error        |
| `message` | String | Detailed information                   |
| `data`    | Any    | Returned data                          |

::: warning Important Note
If your system is currently checking the `status` field to determine the result, please switch to using the `error` field. See details at [Standard Response Format](./introduction#standard-response-format).
:::

### Added New Webhook Events

The system now supports new webhook events for all call types:

**Manual Call:**

| Event                       | Description                                                  |
| --------------------------- | ------------------------------------------------------------ |
| `MANUAL_CALL_COMPLETE`      | Manual call completed - Includes history and recording       |
| `MANUAL_CALL_LOG`           | History of a single manual call that just ended              |
| `MANUAL_CALL_RECORDING`     | Manual call recording file ready for download                |
| `MANUAL_CALL_AI_EXTRACTION` | AI completed data extraction from a manual call              |

**Auto Call:**

| Event                     | Description                                                               |
| ------------------------- | ------------------------------------------------------------------------- |
| `AUTO_CALL_COMPLETE`      | Automated call completed - Includes history, recording, and AI extraction |
| `AUTO_CALL_LOG`           | History of a single automated call that just ended                        |
| `AUTO_CALL_AI_EXTRACTION` | AI completed data extraction from an automated call                       |
| `AUTO_CALL_RECORDING`     | Automated call recording file ready for download                          |

**Internal Call & Incoming Call:**

| Event           | Description                                        |
| --------------- | -------------------------------------------------- |
| `P2P_CALL_LOG`  | Internal call (peer-to-peer) history               |
| `IN_COMINGCALL` | Real-time notification of an incoming call         |

### Deprecated Webhook Events

The legacy events continue to work, but support will be discontinued in the future:

| Legacy Event              | Replacement       |
| ------------------------- | ----------------- |
| `CAMPAIGN_CALL`           | `AUTO_CALL_LOG`   |
| `HISTORY_CALL`            | `MANUAL_CALL_LOG` |
| `HISTORY_CALL_PEERTOPEER` | `P2P_CALL_LOG`    |

See payload details at [Webhooks](./webhooks).

---

## 04/03/2026

### Added `disposition` Value Table

Added a detailed description table for call result statuses (`disposition`) in the API:

| Value      | Description          |
| ---------- | -------------------- |
| `ANSWER`   | Call answered        |
| `NOANSWER` | No answer            |
| `BUSY`     | Line busy            |
| `CANCEL`   | Call cancelled       |

See full details at [Call History](./call-transaction) and [Campaign Call History](./campaign-cdr).

---

## 28/02/2026

### Launched Autocall API Group

Added a new API group for **Autocall** functionality:

| API                                                | Description                                          |
| -------------------------------------------------- | ---------------------------------------------------- |
| [Create Call](./campaign-call)                     | Create single or batch automated calls               |
| [Custom Fields](./campaign-custom-field)           | Manage custom data fields                            |
| [Call Script Templates](./campaign-template)       | Manage call script templates                         |
| [Call History](./campaign-cdr)                     | Look up call history and bot conversations           |

### Base URL

All APIs share the same Base URL:

```
https://open-api.vbot.vn/v2.0
```

See the authentication guide at [Authentication](./authentication).

---

## 13/02/2026

### Call History API Returns `external_call_id`

The `/api/crm/historycall/getAll` API now includes the `external_call_id` field in the response data, allowing calls to be linked with external systems.

See details at [Call History](./call-transaction).

### Webhooks Return `external_call_id`

The `HISTORY_CALL` and `HISTORY_CALL_PEERTOPEER` webhooks now include the `external_call_id` field in the payload, allowing calls to be linked with external systems.

See details at [Webhooks](./webhooks#history-call-history-call-peertopeer).
