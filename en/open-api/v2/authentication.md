---
outline: deep
---

# Authentication

API used to obtain an access token. The access token is an encrypted string containing business information and expires after 24 hours.

## Get Token

Obtain a token to access other APIs

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/token</span>
</div>

## Parameters

### Header

|              |                                   |
| ------------ | --------------------------------- |
| Accept       | application/json                  |
| Content-Type | application/x-www-form-urlencoded |

### Body

|            |        |                     |
| ---------- | ------ | ------------------- |
| username   | String | Username            |
| password   | String | Password            |
| grant_type | String | Default: "password" |

```JSON
{
    "username": "",
    "grant_type": "password",
    "password": ""
}
```

### Response

|               |        |                              |
| ------------- | ------ | ---------------------------- |
| access_token  | String | Access token                 |
| token_type    | String | Bearer                       |
| expires_in    | Long   | Token lifetime in seconds    |
| refresh_token | String | String to issue a new token  |

```JSON
{
    "access_token": "du7wzwDFqB3CzFRCYxK76YNziYEHN6YSWN_xUj1ahUGxxxx",
    "token_type": "bearer",
    "expires_in": 899,
    "refresh_token": "f2bd26e2-5274-4ac3-9db6-0b828027f446"
}
```

## Refresh Token

Obtain a new token when the current token expires

<div class="api-container">
  <span class="api-method method-post">POST</span>
  <span>[URL]/token</span>
</div>

## Parameters

### Header

|              |                                   |
| ------------ | --------------------------------- |
| Accept       | application/json                  |
| Content-Type | application/x-www-form-urlencoded |

### Body

| refresh_token | String | `refresh_token` obtained when issuing the initial token |
| ------------- | ------ | ------------------------------------------------------- |
| grant_type    | String | Default: "refresh_token"                                |

### Response

| access_token  | String | Access token                |
| ------------- | ------ | --------------------------- |
| token_type    | String | Bearer                      |
| expires_in    | Long   | Token lifetime in seconds   |
| refresh_token | String | String to issue a new token |

```JSON
{
    "access_token": "du7wzwDFqB3CzFRCYxK76YNziYEHN6YSWN_xUj1ahUGxxxx",
    "token_type": "bearer",
    "expires_in": 899,
    "refresh_token": "f2bd26e2-5274-4ac3-9db6-0b828027f446"
}

```
