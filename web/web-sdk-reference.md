---
outline: deep
---

# Tham chiếu API & Mã lỗi

Tài liệu tra cứu đầy đủ các phương thức, sự kiện, cấu trúc `CallData` và bảng mã lý do kết thúc cuộc gọi của **VBot Web SDK (`1.x`)**.

## 1. Phương thức trên `<vbot-widget>`

Gọi trực tiếp qua DOM element của `<vbot-widget>`:

```javascript
const widget = document.querySelector("vbot-widget");
```

| Tên phương thức | Tham số | Kiểu trả về | Mô tả |
| :--- | :--- | :--- | :--- |
| `updateWidgetConfig(config)` | `VBotWidgetConfig` | `void` | Cập nhật cấu hình widget tại runtime. |
| `makeCall(phone, hotline?, externalCallId?)` | `string, string?, string?` | `Promise<void>` | Thực hiện cuộc gọi đi tới số `phone`. `hotline` và `externalCallId` tùy chọn để đối soát trên CRM. |
| `answerCall()` | - | `Promise<void>` | Chấp nhận cuộc gọi đến. |
| `hangupCall()` | - | `Promise<void>` | Kết thúc cuộc gọi hiện tại hoặc từ chối cuộc gọi đến. |
| `sendDTMF(tone)` | `string` | `void` | Gửi tín hiệu DTMF khi đang đàm thoại. |
| `getHotlines()` | - | `Promise<Hotline[]>` | Trả về danh sách hotline được cấu hình cho tài khoản. |
| `showCallUI()` | - | `void` | Mở giao diện bàn phím số hoặc khôi phục màn hình cuộc gọi. |
| `dismissCallUI()` | - | `void` | Ẩn giao diện overlay của widget. |
| `setAudioInputDevice(deviceId)` | `string` | `Promise<boolean>` | Thay đổi thiết bị microphone bằng Device ID. |
| `setAudioOutputDevice(deviceId)` | `string` | `Promise<boolean>` | Thay đổi thiết bị loa/tai nghe bằng Device ID. |
| `toggleMuteMicrophone()` | - | `void` | Bật/tắt mic cho cuộc gọi hiện tại. |
| `isMicrophoneMuted()` | - | `boolean` | Kiểm tra mic hiện tại có đang bị tắt tiếng hay không. |
| `setDialHotline(hotline)` | `string \| null` | `void` | Thay đổi hotline đang chọn trên bàn phím quay số. |
| `getCallState()` | - | `string` | Lấy trạng thái cuộc gọi hiện tại (`idle`, `dialing`, `ringing`, `in-call`, `ended`). |
| `getCallData()` | - | `CallData \| null` | Lấy thông tin chi tiết cuộc gọi hiện tại. |

<div class="note">
<strong>Quy chuẩn <code>externalCallId</code>:</strong>
<ul>
  <li>Độ dài tối đa: <strong>32 ký tự</strong>.</li>
  <li>Chỉ gồm chữ thường (<code>a</code>–<code>z</code>) và số (<code>0</code>–<code>9</code>).</li>
  <li>Không chứa ký tự đặc biệt, chữ in hoa hoặc khoảng trắng.</li>
</ul>
</div>

---

## 2. Sự kiện (`CustomEvent`)

Thẻ `<vbot-widget>` phát ra các Custom Event để theo dõi trạng thái và tích hợp với CRM:

```javascript
widget.addEventListener("vbot:onCallIncoming", (event) => {
  console.log("Thông tin cuộc gọi đến:", event.detail);
});
```

### Danh sách sự kiện

