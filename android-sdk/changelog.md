---
outline: deep
---

# Changelog

Trang này ghi lại các thay đổi của VBot Android SDK. Vui lòng theo dõi để cập nhật tích hợp kịp thời.

## v1.1.5

_Ngày phát hành: 27/10/2026_

### Tính năng mới & Cải tiến

- Cải thiện khả năng xử lý và tự động giải phóng cuộc gọi khi kết nối mạng bị gián đoạn hoặc thay đổi.
- Bổ sung các mã trạng thái kết thúc cuộc gọi mới vào `VBotEndCallReason`: `userNotInGroup (2043)` và `doNotCall (2044)`.

::: tip Cập nhật dependency

```groovy
implementation 'com.github.VBotDevTeam:VBotPhoneSDKAndroid-Public:1.1.5'
```

:::

## v1.1.4

_Ngày phát hành: 15/09/2026_

### Tính năng mới & Cải tiến

- Hỗ trợ chuẩn **16 KB page size** cho Android 15+.

::: tip Cập nhật dependency

```groovy
implementation 'com.github.VBotDevTeam:VBotPhoneSDKAndroid-Public:1.1.4'
```

:::

## v1.1.3

_Ngày phát hành: 11/09/2026_

### Tính năng mới & Cải tiến

- Bổ sung các sự kiện mới vào VBotEndCallReason.
- Xử lý rớt mạng.

::: tip Cập nhật dependency

```groovy
implementation 'com.github.VBotDevTeam:VBotPhoneSDKAndroid-Public:1.1.3'
```

:::

## v1.1.2

_Ngày phát hành: 03/08/2026_

### Tính năng mới

- Callback `onCallEnded(reason: VBotEndCallReason, endedBy: VBotCallEndParty)` cho biết nguyên nhân và bên kết thúc cuộc gọi. Callback một tham số cũ vẫn tương thích ngược.
- Chuẩn hóa ánh xạ nguyên nhân và bên kết thúc cuộc gọi (ví dụ: `busy` / `callee`, `callerCanceled` / `caller`, `connectionError` / `server`).
- `VBotEndCallReason` và `VBotCallEndParty` có `key` và `description` public để hiển thị và analytics.

::: tip Cập nhật dependency

```groovy
implementation 'com.github.VBotDevTeam:VBotPhoneSDKAndroid-Public:1.1.2'
```

:::

## v1.1.1

_Ngày phát hành: 30/07/2026_

### Cập nhật

- **`EndCallReason` đổi tên thành `VBotEndCallReason`**, toàn bộ 23 case chuyển sang camelCase khớp iOS SDK: `Normal` → `normaly`, `Busy` → `busy`, `Unknown` → `unknownError`, `TimeOut` → `timeOut`… Sau bản này, tên case và mã số giống hệt iOS nên logic xử lý mã lỗi dùng chung được cho cả hai nền tảng.
- **`VBotEndCallReason` có thêm `description`** — mô tả lỗi dạng câu, dùng thay cho việc đọc `.name`.
- `onErrorCode(code, message)` và `VBotError.message` trả mô tả lỗi dạng câu rõ ràng thay cho tên mã hằng số.
- `VBotError` có thêm factory `VBotError.from(reason)` và `VBotError.api(code, description)`.

::: warning Nâng cấp từ 1.1.0
App đang khai `onCallEnded(reason: EndCallReason)` hoặc match case theo tên cũ (`Normal`, `Busy`, `Unknown`…) cần đổi sang `VBotEndCallReason` và tên camelCase tương ứng. Nếu đang so sánh mã số, lưu ý `microphonePermissionDenied` đổi từ `999` thành `9999`.
:::

::: tip Cập nhật dependency

```groovy
implementation 'com.github.VBotDevTeam:VBotPhoneSDKAndroid-Public:1.1.1'
```

:::

## v1.1.0

_Ngày phát hành: 26/07/2026_

### Tính năng mới

- **Đóng gói độc lập — tích hợp một dòng, tránh xung đột thư viện:** Chỉ cần khai báo **một dòng** dependency của SDK, không cần cài đặt thêm các thư viện phụ thuộc đi kèm và tránh lỗi trùng lặp phiên bản với ứng dụng.
- **Callback `onCallEnded(reason: EndCallReason)`** trả mã kết thúc cuộc gọi, và **`onExternalCallId`** kích hoạt khi có cuộc gọi đến.

### Cập nhật

- **Chuyển repository sang `raw.githubusercontent.com`** (Maven tĩnh, không cần credential), thay cho `jitpack.io`.
- `disconnect()` dùng completion `VBotCompletion` thay cho `onSuccess`/`onFailure`.
- `startOutgoingCall(hotline, phone, externalCallId, completion)` là API gọi đi chính thức; `startCall(...)`, `connect(token, push)` không completion, `disconnect(): Boolean`, `isCall()` được đánh dấu `@Deprecated`.
- Ứng dụng tự quản lý `FirebaseMessagingService` và chuyển tiếp payload cuộc gọi vào `notificationCall(map)`, tránh xung đột khi tích hợp cùng `firebase_messaging`.
- Tự động đính kèm quy tắc ProGuard/R8 — ứng dụng **không cần** khai báo thêm rule thủ công khi bật minify.

::: warning Nâng cấp từ 1.0.x
Xoá toàn bộ các thư viện phụ trợ và cấu hình `exclude` không còn cần thiết từ bản cũ; đồng thời đổi repository từ `jitpack.io` sang `raw.githubusercontent.com`.
:::

::: tip Cập nhật dependency

```groovy
implementation 'com.github.VBotDevTeam:VBotPhoneSDKAndroid-Public:1.1.0'
```

:::

## v1.0.12

_Ngày phát hành: 06/07/2026_

### Tính năng mới

- **Hỗ trợ cấu hình môi trường API & Custom Base URL:** Thêm lớp `VBotConfig` và enum `VBotEnvironment` hỗ trợ cấu hình nhanh môi trường kết nối (PRODUCTION, STAGING, SANDBOX) hoặc thiết lập API URL tùy chỉnh qua `customBaseUrl` khi gọi hàm `setup(config)`.

### Cập nhật

- Nâng cấp dependency: `VBotPhoneSDKAndroid-Public:1.0.12`

::: tip Cập nhật dependency

```groovy
implementation 'com.github.VBotDevTeam:VBotPhoneSDKAndroid-Public:1.0.12'
```

:::

## v1.0.11

_Ngày phát hành: 13/02/2026_

### Tính năng mới

- Hàm `startOutgoingCall` hỗ trợ tham số `externalCallId` (tùy chọn), cho phép truyền mã cuộc gọi từ hệ thống bên ngoài để liên kết dữ liệu

### Cập nhật

- Nâng cấp dependency: `VBotPhoneSDKAndroid-Public:1.0.11`

::: tip Cập nhật dependency

```groovy
implementation 'com.github.VBotDevTeam:VBotPhoneSDKAndroid-Public:1.0.11'
```

:::
