---
outline: deep
---

# Push Notifications (Web Push)

> **Beta · Staging:** Applies to Web SDK Beta with `environment: 'staging'` (`https://meet-sandbox.vbot.vn`).

**Web Push** enables the browser to receive incoming 1-on-1 call notifications, **Group Call** invitations, missed call alerts, and call cancellation updates even when the user has closed the browser tab.

## 1. Configure Origin on Staging

1. Open the Staging admin portal (`https://meet-sandbox.vbot.vn`) → **Organization → SDK Integration**.
2. Add your website domain (for example `https://app.yourcompany.com`) to the **Allowed Origins** list.
3. Your organization's Web Push public key (`vapidPublicKey`) is automatically fetched by the SDK via `client.bootstrap()`.

## 2. Host the Service Worker on the Same Origin

Browsers require the Service Worker file to be served from the **same origin** as your web page (for example `/vbot-push-sw.js`):

- **Using CDN / Static hosting:** Download `https://cdn.vbot.vn/vbot-meet-sdk/0.1.1/vbot-push-sw.js` and place it in your project's `public/` directory.
- **Using an existing Service Worker (Vite / Next.js / Webpack):** Import and register the handler directly from `@vbot-meet/core/sw`:

```ts
// Inside your existing Service Worker file (sw.ts)
import { setupVBotPushServiceWorker } from '@vbot-meet/core/sw';

setupVBotPushServiceWorker();
```

## 3. Subscribe to Push & Unsubscribe on Sign Out

```ts
// 1. Register after the user grants Notification permission and call signaling is connected
if ('Notification' in window && Notification.permission === 'granted' && 'serviceWorker' in navigator) {
  await client.callManager.registerPushSubscription({
    serviceWorkerUrl: '/vbot-push-sw.js',
    // Optional appId if multiple web apps share the same origin/device
    // appId: 'vn.yourcompany.web',
  });
}

// 2. Process immediately after reopening the page from an Answer / Decline push action
await client.callManager.consumeLaunchCallAction();

// 3. Before signing out: always unregister the push subscription before clearing local session
await client.callManager.unregisterPushSubscription();
client.auth.clear();
```

::: tip iOS Safari Note
Web Push notifications on iOS Safari require **iOS 16.4+** and require the user to add the web app to the **Home Screen** (**Add to Home Screen**).
:::