| Tên sự kiện | Dữ liệu kèm theo (`event.detail`) | Mô tả sự kiện |
| :--- | :--- | :--- |
| `vbot:onDial` | `{ phoneNumber: string }` | Kích hoạt khi người dùng bấm nút Gọi trên bàn phím số mặc định của SDK (có thể hủy). |
| `vbot:onConnecting` | - | Bắt đầu khởi tạo kết nối tới tổng đài. |
| `vbot:onConnected` | - | Kết nối tới máy chủ tổng đài thành công. |
| `vbot:onDisconnected` | - | Ngắt kết nối khỏi máy chủ tổng đài. |
| `vbot:onUserConnected` | - | Tài khoản đã đăng ký online thành công. |
| `vbot:onUserDisconnected` | - | Tài khoản đã ngắt đăng ký (offline). |
| `vbot:onUserConnectionFailed` | `{ error: string }` | Đăng ký tài khoản thất bại. |
| `vbot:onCallIncoming` | `{ callData: CallData }` | Có cuộc gọi đến từ khách hàng. |
| `vbot:onCallProgress` | `{ callData: CallData }` | Đang đổ chuông cuộc gọi đi. |
| `vbot:onCallAccepted` | `{ callData: CallData }` | Cuộc gọi đã được kết nối (nghe máy). |
| `vbot:onCallEnded` | `{ callData: CallData }` | Cuộc gọi kết thúc thành công hoặc kết thúc sau khi thất bại. |
| `vbot:onCallFailed` | `{ error: string, callData: CallData }` | Cuộc gọi thất bại (bận, từ chối, lỗi kết nối hoặc micro...). Xem thứ tự sự kiện bên dưới. |
| `vbot:onCallStateChange` | `{ state: CallState }` | Trạng thái cuộc gọi thay đổi (`idle`, `dialing`, `ringing`, `in-call`, `ended`). |
| `vbot:onCallDuration` | `{ duration: number }` | Cập nhật thời gian gọi theo giây. |
| `vbot:onHotlinesUpdated` | `{ hotlines: Hotline[] }` | Danh sách hotline khả dụng đã được tải xong. |
| `vbot:onError` | `{ message: string }` | Có lỗi hệ thống phát sinh từ SDK. |
| `vbot:onWarning` | `{ message: string }` | Cảnh báo hệ thống phát sinh từ SDK. |
| `vbot:onInfo` | `{ message: string }` | Thông báo trạng thái hoặc thông tin hệ thống (ví dụ: cuộc gọi nhỡ). |

### Thứ tự sự kiện khi cuộc gọi lỗi

Khi cuộc gọi thất bại, SDK phát sự kiện theo thứ tự:

1. Phát **`vbot:onCallFailed`** trước tiên kèm thông tin lỗi và `callData`:
   ```javascript
   widget.addEventListener("vbot:onCallFailed", (event) => {
     const { error, callData } = event.detail;
     console.error("Lỗi cuộc gọi:", error);
     console.log("Mã lý do kết thúc:", callData.endReason); // VBotEndCallReasonKey
     console.log("Phía kết thúc:", callData.endedBy);       // VBotCallEndParty
     console.log("Mã phản hồi:", callData.code);            // ví dụ: 486, 408, 603...
   });
   ```
2. Sau đó, SDK giải phóng media stream, đưa trạng thái về `idle` và phát **`vbot:onCallEnded`** (với `callData.status` là `'failed'`).

::: tip Trường hợp không phát `vbot:onCallFailed`
- **Cuộc gọi nhỡ (`incoming_call_timeout`)**: Cuộc gọi đến hết thời gian chờ, SDK chỉ phát `vbot:onInfo` và `vbot:onCallEnded` (không phát `vbot:onCallFailed` để tránh nhầm với lỗi đường truyền).
- **Người gọi tự hủy (`caller_canceled`)**: Người gọi dập máy trước khi đối phương bắt máy, SDK chuyển thẳng về `vbot:onCallEnded`.
:::

### Can thiệp cuộc gọi (`vbot:onDial`)

Sự kiện `vbot:onDial` hỗ trợ `event.preventDefault()` để hoãn cuộc gọi. Thường dùng khi cần gọi API backend tạo trước lịch sử cuộc gọi và lấy `externalCallId`:

