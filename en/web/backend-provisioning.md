---
outline: deep
---

# Backend Provisioning Guide for SDK Tokens

This guide explains the Partner Backend development and integration workflow to prepare data, grant calling permissions, top up account balance, and securely generate JWT Tokens for **VBot SDKs** (Web, Android, iOS).

For a member (agent) to log into the SDK and place calls successfully, your system must coordinate the VBot business API sequence described below.

::: tip For Web SDK v2.0 Beta (Staging)
The `POST /api/sdk/tokenSdk` flow below applies to **SDK 1.x (Production)** and **Mobile SDK v2.0 Beta**. If you are integrating **Web SDK v2.0 Beta (`@vbot-meet/*`)** on Staging, see the `accessToken` provisioning guide using `POST /api/v1/sdk/token` at [Quick Start & CDN — Web SDK Beta](/en/v2-beta/web-sdk/quick-start).
:::

---

## Prerequisites for Outbound Calling

The VBot core system requires an SDK account to satisfy two conditions before placing outbound calls:

1. <span class="highlight-text">**At least one active Hotline must be assigned**</span>: An agent cannot place outbound calls unless a hotline is assigned as their caller ID.
2. <span class="highlight-text">**Account balance must be positive (Balance > 0)**</span>: The agent's calling budget must be greater than 0 VND. If the balance is 0, the system blocks the call and returns error `402` (Insufficient balance).

---

## Standard Backend Integration Flow

Preparing data and provisioning SDK resources consists of 4 main steps:

```text
┌─────────────────────────┐               ┌────────────────────────┐
│  Partner CRM / Backend  │               │     VBot Open API      │
└────────────┬────────────┘               └───────────┬────────────┘
             │                                        │
             │  1. GET /api/hotline/getAll            │
             │     (Fetch available hotlines)         │
             │ ──────────────────────────────────────►│
             │                                        │
             │  2. POST /api/sdk/tokenSdk             │
             │     (Auto-create account & assign)     │
             │ ──────────────────────────────────────►│
             │  ◄────── Return SDK JWT Token ─────────│
             │                                        │
             │  3. GET /api/member/getByMemberNo      │
             │     (Check balance & current hotlines) │
             │ ──────────────────────────────────────►│
             │                                        │
             │  4a. [If balance = 0]                  │
             │      POST /api/member/addMoney         │
             │ ──────────────────────────────────────►│
             │                                        │
             │  4b. [If no hotline is assigned]       │
             │      POST /api/hotline/member/add      │
             │ ──────────────────────────────────────►│
             │                                        │
```

---

## 1. Fetch Available Hotlines

Before assigning a hotline to an agent or issuing an SDK token, your Backend should fetch the business's available hotlines to display configuration options or assign the exact number.

<div class="api-container">
  <span class="api-method method-get">GET</span>
  <span>[URL]/api/hotline/getAll</span>
</div>

**Header**

| Parameter | Value                   |
| :-------- | :---------------------- |
| X-API-Key | `Partner_Token_API_Key` |

**Example Success Response**

```json
{
  "error": 0,
  "message": "Success",
  "data": [
    {
      "hotline_name": "Sales Hotline",
      "hotline_number": "84245559192",
      "hotline_code": "HL_SALES",
      "hotline_type": "HOTLINE"
    },
    {
      "hotline_name": "Customer Support Hotline",
      "hotline_number": "84287771234",
      "hotline_code": "HL_SUPPORT",
      "hotline_type": "ALIAS"
    }
  ]
}
```

---

## 2. Issue SDK Token & Auto-Create Member

Use the One-Step Provisioning API endpoint to obtain the JWT SDK authentication token for the client.

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/sdk/tokenSdk</span>
</div>

**Header**

| Parameter | Value                   |
| :-------- | :---------------------- |
| X-API-Key | `Partner_Token_API_Key` |

**Body**

| Parameter       | Type   | Required | Description                                                                                 |
| :-------------- | :----- | :------- | :------------------------------------------------------------------------------------------ |
| `member_no`     | String | Yes      | Unique member identifier in your system (alphanumeric only: a-zA-Z0-9).                    |
| `hotline_codes` | Array  | No       | List of hotline codes permitted for the SDK (e.g., `["HL_SALES"]`).                         |

<div class="note">
  <strong>Auto-Creation Note:</strong><br/>
  If <code>member_no</code> does not yet exist in the VBot system, this API automatically creates a new SDK account and links the hotline list passed in <code>hotline_codes</code>. Be sure to call <code>GET /api/hotline/getAll</code> beforehand to obtain valid hotline codes.
</div>

---

## 3. Check Member Information

