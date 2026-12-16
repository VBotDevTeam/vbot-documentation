# Introduction

VBot Open API provides endpoints to integrate third-party systems with the VBot platform — including customer management, members, hotlines, call history, and autocall.

## General Information

| Property           | Value                              |
| ------------------ | ---------------------------------- |
| **Base URL**       | `https://open-api-h01.vbot.vn/v2.0` |
| **Content-Type**   | `application/json`                 |
| **Authentication** | Bearer Token                       |

## Documentation Scope

This documentation describes the detailed workflows and business capabilities for the following API groups:

| Group               | Description                                                                                  |
| ------------------- | -------------------------------------------------------------------------------------------- |
| Customer Management | Create, update, delete customers and related details (status, type, group, custom fields)    |
| Member Management   | Manage members, SDK accounts, and SIP accounts                                               |
| Groups & Hotlines   | Manage member groups and hotlines                                                            |
| Call History        | Look up call history and audio recordings                                                    |
| Autocall            | Call campaigns, confirmation calls, campaign call logs, custom fields, and script templates  |
| SDK                 | Tokens, logs, call information, and SDK call history                                         |
| Others              | Project statistics, OneSME, SMS Webhooks                                                     |

## Standard Response Format

All APIs return responses in the JSON structure below:

```json
{
  "error": 0,
  "message": "success",
  "data": "..."
}
```

| Parameter | Type   | Description                              |
| --------- | ------ | ---------------------------------------- |
| error     | Int    | Error code (0: Success, non-zero: Error) |
| message   | String | Detailed message                         |
| data      | Any    | Returned data                            |

::: tip Note
The response **no longer** returns the `status` field. Use the `error` field to check the result: `error = 0` means success, and any non-zero value indicates an error (see the error code table below).
:::

## Error Code List

| Error Code | Description         |
| ---------- | ------------------- |
| -1         | Invalid parameters  |
| 0          | Success             |
| 401        | Unauthorized access |
| 403        | Forbidden           |
| 404        | Resource not found  |
| 409        | Data already exists |
| 500        | System error        |