```javascript
widget.addEventListener("vbot:onDial", async (event) => {
  // 1. Hoãn cuộc gọi
  event.preventDefault();

  const phoneNumber = event.detail.phoneNumber;

  try {
    // 2. Tạo lịch sử cuộc gọi trên CRM và lấy ExternalCallId
    const res = await VbotService.createCallHistory({
      phoneNumber,
      ContextType: currentContextType,
      EntityId: currentEntityId,
    });

    // 3. Thực hiện cuộc gọi kèm ExternalCallId
    widget.makeCall(phoneNumber, undefined, res.ExternalCallId);
  } catch (error) {
    console.error("Lỗi khởi tạo cuộc gọi:", error);
  }
});
```

---

## 3. Đối tượng `CallData`

| Trường | Kiểu dữ liệu | Mô tả |
| :--- | :--- | :--- |
| `id` | `string` | ID định danh duy nhất của cuộc gọi trong phiên chạy SDK. |
| `phoneNumber` | `string` | Số điện thoại đối tác (số khách hàng gọi đến hoặc số đang gọi đi). |
| `displayName` | `string \| undefined` | Tên hiển thị của đối tác (nếu có). |
| `direction` | `'incoming' \| 'outgoing'` | Hướng cuộc gọi (`incoming` là cuộc gọi đến, `outgoing` là cuộc gọi đi). |
| `startTime` | `Date` | Thời điểm bắt đầu phiên kết nối cuộc gọi. |
| `endTime` | `Date \| undefined` | Thời điểm cuộc gọi kết thúc. |
| `externalCallId` | `string \| undefined` | ID cuộc gọi từ hệ thống CRM bên ngoài truyền vào khi gọi đi, hoặc trong thông tin cuộc gọi đến. |
| `status` | `CallState` | Trạng thái cuối của cuộc gọi (`'dialing'`, `'ringing'`, `'in-call'`, `'ended'`, `'failed'`). |
| `endReason` | `VBotEndCallReasonKey` | Mã lý do kết thúc cuộc gọi chuẩn hóa (xem bảng tra cứu bên dưới). |
| `endedBy` | `VBotCallEndParty` | Phía kích hoạt kết thúc cuộc gọi (`'caller'`, `'callee'`, `'server'`, `'carrier'`, `'system'`, `'unknown'`). |
| `code` | `number \| undefined` | Mã phản hồi chuẩn (ví dụ: `200`, `486`, `408`, `402`, `403`...). |
| `errorMessage` | `string \| undefined` | Chuỗi thông báo lỗi chi tiết khi cuộc gọi kết thúc không thành công. |

---

## 4. Mã lý do kết thúc cuộc gọi

### Phía kết thúc (`VBotCallEndParty`)

| Giá trị (`endedBy`) | Phía kết thúc | Mô tả thực tế |
| :--- | :--- | :--- |
| `'caller'` | Người gọi | Người khởi tạo cuộc gọi chủ động dập máy hoặc hủy kết nối. |
| `'callee'` | Người nhận | Người nhận cuộc gọi bấm từ chối hoặc chủ động gác máy. |
| `'server'` | Máy chủ VBot | Tổng đài VBot chủ động ngắt cuộc gọi (hết số dư, gói cước hết hạn, chặn cuộc gọi...). |
| `'carrier'` | Nhà mạng viễn thông | Nhà mạng di động/cố định từ chối kết nối (thuê bao không liên lạc được, nhà mạng không hỗ trợ hướng gọi...). |
| `'system'` | Hệ thống Client SDK | Hệ thống phát hiện sự cố trên thiết bị người dùng (hết thời gian chờ, lỗi micro, gián đoạn kết nối...). |
| `'unknown'` | Không xác định | Không đủ dữ liệu để xác định chính xác phía kết thúc. |

### Danh mục mã lý do (`VBotEndCallReasonKey`)