To verify whether a newly created or existing SDK account meets all requirements to place calls, your Backend should query the member's details.

<div class="api-container">
  <span class="api-method method-get">GET</span>
  <span>[URL]/api/member/getByMemberNo</span>
</div>

**Header**

| Parameter | Value                   |
| :-------- | :---------------------- |
| X-API-Key | `Partner_Token_API_Key` |

**Query String Parameters**

| Parameter   | Type   | Required | Description                                                                         |
| :---------- | :----- | :------- | :---------------------------------------------------------------------------------- |
| `member_no` | String | Yes      | Unique identifier of the member to check (alphanumeric only: a-zA-Z0-9).            |

**Example Success Response**

```json
{
  "error": 0,
  "message": "success",
  "data": {
    "member_name": "Nguyen Van A",
    "member_ext_number": 102,
    "member_no": "agent001",
    "member_status": 1,
    "member_money": 0.0,
    "expiration_date": "2026-12-31T23:59:59Z"
  }
}
```

---

## 4. Verify Conditions & Auto-Configure (JIT Provisioning)

Based on the information returned in **Step 3**, your Backend evaluates the calling requirements and performs Just-In-Time (JIT) provisioning:

### A. If balance is 0 (`member_money == 0`)

Call the top-up API to allocate an initial calling budget for the agent:

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/member/addMoney</span>
</div>

**Body**

```json
{
  "member_no": "agent001",
  "money": 1000 // Default top-up amount (VND)
}
```

### B. If no hotline is assigned to the member

If the member's assigned hotline list is empty (no hotline assigned for outbound calls), call the assign-hotline API:

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/api/hotline/member/add</span>
</div>

**Body**

```json
{
  "member_no": "agent001",
  "hotline_number": "84245559192", // Hotline number (from hotline_number in Step 1)
  "allow_call": true,
  "start_time": "",
  "end_time": ""
}
```

---

## Backend Implementation Example (Node.js)

Below is a Node.js sample illustrating the complete workflow above:

```javascript
const axios = require("axios");

const VBOT_BASE_URL = "https://open-api-h01.vbot.vn/v3.0";
const PARTNER_API_KEY = "your_partner_api_key";

async function provisionMemberSdk(memberNo, targetHotlineCode) {
  const headers = {
    "X-API-Key": PARTNER_API_KEY,
    "Content-Type": "application/json",
  };

  try {
    // 1. Fetch hotlines to look up the matching phone number
    const hotlineRes = await axios.get(`${VBOT_BASE_URL}/api/hotline/getAll`, {
      headers,
    });
    const hotlines = hotlineRes.data.data || [];
    const matchedHotline = hotlines.find(
      (h) => h.hotline_code === targetHotlineCode,
    );

    if (!matchedHotline) {
      throw new Error(`Hotline not found with code ${targetHotlineCode}`);
    }

    // 2. Get SDK Token (and auto-create a new member if not yet created)
    const tokenRes = await axios.post(
      `${VBOT_BASE_URL}/api/sdk/tokenSdk`,
      {
        member_no: memberNo,
        hotline_codes: [targetHotlineCode],
      },
      { headers },
    );

    const sdkToken = tokenRes.data.data;
    console.log("Generated SDK Token successfully:", sdkToken);

    // 3. Query member information to check balance and assigned hotlines
    const memberRes = await axios.get(
      `${VBOT_BASE_URL}/api/member/getByMemberNo?member_no=${memberNo}`,
      { headers },
    );
    const memberInfo = memberRes.data.data;

    if (memberInfo) {
      // 4.1. Top up if balance is 0
      if ((memberInfo.member_money || 0) <= 0) {
        console.log("Balance is 0, topping up automatically...");
        await axios.post(
          `${VBOT_BASE_URL}/api/member/addMoney`,
          {
            member_no: memberNo,
            money: 1000, // Pre-fund 1,000 VND
          },
          { headers },
        );
      }

      // 4.2. Assign a hotline via the add API if the member has none assigned
      const currentHotlines =
        memberInfo.hotlines || memberInfo.hotline_numbers || [];
      if (currentHotlines.length === 0) {
        console.log("No hotline assigned, assigning automatically...");
        await axios.post(
          `${VBOT_BASE_URL}/api/hotline/member/add`,
          {
            member_no: memberNo,
            hotline_number: matchedHotline.hotline_number,
            allow_call: true,
            start_time: "",
            end_time: "",
          },
          { headers },
        );
      }
    }

    return {
      token: sdkToken,
      member: memberNo,
    };
  } catch (error) {
    console.error(
      "Error provisioning member SDK account:",
      error.response?.data || error.message,
    );
    throw error;
  }
}
```
