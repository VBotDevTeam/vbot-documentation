---
outline: deep
---

# Headless, Theme & Frameworks

Guide for building a custom call UI (**Headless Mode**), customizing colors with **CSS Variables**, and integrating `<vbot-widget>` into frameworks such as **React, Next.js, Vue**, and **TypeScript**.

## 1. Headless Mode

If you want to build your own UI using your website's HTML/CSS, enable the `headless` attribute:

```html
<vbot-widget token="YOUR_ACCESS_TOKEN" headless="true"></vbot-widget>
```

When `headless` is enabled:
- `<vbot-widget>` renders no UI elements (dialpad, calling screen, toasts, etc.).
- The SDK handles call connections and audio strictly in the background.
- Control calls via JavaScript methods (`makeCall`, `answerCall`, `hangupCall`) and update your UI based on emitted events (see [API Reference & Error Codes](/en/web/web-sdk-reference)).

::: warning Handling Notifications in Headless Mode
In Headless Mode, the SDK does not display default Toast notifications. Listen to the following events to render notifications through your website's UI library (e.g., Ant Design, Sonner, React-Toastify...):

```javascript
const widget = document.querySelector("vbot-widget");

// System info / missed calls
widget.addEventListener("vbot:onInfo", (event) => {
  myNotification.info(event.detail.message);
});

// Warnings (e.g. microphone permission not granted)
widget.addEventListener("vbot:onWarning", (event) => {
  myNotification.warning(event.detail.message);
});

// Failed call or system errors
widget.addEventListener("vbot:onCallFailed", (event) => {
  if (event.detail.error) {
    myNotification.error(event.detail.error);
  }
});

widget.addEventListener("vbot:onError", (event) => {
  myNotification.error(event.detail.message);
});
```
:::

---

## 2. Theme Customization (CSS Variables)

Customize the built-in UI colors using CSS Variables on `<vbot-widget>` or in global CSS:

```html
<vbot-widget
  token="YOUR_ACCESS_TOKEN"
  style="--vbot-primary: #10b981; --vbot-call-primary: #22c55e;"
></vbot-widget>
```

- `--vbot-primary`: Primary accent color (primary buttons, focus rings).
- `--vbot-primary-foreground`: Text color on top of the primary background.
- `--vbot-background`: Background color for the dialpad and calling screens.
- `--vbot-foreground`: Default text color.
- `--vbot-border`: Element border color.
- `--vbot-ring`: Focus glow ring color.
- `--vbot-call-primary`: Color of the call and answer buttons.
- `--vbot-call-danger`: Color of the hangup and reject buttons.
- `--vbot-z-index`: Widget `z-index` value (default: `2147483000`).

---

## 3. Framework Integration

Important tips when integrating the `<vbot-widget>` Web Component into React, Next.js, or Vue:

### Wait for Custom Element Registration

Ensure the Custom Element is defined before calling its methods (`makeCall`, `answerCall`, etc.):

```javascript
await customElements.whenDefined("vbot-widget");
const widget = document.querySelector("vbot-widget");
```

### Next.js

In Next.js, the `<Script>` component loads only once per page session. Across route transitions (unmount/remount), rely on `customElements.whenDefined` instead of the `onLoad` callback:

```tsx
"use client";

import { useEffect, useRef } from "react";
import Script from "next/script";

export default function VBotPhoneIntegration() {
  const widgetRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const widgetElement = widgetRef.current;

    const handleCallIncoming = (event: any) => {
      console.log("Incoming call:", event.detail.callData);
    };

    const handleCallEnded = (event: any) => {
      console.log("Call ended:", event.detail.callData);
    };

    if (widgetElement) {
      widgetElement.addEventListener("vbot:onCallIncoming", handleCallIncoming);
      widgetElement.addEventListener("vbot:onCallEnded", handleCallEnded);
    }

    // Cleanup: remove listeners on unmount to prevent memory leaks
    return () => {
      if (widgetElement) {
        widgetElement.removeEventListener(
          "vbot:onCallIncoming",
          handleCallIncoming,
        );
        widgetElement.removeEventListener("vbot:onCallEnded", handleCallEnded);
      }
    };
  }, []);

  return (
    <>
      {/* Load SDK via Next.js Script */}
      <Script
        src="https://cdn.vbot.vn/vbot-sdk/1.0.12/vbot-sdk.umd.js"
        strategy="afterInteractive"
      />

      {/* VBot Widget Element */}
      <vbot-widget
        ref={widgetRef}
        token="YOUR_ACCESS_TOKEN"
        debug
      ></vbot-widget>
    </>
  );
}
```

### Integrating Inside Modals and SPAs

If the widget is placed inside a component with CSS `transform`, `filter`, or an `overflow`-constrained modal, use Portal (React) or Teleport (Vue) to render the element under `document.body` and avoid positioning issues:

::: code-group

```tsx [React / Next.js (createPortal)]
import { createPortal } from "react-dom";
import { useEffect, useState } from "react";

export default function CallCenterPage() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="crm-page-container">
      <h1>Customer Support Contact Center</h1>
      <p>CRM page content...</p>

      {/* Keep component lifecycle in the page while rendering DOM in document.body */}
      {mounted &&
        createPortal(
          <vbot-widget token="YOUR_ACCESS_TOKEN" debug />,
          document.body,
        )}
    </div>
  );
}
```

```vue [Vue 3 (Teleport)]
<template>
  <div class="crm-page-container">
    <h1>Customer Support Contact Center</h1>
    <p>CRM page content...</p>

    <!-- Keep component lifecycle in the page while rendering DOM in document.body -->
    <Teleport to="body">
      <vbot-widget token="YOUR_ACCESS_TOKEN" debug />
    </Teleport>
  </div>
</template>
```

:::

::: tip TypeScript Declarations for `<vbot-widget>`
When using TypeScript with React/Next.js, create a `custom-elements.d.ts` file inside `src/` (or `types/`) to declare types for `<vbot-widget>`:

```typescript
declare global {
  namespace JSX {
    interface IntrinsicElements {
      "vbot-widget": React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & {
          token?: string;
          config?: string | Record<string, any>;
          headless?: boolean | string;
          debug?: boolean | string;
          "external-call-id"?: string;
          "z-index"?: number | string;
          zIndex?: number | string;
        },
        HTMLElement
      >;
    }
  }
}
```
:::

---

**See also:**
- [Quick Start & Configuration](/en/web/web-sdk) - Embed the widget and basic configuration
- [API Reference & Error Codes](/en/web/web-sdk-reference) - All methods, Custom Events, and `CallData`