| Mã lý do (`endReason`) | Mã phản hồi (`code`) | Phía kết thúc điển hình (`endedBy`) | Ý nghĩa & Mô tả chi tiết |
| :--- | :--- | :--- | :--- |
| `normal` | `200` | `caller` / `callee` | Cuộc gọi hoàn thành và kết thúc bình thường. |
| `busy` | `486` | `callee` | Thuê bao bận, đang trong cuộc gọi khác hoặc bấm bận. |
| `caller_canceled` | `487` | `caller` | Người gọi chủ động dập máy/hủy gọi trước khi người nhận bắt máy. |
| `decline` | `603` | `callee` | Người nhận chủ động bấm từ chối cuộc gọi đến. |
| `temporarily_unavailable` | `480` | `carrier` | Thuê bao tạm thời không liên lạc được hoặc ngoài vùng phủ sóng. |
| `destination_not_found` | `404` | `carrier` / `server` | Số điện thoại đích không tồn tại hoặc không tìm thấy trên hệ thống viễn thông. |
| `destination_gone` | `410` | `server` | Số điện thoại hoặc tài khoản đích không còn hoạt động trên hệ thống. |
| `recipient_absent` | `480` | `carrier` | Người nhận không có mặt hoặc thiết bị không đăng ký online. |
| `time_out` | `408` | `system` / `server` | Hết thời gian chờ thiết lập cuộc gọi đi mà không có phản hồi từ máy chủ. |
| `incoming_call_timeout` | `408` | `system` | Cuộc gọi đến đổ chuông hết thời gian chờ mà không có nhân viên bắt máy (Cuộc gọi nhỡ). |
| `do_not_disturb` | `480` | `carrier` / `callee` | Thuê bao đích đang bật chế độ Không làm phiền (DND). |
| `do_not_call` | `603` | `server` / `carrier` | Số điện thoại nằm trong danh sách từ chối nhận cuộc gọi (DNC). |
| `recipient_blocks_calls` | `603` | `carrier` / `callee` | Thuê bao đích chặn cuộc gọi đến từ hotline/số này. |
| `insufficient_balance` | `402` | `server` | Tài khoản hoặc nhánh gọi không đủ số dư để thực hiện cuộc gọi. |
| `package_expired` | `403` | `server` | Gói cước dịch vụ tổng đài VBot đã hết hạn. |
| `project_expired` | `403` | `server` | Dự án tổng đài đã hết hạn hoặc tạm dừng hoạt động. |
| `unauthenticated` | `401` / `403` | `server` | Xác thực cuộc gọi thất bại, token hoặc thông tin xác thực không hợp lệ. |
| `member_not_activated` | `403` | `server` | Tài khoản thành viên chưa được kích hoạt trên hệ thống VBot. |
| `member_not_in_project` | `403` | `server` | Thành viên không thuộc dự án tổng đài này. |
| `user_not_in_group` | `403` | `server` | Người dùng không thuộc nhóm cuộc gọi được cấu hình. |
| `hotline_telco_not_supported` | `488` | `server` / `carrier` | Hotline được chọn không hỗ trợ hướng gọi tới nhà mạng của thuê bao đích. |
| `telco_not_found` | `404` | `server` | Không xác định được nhà mạng của số điện thoại đích. |
| `call_interval_not_allowed` | `403` | `server` | Khoảng cách giữa các cuộc gọi không được phép (gọi liên tiếp quá nhanh). |
| `incorrect_information` | `400` | `server` | Thông tin cuộc gọi hoặc cú pháp số điện thoại không hợp lệ. |
| `invalid_parameter` | `488` | `server` | Tham số yêu cầu thiết lập cuộc gọi không hợp lệ. |
| `connection_error` | `500` / `503` | `system` / `server` | Lỗi kết nối cuộc gọi hoặc máy chủ đang quá tải. |
| `transmission_error` | `500` | `system` / `carrier` | Lỗi truyền dẫn gói tin media hoặc sự cố hạ tầng viễn thông. |
| `microphone_permission_denied` | `0` | `system` | Người dùng từ chối cấp quyền truy cập Microphone trên trình duyệt. |
| `network_error` | `0` | `system` | Mất kết nối Internet hoặc gián đoạn kết nối tới máy chủ tổng đài. |
| `unknown_error` | `0` | `unknown` | Lỗi khác không xác định. |

---

**Xem thêm:**
- [Bắt đầu nhanh & Cấu hình](/web/web-sdk) - Nhúng widget và cấu hình cơ bản
- [Headless, Theme & Framework](/web/web-sdk-frameworks) - Chế độ Headless, CSS Variables và tích hợp React/Next.js/Vue
