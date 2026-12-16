---
outline: deep
---

# Quick Start & CDN

> **Beta · Staging:** Applies to Web SDK Beta with `environment: 'staging'` (`https://meet-sandbox.vbot.vn`). See the stable contact center voice calling release at [Web SDK (1.x)](/en/web/web-sdk).

**VBot Meet Web SDK Beta** supports 1-on-1 voice/video calls, **Group Calls**, and **Online Meetings** in the browser in two ways:
1. **CDN ES Module:** Embed directly using `<script type="module">` with no `node_modules` or build tools required (covered on this page).
2. **npm Packages:** Install `@vbot-meet/core` and `@vbot-meet/ui` for React, Next.js, Vue, or Vite/TypeScript projects (see [npm Integration](/en/v2-beta/web-sdk/npm-integration)).

## 1. Token Security & Staging Origin Configuration

::: danger Do not embed API Keys (`sk_...`) in browser code
Frontend applications must only receive short-lived `accessToken` values from your backend via `tokenProvider`. Your backend uses the organization's API Key to call `POST /api/v1/sdk/token` on Staging (`https://meet-sandbox.vbot.vn`) to issue per-user tokens and return them to the browser.
:::

When testing on Staging (especially for enabling Web Push), add your application domain (for example `https://app.yourcompany.com` or `http://localhost:5173`) to **Allowed Origins** under **Organization → SDK Integration** in the Staging admin portal (`https://meet-sandbox.vbot.vn`).

## 2. Quick Integration via CDN (Zero-Bundler)

- **ESM Bundle:** `https://cdn.vbot.vn/vbot-meet-sdk/0.1.1/vbot-meet-sdk.es.js` *(includes `.map` and `.sha256`)*
- **Push Notification Service Worker:** `https://cdn.vbot.vn/vbot-meet-sdk/0.1.1/vbot-push-sw.js` *(download and host on the same origin as your website if using Web Push)*

When importing the CDN bundle, the SDK automatically registers 4 Shadow-DOM Web Components: `<vbot-call-overlay>`, `<vbot-prejoin>`, `<vbot-meet-room>`, and `<vbot-video-tile>`.

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>VBot Meet Web SDK Beta</title>
    <style>
      :root {
        --vbot-primary: #0f9d43;
        --vbot-bg: #111317;
        --vbot-surface: #1e2128;
        --vbot-danger: #ea4335;
        --vbot-text: #e8eaed;
        --vbot-radius: 12px;
      }

      body {
        margin: 0;
        padding: 16px;
        background: #0b0d11;
        color: var(--vbot-text);
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      }

      vbot-meet-room {
        display: block;
        height: 640px;
      }
    </style>
  </head>
  <body>
    <vbot-call-overlay id="call-overlay"></vbot-call-overlay>
    <vbot-meet-room id="meet-room" hidden></vbot-meet-room>

    <script type="module">
      import {
        VBotMeetClient,
      } from 'https://cdn.vbot.vn/vbot-meet-sdk/0.1.1/vbot-meet-sdk.es.js';

      const client = new VBotMeetClient({
        environment: 'staging',
        tokenProvider: async () => {
          const resp = await fetch('/api/vbot-meet/user-token', { method: 'POST' });
          if (!resp.ok) throw new Error('Failed to obtain user access token');
          const data = await resp.json();
          return {
            accessToken: data.accessToken,
            expiresAt: data.expiredAt ?? data.expiresAt,
          };
        },
      });

      const callOverlay = document.getElementById('call-overlay');
      const meetRoom = document.getElementById('meet-room');

      // Attach client to the 1-on-1 & Group Call UI
      callOverlay.client = client;

      // Connect the incoming call signaling channel
      await client.callManager.connectSignaling({ waitForRegistered: true });

      function mountRoom(room) {
        meetRoom.client = client;
        meetRoom.room = room;
        meetRoom.hidden = false;

        const cleanup = () => {
          meetRoom.removeEventListener('vbot-leave', cleanup);
          meetRoom.removeEventListener('vbot-end', cleanup);
          meetRoom.removeEventListener('vbot-error', handleError);
          meetRoom.room = undefined;
          meetRoom.hidden = true;
        };
        const handleError = (e) => {
          console.error('Meeting error:', e.detail);
        };

        meetRoom.addEventListener('vbot-leave', cleanup);
        meetRoom.addEventListener('vbot-end', cleanup);
        meetRoom.addEventListener('vbot-error', handleError);
      }

      // 1. Create a new online meeting and join directly
      async function createAndJoinMeeting(title) {
        const room = await client.createAndJoin({ title, waiting_room_enabled: false });
        console.log('Room code:', room.meeting?.room_name ?? room.roomName);
        mountRoom(room);
      }

      // 2. Join an online meeting by code
      async function joinMeeting(meetingCode) {
        const room = await client.join(meetingCode);
        mountRoom(room);
      }

      // 3. Join an online meeting as a Guest (no login required)
      async function joinAsGuest(meetingCode, displayName) {
        const room = await client.joinAsGuest(meetingCode, { displayName });
        mountRoom(room);
      }

      // 4. Place a 1-on-1 call (can invite additional participants into a Group Call)
      async function startCall(calleeExternalUserId) {
        await client.callManager.callUser({
          externalUserId: calleeExternalUserId,
          video: true,
        });
      }
    </script>
  </body>
</html>
```

## Next Steps

- Integrate into bundler / React projects: [npm Integration](/en/v2-beta/web-sdk/npm-integration)
- Configure incoming call notifications when tabs are closed: [Push Notifications (Web Push)](/en/v2-beta/web-sdk/push-notifications)
- Browse all methods & Web Components: [API & Components Reference](/en/v2-beta/web-sdk/api-reference)
