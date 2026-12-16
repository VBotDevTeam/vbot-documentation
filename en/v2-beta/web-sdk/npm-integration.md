---
outline: deep
---

# npm Integration (React / TypeScript)

> **Beta · Staging:** Applies to Web SDK Beta with `environment: 'staging'` (`https://meet-sandbox.vbot.vn`). See the stable contact center voice calling release at [Web SDK (1.x)](/en/web/web-sdk).

## 1. Install Packages

```bash
pnpm add @vbot-meet/core @vbot-meet/ui
```

- **`@vbot-meet/core`:** Contains `VBotMeetClient`, `CallManager`, `CallSession`, `MeetingRoom`, token management, and the Service Worker module (`@vbot-meet/core/sw`).
- **`@vbot-meet/ui`:** Provides the Shadow-DOM Web Components (`<vbot-call-overlay>`, `<vbot-prejoin>`, `<vbot-meet-room>`, `<vbot-video-tile>`) and the official React wrappers at `@vbot-meet/ui/react`.

## 2. Initialize Client & UI

::: code-group

```tsx [React (@vbot-meet/ui/react)]
import { VBotMeetClient, type MeetingRoom } from '@vbot-meet/core';
import { VBotCallOverlay, VBotMeetRoom, VBotPreJoin } from '@vbot-meet/ui/react';

export function MeetWorkspace({
  client,
  room,
  onLeave,
}: {
  client: VBotMeetClient;
  room?: MeetingRoom;
  onLeave?: () => void;
}) {
  return (
    <>
      <VBotCallOverlay client={client} />
      {room ? (
        <VBotMeetRoom
          client={client}
          room={room}
          onVbotLeave={() => onLeave?.()}
          onVbotEnd={() => onLeave?.()}
        />
      ) : null}
    </>
  );
}
```

```ts [TypeScript / Vanilla]
import { VBotMeetClient, VBOT_ENVIRONMENT_URLS } from '@vbot-meet/core';
import '@vbot-meet/ui';

console.log(VBOT_ENVIRONMENT_URLS.staging); // https://meet-sandbox.vbot.vn

export const client = new VBotMeetClient({
  environment: 'staging',
  tokenProvider: async () => {
    const res = await fetch('/api/vbot-meet/user-token', { method: 'POST' });
    if (!res.ok) throw new Error('Failed to obtain user access token');
    const data = await res.json();
    return {
      accessToken: data.accessToken,
      expiresAt: data.expiredAt ?? data.expiresAt,
    };
  },
});

await client.callManager.connectSignaling({ waitForRegistered: true });
```

:::

## 3. UI Customization (Theme Tokens)

The Web Components read CSS custom properties directly from the Light DOM (`:root` or a wrapper element), or can be updated dynamically via `applyVBotTheme` (imported from `@vbot-meet/ui` or the CDN bundle):

```css
:root {
  --vbot-primary: #0f9d43;
  --vbot-bg: #111317;
  --vbot-surface: #1e2128;
  --vbot-danger: #ea4335;
  --vbot-text: #e8eaed;
  --vbot-radius: 12px;
  --vbot-font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}
```

```ts
import { applyVBotTheme } from '@vbot-meet/ui';

const roomEl = document.querySelector('vbot-meet-room');
if (roomEl) {
  applyVBotTheme(roomEl, { primary: '#2563eb', radius: '16px' });
}
```

## See Also

- Configure incoming call notifications when tabs are closed: [Push Notifications (Web Push)](/en/v2-beta/web-sdk/push-notifications)
- Complete list of APIs, props & events: [API & Components Reference](/en/v2-beta/web-sdk/api-reference)
