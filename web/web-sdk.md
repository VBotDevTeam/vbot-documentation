---
outline: deep
---

# VBot Web SDK

VBot Web SDK cung cấp Web Component `<vbot-widget>` để nhúng tính năng thoại tổng đài VBot trực tiếp vào website hoặc hệ thống CRM (`1.x` Production).

> Nếu cần tích hợp tính năng gọi thoại/video 1-1, Cuộc gọi nhóm hoặc Phòng họp trực tuyến trên trình duyệt (Beta trên Staging), xem [Web SDK Beta](/v2-beta/web-sdk/bat-dau-nhanh).

## 1. Nhúng SDK

Nhúng script bundle từ CDN và đặt thẻ `<vbot-widget>` vào trang:

::: code-group

```html [ESM - Cố định phiên bản]
<!-- Khuyên dùng cho Production (cố định phiên bản, tối ưu CDN cache) -->
<script
  type="module"
  src="https://cdn.vbot.vn/vbot-sdk/1.0.12/vbot-sdk.es.js"
></script>

<vbot-widget token="YOUR_ACCESS_TOKEN"></vbot-widget>
```

```html [UMD - Cố định phiên bản]
<script
  src="https://cdn.vbot.vn/vbot-sdk/1.0.12/vbot-sdk.umd.js"
  defer
></script>

<vbot-widget token="YOUR_ACCESS_TOKEN"></vbot-widget>
```

```html [ESM - Bản mới nhất]
<script
  type="module"
  src="https://cdn.vbot.vn/vbot-sdk/vbot-sdk.es.js"
></script>

<vbot-widget token="YOUR_ACCESS_TOKEN"></vbot-widget>
```

```html [UMD - Bản mới nhất]
<script src="https://cdn.vbot.vn/vbot-sdk/vbot-sdk.umd.js" defer></script>

<vbot-widget token="YOUR_ACCESS_TOKEN"></vbot-widget>
```

:::

