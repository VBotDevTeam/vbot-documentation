---
outline: deep
---

# Changelog

This page records important changes to VBot Open API v3.0. Please follow it to keep your integration up to date.

::: warning Important Updates

- **[11/06/2026]** Released API v3.0: Updated Base URL, switched to Header authentication with `X-API-Key`, and removed the `vbot_id` and `project_code` parameters.
- **[23/06/2026]** Added Customer Management, Custom Fields, and Action Timeline API groups.
- **[27/06/2026]** Added the one-step Create Account & Get SDK Token API (`POST /api/sdk/tokenSdk`), Admin account balance API (`GET /api/account/balance`), updated the `hotline_type` field in the hotline list (`GET /api/hotline/getAll`), and added the disconnect sound feature (`disconnectSoundUrl`).
- **[13/08/2026]** Added the Autocall to SDK Member Accounts API (`POST /m-auto-call/api/call/create-list-member`) and the Call SDK Members business workflow guide.
- **[24/09/2026]** Upgraded Call History and Autocall API groups: Split APIs into separate modules (`/m-cdr/` and `/m-auto-call/`) to optimize performance and scalability. Legacy APIs continue to work normally.
- **[30/09/2026]** Updated Call History APIs: Added the `member_no` filter parameter to `GET /m-cdr/api/call/get-all` and `GET /m-cdr/api/call/count-all`.
- **[08/10/2026]** Added the Get Call Quality API (`GET /m-cdr/api/agi/get-by-trans-id`): Allows looking up Post-Dial Delay (PDD), MOS score, and RTP audio quality metrics by `trans_id`.

:::

## 08/10/2026

### Added Get Call Quality API

Added `GET /m-cdr/api/agi/get-by-trans-id` to retrieve detailed call quality metrics by transaction ID `trans_id`, including:

- Post-Dial Delay (PDD) metrics: `pdd_caller`, `pdd_callee`.
- Mean Opinion Score (MOS) voice quality: `rtp_audio_in_mos_caller`, `rtp_audio_in_mos_callee`.
- RTP audio quality ratio: `rtp_audio_quality_caller`, `rtp_audio_quality_callee`.

## 30/09/2026

### Updated Filter Parameters for Call History APIs (/m-cdr/)

Added the `member_no` (Member code) query parameter to call history lookup APIs in the `/m-cdr/` module:

- `GET /m-cdr/api/call/get-all`: Added the `member_no` query string parameter to filter the call history list by a specific member.
- `GET /m-cdr/api/call/count-all`: Added the `member_no` query string parameter to count total calls for a specific member.

## 24/09/2026

Split API groups into separate modules: Call History (`/m-cdr/`) and Autocall (`/m-auto-call/`) to optimize processing performance and simplify system scaling.

### Upgraded Call History API Group

- `GET /m-cdr/api/call/get-all`: Retrieve a list of all calls (by group) in the project with advanced filters and pagination.
- `GET /m-cdr/api/call/count-all`: Count total calls matching the filter criteria.
- `GET /m-cdr/api/call/get-detail`: Retrieve detailed call leg records for a call.
- **Note**: Legacy APIs (`/api/crm/historycall/...`) remain operational, though migrating to the new APIs is recommended.

### Upgraded Autocall API Group

- `POST /m-auto-call/api/call/create`: Create a single call to a phone number.
- `POST /m-auto-call/api/call/create-list-phone`: Create automated calls to a list of phone numbers.
- `POST /m-auto-call/api/call/create-list-member`: Create automated calls to a list of SDK member accounts.
- `GET /m-auto-call/api/cdr/get-all`: Look up autocall history.
- `GET /m-auto-call/api/cdr/count`: Count total autocall history records matching the filters.
- `GET /m-auto-call/api/cdr/get-bot-conversation`: Retrieve the full conversation transcript between the AI Bot and the customer.
- `GET /m-auto-call/api/template-script/get-all`: Retrieve the list of autocall script templates.
- `GET /m-auto-call/api/template-script/count`: Count total autocall script templates.
- `GET /m-auto-call/api/template-script-sub/get-all`: Retrieve the list of script template branches.
- **Note**: Legacy APIs (`/api/campaignCall/...`) remain operational, though migrating to the new APIs is recommended.

## 13/08/2026

### Added Autocall API for SDK Members

1. **Autocall to SDK Members API (`POST /m-auto-call/api/call/create-list-member`)**:
   - Added an API allowing partner backends to trigger alert calls directly over VoIP to a list of SDK accounts (`member_no`).
   - Supports customizing the display name (`display_name`), call template code (`template_code`), time limits, and custom variables (`datas`).
2. **Added Call SDK Members Documentation**:
   - Added the [Call SDK Members](/en/open-api/v3/campaign-sdk-member) workflow guide covering the backend sequence diagram, SDK integration use cases, and related Webhook events (`AUTO_CALL_COMPLETE`, `AUTO_CALL_AI_EXTRACTION`, `AUTO_CALL_RECORDING`).

## 27/06/2026

### Added SDK Token, Admin Balance & Hotline Type Field

1. **Create Account & Get SDK Token API (`POST /api/sdk/tokenSdk`)**:
   - Added a One-Step Provisioning API for partner backends to automatically create a member and issue a JWT token for SDK connection.
2. **Finance & Balance Management**:
   - Added the Admin account balance API (`GET /api/account/balance`) to monitor project budget.
3. **Updated Hotline Type Field (`GET /api/hotline/getAll`)**:
   - The hotline list API now returns the `hotline_type` field with values `ALIAS` or `HOTLINE` to check and distinguish active hotline types in the project.
4. **Disconnect Sound (Web SDK)**:
   - Automatically plays a call-ended sound when a call hangs up or encounters an error.
   - Supports the `disconnectSoundUrl` configuration property (or `disconnect-sound-url` attribute on `<vbot-widget>`) to customize the disconnect audio file.

## 23/06/2026

### Added Customer Management API Group

Added API groups to support managing and integrating customer data:

1. **Customer Management**: Added APIs to list, get details, count, create, update, and delete customers.
2. **Custom Fields**: Added APIs to manage dynamic custom field configurations for customers.
3. **Action Timeline**: Added APIs to look up customer interaction history.

## 11/06/2026

### Released Open API v3.0

Upgraded Open API to version v3.0 with improvements for stronger security and a streamlined integration experience:

1. **Updated Base URL**: All APIs are now served under version `v3.0`.
   ```text
   https://open-api-h01.vbot.vn/v3.0
   ```
2. **API Key Authentication**: Requests now require authentication via the custom `X-API-Key` header.
3. **Simplified Parameters**: Completely removed `vbot_id` and `project_code` from the URL and request body across all APIs. Identification is handled automatically via the API Key.
