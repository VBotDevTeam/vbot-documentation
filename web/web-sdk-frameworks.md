---
outline: deep
---

# Headless, Theme & Framework

Hướng dẫn tự xây dựng giao diện cuộc gọi (**Headless Mode**), tùy biến màu sắc bằng **CSS Variables** và tích hợp `<vbot-widget>` vào các framework như **React, Next.js, Vue** và **TypeScript**.

## 1. Chế độ Headless

Nếu muốn tự xây dựng giao diện riêng bằng HTML/CSS của website, bật thuộc tính `headless`:

```html
<vbot-widget token="YOUR_ACCESS_TOKEN" headless="true"></vbot-widget>
```

Khi bật `headless`:
- Thẻ `<vbot-widget>` không render giao diện (bàn phím số, màn hình đàm thoại, toast...).
- SDK chỉ xử lý kết nối cuộc gọi và âm thanh ngầm.
- Điều khiển cuộc gọi qua các phương thức JavaScript (`makeCall`, `answerCall`, `hangupCall`) và cập nhật UI theo sự kiện phát ra (xem [Tham chiếu API & Mã lỗi](/web/web-sdk-reference)).

::: warning Xử lý thông báo ở chế độ Headless
Ở chế độ Headless, SDK không hiển thị thông báo Toast mặc định. Lắng nghe các sự kiện sau để hiển thị thông báo qua UI của website (ví dụ Ant Design, Sonner, React-Toastify...):

```javascript
const widget = document.querySelector("vbot-widget");

// Thông tin hệ thống / cuộc gọi nhỡ
widget.addEventListener("vbot:onInfo", (event) => {
  myNotification.info(event.detail.message);
});

// Cảnh báo (ví dụ chưa cấp quyền micro)
widget.addEventListener("vbot:onWarning", (event) => {
  myNotification.warning(event.detail.message);
});

// Lỗi cuộc gọi thất bại hoặc lỗi hệ thống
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

## 2. Tùy biến giao diện (CSS Variables)

Tùy biến màu sắc giao diện mặc định bằng CSS Variables trên thẻ `<vbot-widget>` hoặc trong CSS toàn cục:

```html
<vbot-widget
  token="YOUR_ACCESS_TOKEN"
  style="--vbot-primary: #10b981; --vbot-call-primary: #22c55e;"
></vbot-widget>
```

- `--vbot-primary`: Màu chủ đạo (nút bấm chính, viền tiêu điểm).
- `--vbot-primary-foreground`: Màu chữ trên nền màu chủ đạo.
- `--vbot-background`: Màu nền bàn phím số và màn hình gọi.
- `--vbot-foreground`: Màu chữ mặc định.
- `--vbot-border`: Màu viền các phần tử.
- `--vbot-ring`: Màu vòng phát sáng khi focus.
- `--vbot-call-primary`: Màu nút gọi và nút nghe máy.
- `--vbot-call-danger`: Màu nút dừng cuộc gọi và từ chối.
- `--vbot-z-index`: Giá trị `z-index` của widget (mặc định: `2147483000`).

---

## 3. Tích hợp Framework

Lưu ý khi tích hợp Web Component `<vbot-widget>` vào React, Next.js hoặc Vue:

### Đợi Custom Element sẵn sàng

Đảm bảo Custom Element đã được đăng ký trước khi gọi các phương thức (`makeCall`, `answerCall`...):

```javascript
await customElements.whenDefined("vbot-widget");
const widget = document.querySelector("vbot-widget");
```

### Next.js

Trong Next.js, component `<Script>` chỉ nạp một lần khi tải trang. Khi chuyển trang (unmount/remount), nên kết hợp `customElements.whenDefined` thay vì dựa vào callback `onLoad`:

```tsx
"use client";

import { useEffect, useRef } from "react";
import Script from "next/script";

export default function VBotPhoneIntegration() {
  const widgetRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const widgetElement = widgetRef.current;

    const handleCallIncoming = (event: any) => {
      console.log("Có cuộc gọi đến:", event.detail.callData);
    };

    const handleCallEnded = (event: any) => {
      console.log("Cuộc gọi kết thúc:", event.detail.callData);
    };

    if (widgetElement) {
      widgetElement.addEventListener("vbot:onCallIncoming", handleCallIncoming);
      widgetElement.addEventListener("vbot:onCallEnded", handleCallEnded);
    }

    // Cleanup: gỡ bỏ listener khi unmount để tránh rò rỉ bộ nhớ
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
      {/* Nạp SDK qua Next.js Script */}
      <Script
        src="https://cdn.vbot.vn/vbot-sdk/1.0.12/vbot-sdk.umd.js"
        strategy="afterInteractive"
      />

      {/* Thẻ Widget VBot */}
      <vbot-widget
        ref={widgetRef}
        token="YOUR_ACCESS_TOKEN"
        debug
      ></vbot-widget>
    </>
  );
}
```

### Tích hợp trong Modal và SPA

Nếu đặt widget trong component có CSS `transform`, `filter` hoặc modal giới hạn `overflow`, nên dùng Portal (React) hoặc Teleport (Vue) để đưa thẻ ra `document.body` tránh lỗi định vị:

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
      <h1>Tổng Đài Chăm Sóc Khách Hàng</h1>
      <p>Nội dung trang CRM...</p>

      {/* Giữ lifecycle trong trang nhưng render DOM ở document.body */}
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
    <h1>Tổng Đài Chăm Sóc Khách Hàng</h1>
    <p>Nội dung trang CRM...</p>

    <!-- Giữ lifecycle trong trang nhưng render DOM ở document.body -->
    <Teleport to="body">
      <vbot-widget token="YOUR_ACCESS_TOKEN" debug />
    </Teleport>
  </div>
</template>
```

:::

::: tip Khai báo TypeScript cho thẻ `<vbot-widget>`
Khi dùng TypeScript với React/Next.js, tạo file `custom-elements.d.ts` trong thư mục `src/` (hoặc `types/`) để khai báo kiểu cho thẻ `<vbot-widget>`:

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

**Xem thêm:**
- [Bắt đầu nhanh & Cấu hình](/web/web-sdk) - Nhúng widget và cấu hình cơ bản
- [Tham chiếu API & Mã lỗi](/web/web-sdk-reference) - Toàn bộ phương thức, Custom Events và `CallData`