> **Lưu ý:**
> - Khuyên dùng phiên bản cố định (ví dụ `/1.0.12/`) trên môi trường Production.
> - Bản UMD tự động đăng ký thẻ `<vbot-widget>` sau khi script tải xong.
> - Thay `YOUR_ACCESS_TOKEN` bằng Access Token được cấp từ backend của bạn theo hướng dẫn [Cấp phát Token từ Backend](/web/backend-provisioning) (hoặc API [Tạo tài khoản & lấy Token SDK](/open-api/v3/member-sdk#tao-tai-khoan-lay-token-sdk-one-step-provisioning)).

---

## 2. Giao diện dựng sẵn & Chế độ Headless

Mặc định, `<vbot-widget>` hoạt động với giao diện đóng gói sẵn trong **Shadow DOM**, không bị ảnh hưởng bởi CSS của website:

1. **Bàn phím số (Dialpad):** Nhập số, chọn hotline gọi đi và thực hiện cuộc gọi.
2. **Màn hình gọi đi / đàm thoại (Calling):** Hiển thị trạng thái (`dialing`, `ringing`, `in-call`), thời lượng gọi, tắt mic, bàn phím DTMF và gác máy.
3. **Màn hình cuộc gọi đến (Incoming):** Hiển thị số và tên người gọi, nút nghe / từ chối kèm nhạc chuông.
4. **Bong bóng thu nhỏ (Floating Bubble):** Hiển thị ở góc màn hình khi thu nhỏ cuộc gọi đang đàm thoại (hỗ trợ kéo thả).
5. **Thông báo (Toast):** Cảnh báo quyền micro, mất kết nối hoặc thông báo hệ thống.

```javascript
const widget = document.querySelector("vbot-widget");

// Mở bàn phím hoặc khôi phục màn hình cuộc gọi đang diễn ra
widget.showCallUI();

// Đóng giao diện (thu nhỏ cuộc gọi về dạng bong bóng nổi)
widget.dismissCallUI();
```

| Tiêu chí | Giao diện dựng sẵn (`headless: false`) | Chế độ Headless (`headless: true`) |
| :--- | :--- | :--- |
| **Giao diện** | Tự render Dialpad, Calling, Incoming, Toast, Floating Bubble | Ẩn hoàn toàn, không render HTML ra trang |
| **Điều khiển** | Thao tác trực tiếp qua nút bấm trên UI của SDK | Tự dựng UI và gọi phương thức (`makeCall`, `answerCall`, `hangupCall`) |
| **Thông báo** | SDK tự hiển thị Toast | Không hiển thị Toast, SDK phát sự kiện (`vbot:onInfo`, `vbot:onWarning`...) |
| **Phù hợp với** | Tích hợp nhanh, dùng luôn giao diện có sẵn | Tự thiết kế UI riêng theo giao diện website/CRM |

---

## 3. Cấu hình Widget

Cấu hình qua thuộc tính `config` (chuỗi JSON), thuộc tính HTML trực tiếp hoặc cập nhật tại runtime bằng `widget.updateWidgetConfig(...)`:

```html
<vbot-widget
  token="YOUR_ACCESS_TOKEN"
  config='{"autoShowDialpad": false, "themeMode": "auto"}'
></vbot-widget>
```

### Bảng cấu hình (`VBotWidgetConfig`)

| Thuộc tính | Kiểu dữ liệu | Mặc định | Mô tả |
| :--- | :--- | :--- | :--- |
| `autoShowDialpad` | `boolean` | `false` | Tự động mở bàn phím số khi kết nối thành công. |
| `headless` | `boolean` | `false` | Bật chế độ không giao diện (chỉ giữ kết nối và âm thanh ngầm). |
| `themeMode` | `'auto' \| 'light' \| 'dark'` | `'auto'` | Chế độ sáng/tối (`'auto'` đồng bộ theo class `.dark` của thẻ `<html>`). |
| `zIndex` | `number \| string` | `2147483000` | Giá trị `z-index` của widget. |
| `externalCallId` | `string` | `undefined` | Mã định danh cuộc gọi từ CRM cho cuộc gọi đi tiếp theo. |
| `debug` | `boolean` | `false` | In log chi tiết của SDK ra Console với tiền tố `[VBot-SDK]`. |
| `enableFloatingBubble` | `boolean` | `true` | Bật/tắt bong bóng cuộc gọi thu nhỏ khi ẩn màn hình gọi. |
| `overlayPositions` | `object` | _Xem dưới_ | Vị trí hiển thị các khung popup (`dialpad`, `incoming`, `calling`). |
| `overlayMargins` | `object` | _Xem dưới_ | Khoảng cách (`px`) cho từng khung popup. |
| `ringtoneUrl` | `string` | _Sẵn có_ | URL nhạc chuông tùy chỉnh cho cuộc gọi đến. |
| `holdMusicUrl` | `string` | _Sẵn có_ | URL nhạc chờ tùy chỉnh khi gọi đi. |
| `ringtoneVolume` | `number` | `0.8` | Âm lượng nhạc chuông (`0`–`1`). |
| `holdMusicVolume` | `number` | `0.8` | Âm lượng nhạc chờ (`0`–`1`). |

### Thuộc tính HTML, Z-Index & Chế độ Debug

Ngoài đối tượng `config` JSON, có thể truyền nhanh qua HTML Attribute hoặc CSS Variable:

```html
<vbot-widget
  token="YOUR_ACCESS_TOKEN"
  debug
  z-index="100000"
  external-call-id="CRM_CALL_12345"
  style="--vbot-z-index: 100000;"
></vbot-widget>
```

### Vị trí hiển thị (`overlayPositions`)

Giá trị hỗ trợ: `center`, `top-left`, `top-center`, `top-right`, `bottom-left`, `bottom-center`, `bottom-right`.

```json
{
  "overlayPositions": {
    "dialpad": "bottom-right",
    "calling": "bottom-right",
    "incoming": "bottom-right"
  },
  "overlayMargins": {
    "dialpad": { "bottom": 88, "right": 24 },
    "calling": { "bottom": 88, "right": 24 },
    "incoming": { "bottom": 88, "right": 24 }
  }
}
```

---

**Bước tiếp theo:**
- [Tham chiếu API & Mã lỗi](/web/web-sdk-reference) — Toàn bộ phương thức, Custom Events, `CallData` và 30 mã lý do kết thúc
- [Headless, Theme & Framework](/web/web-sdk-frameworks) — Tự xây UI, CSS Variables, Next.js, React Portal, Vue Teleport & TypeScript
- [Cấu hình Backend (Token)](/web/backend-provisioning) — Cấp phát Token SDK, nạp tiền và gán hotline từ máy chủ đối tác
- [Changelog](/web/changelog) — Lịch sử các phiên bản Web SDK
