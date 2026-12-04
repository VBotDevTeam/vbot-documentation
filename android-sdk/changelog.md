---
outline: deep
---

# Changelog

Trang này ghi lại các thay đổi của VBot Android SDK. Vui lòng theo dõi để cập nhật tích hợp kịp thời.

## v2.0.0 (Dự kiến / Beta)

_Trạng thái: **Dự kiến (Beta)** — đang hoàn thiện trước khi phát hành chính thức lên kho Maven GitHub._

::: warning Phiên bản Dự kiến / Beta
`v2.0.0` hiện **chưa được phát hành chính thức** lên repository Maven công khai. Với các ứng dụng đang chạy ổn định trên môi trường Production, vui lòng tiếp tục sử dụng phiên bản `1.1.5`.
:::

### Tính năng mới & Cải tiến

- **Hợp nhất VBot Phone & VBot Meet qua Zero-Config SSO:** Chỉ cần gọi `client.connect(token, tokenFirebase)` một lần, SDK tự động kích hoạt phiên gọi thoại/video & phòng họp khi dự án VBot của bạn đã bật tính năng này (không cần đăng nhập riêng).
- **Cung cấp 2 Artifact độc lập theo nhu cầu:**
  - `com.github.VBotDevTeam:VBotPhoneSDKAndroid-Public:2.0.0` (`minSdk 23`, `compileSdk 34`): chỉ gọi thoại tổng đài, gọn nhẹ, tương thích Kotlin 1.9+.
  - `com.github.VBotDevTeam:VBotPhoneSDKAndroid-Meet:2.0.0` (`minSdk 24`, `compileSdk 35`, Java 17): trọn bộ gọi thoại tổng đài + gọi thoại/video 1-1, nâng cấp liền mạch thành **Cuộc gọi nhóm**, **Phòng họp trực tuyến**, **Tham gia với tư cách khách** (`joinAsGuest`) và Picture-in-Picture (PiP).
- **Đẩy thông báo hợp nhất (Unified FCM):** Bổ sung `updatePushToken(token)` và `handlePushNotification(data)` (`notificationCall(map)` tiếp tục tương thích ngược) để tự động phân luồng thông báo cuộc gọi tổng đài và cuộc gọi thoại/video đến, đồng thời kiểm soát loại trừ lẫn nhau (`anotherCallInProgress`).
- **Hỗ trợ đầy đủ Kotlin & Java thuần:** Cung cấp API callback, Kotlin coroutine `*Await` và các lớp `Builder` (`VBotMeetCallOptions.Builder`, `VBotMeetRoomOptions.Builder`, `VBotMeetGuestOptions.Builder`) cho cả ứng dụng XML/ViewBinding lẫn Jetpack Compose.
- **Mở rộng `VBotConfig`:** Bổ sung tham số `enableMeet` (mặc định `true`) và `customMeetBaseUrl` (tùy chọn ghi đè URL dịch vụ gọi thoại/video & phòng họp).
- **Đồng bộ mã `VBotEndCallReason`:** Khớp 1:1 tên case và mã số với iOS SDK (`destinationNotFound = 2024`, ..., `userNotInGroup = 2043`, `doNotCall = 2044`).

::: tip Dependency (Dự kiến / Beta)

```groovy
// Lựa chọn A: Chỉ gọi thoại tổng đài (minSdk 23+)
implementation 'com.github.VBotDevTeam:VBotPhoneSDKAndroid-Public:2.0.0'

// Lựa chọn B: Đầy đủ gọi tổng đài + gọi thoại/video, Cuộc gọi nhóm & Phòng họp (minSdk 24+)
// (Đã tự động kéo VBotPhoneSDKAndroid-Public:2.0.0)
implementation 'com.github.VBotDevTeam:VBotPhoneSDKAndroid-Meet:2.0.0'
```

:::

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
- SDK map SIP final response/BYE: ví dụ `486` → `busy` / `callee`, `487` → `callerCanceled` / `caller`, `500` → `connectionError` / `server`.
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
- `onErrorCode(code, message)` và `VBotError.message` trả mô tả đọc được thay vì tên hằng số (ví dụ `"No response from server"` thay cho `"DataEmpty"`).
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

- **Thin/Shaded AAR — tích hợp một dòng, hết xung đột thư viện:** Toàn bộ thư viện bên thứ ba (retrofit, okhttp, okio, gson, rxjava, Java-WebSocket, slf4j…) được đóng gói sẵn trong SDK dưới namespace riêng (`com.vpmedia.sdkvbot.shaded.*`). Bạn **chỉ khai một dòng** dependency, **không cần** khai lại thư viện nào và **không còn** lỗi "Duplicate class" hay bị ép hạ cấp okio/okhttp.
- **Callback `onCallEnded(reason: EndCallReason)`** trả mã kết thúc cuộc gọi, và **`onExternalCallId`** fire khi có cuộc gọi đến.

### Cập nhật

- **Chuyển repository sang `raw.githubusercontent.com`** (Maven tĩnh, không cần credential), thay cho `jitpack.io`.
- `disconnect()` dùng completion `VBotCompletion` thay cho `onSuccess`/`onFailure`.
- `startOutgoingCall(hotline, phone, externalCallId, completion)` là API gọi đi chính thức; `startCall(...)`, `connect(token, push)` không completion, `disconnect(): Boolean`, `isCall()` được đánh dấu `@Deprecated`.
- SDK **không** tự khai `FirebaseMessagingService` — app sở hữu service và route payload noticall vào `notificationCall(map)`, không tranh chấp `MESSAGING_EVENT` với `firebase_messaging` sẵn có.
- Code nội bộ của SDK được obfuscate; consumer ProGuard rules đã kèm sẵn — app **không cần** khai thêm rule nào kể cả khi bật minify.

::: warning Nâng cấp từ 1.0.x
Xoá toàn bộ các dòng khai báo rxjava / gson / retrofit / okhttp / reactive-streams / timber mà tài liệu cũ yêu cầu, cùng mọi `exclude group: 'com.squareup.okio'`. Đổi repository từ `jitpack.io` sang `raw.githubusercontent.com`.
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
