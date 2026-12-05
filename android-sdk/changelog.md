---
outline: deep
---

# Changelog

Trang này ghi lại các thay đổi của VBot Android SDK. Vui lòng theo dõi để cập nhật tích hợp kịp thời.

## v2.0.0

### Tính năng mới & Cải tiến

- **Hợp nhất hoàn toàn Public API trên `VBotClient` & `ClientListener`:** Toàn bộ thao tác gọi thoại tổng đài, gọi thoại/video 1-1, **Cuộc gọi nhóm** và **Phòng họp trực tuyến** được đưa về một bề mặt chuẩn duy nhất trên `VBotClient`, kèm một listener duy nhất `ClientListener` (hỗ trợ cả Kotlin callback, coroutine `*Await` ném `VBotException`, và Java thuần qua các lớp `Builder`).
- **Giao diện cuộc gọi mặc định đồng nhất + PiP:** Bổ sung giao diện cuộc gọi mặc định thống nhất cho cả cuộc gọi tổng đài lẫn gọi 1-1/nhóm & phòng họp, hỗ trợ thu nhỏ PiP (`onActiveUiDismissed()`) và mở lại bằng `openActiveCallUI(context)`.
- **Trải nghiệm Cuộc gọi nhóm liền mạch:** Khi cuộc gọi 1-1 thêm người tham gia, SDK phát `onCallUpgradedToGroup(callId, roomCode)` và khi kết thúc chỉ phát `onCallEnded(reason, endedBy)`, tách biệt hoàn toàn với luồng Phòng họp.
- **Thao tác Phòng họp trực tiếp trên `VBotClient`:** Hỗ trợ `createMeeting`, `joinMeeting`, `joinAsGuest`, `leaveMeeting` và bổ sung `endMeetingForAll` cho chủ phòng.
- **Chuẩn hóa hàm điều khiển media & cuộc gọi:** Thống nhất `setMuted(muted)` (`true` = tắt mic), `isMuted()`, `setSpeakerEnabled(enabled)`, `isSpeakerOn()`, `answerCall()`, `declineCall(isBusy)`, `endCall()`, `hasActiveCall()`, `getDuration()` và `callerName()`.
- **Bảng mã lỗi chuẩn theo Server (`VBotEndCallReason`):** Dùng trực tiếp mã lỗi gốc từ máy chủ (`-1`, `400..419`, `429`, `480`, `486`, `487`, `500`, `502`, `503`, `603`), bổ sung các mã mới (`2045..2052`: `featureUnavailable`, `waitingRoomRequired`, `waitingRoomRejected`, `waitingRoomTimeout`, `roomEnded`, `removedFromRoom`, `acceptedElsewhere`, `networkError`), và chuẩn hóa tên case (`normal`, `forbidden`, `authenticationFailed`, `reportIncomingCallFailed`, `callActionFailed`).
- **Thông báo đẩy hợp nhất (`handlePushNotification`):** Bổ sung `updatePushToken(token)` và `handlePushNotification(data): VBotPushDispatchResult` (`handled`, `channel: SIP / MEET / IGNORED`) định tuyến tự động cả cuộc gọi tổng đài lẫn 1-1/Cuộc gọi nhóm và kiểm soát loại trừ lẫn nhau (`anotherCallInProgress` `2011`).
- **Chế độ Custom UI (`useCustomUI = true` / `presentUI = false`):** Tắt hoàn toàn các màn hình UI mặc định của SDK (gồm màn hình cuộc gọi đến và màn hình xem trước thiết bị; hệ thống vẫn hiển thị thông báo cuộc gọi đến trỏ về launcher Activity của ứng dụng) để ứng dụng tự dựng giao diện qua `VBotClient` / `ClientListener` (tổng đài) và `VBotPhoneMeet.from(client)` (1-1/nhóm & phòng họp).
- **2 Artifact độc lập & bảo mật cấu hình:**
  - `com.github.VBotDevTeam:VBotPhoneSDKAndroid-Public:2.0.0` (`minSdk 23`, `compileSdk 34`, không kéo `kotlinx-coroutines`).
  - `com.github.VBotDevTeam:VBotPhoneSDKAndroid-Meet:2.0.0` (`minSdk 24`, `compileSdk 35`, Java 17).
  - `VBotConfig.customBaseUrl` bắt buộc dùng `https://` ở bản phát hành (`Release`); dữ liệu phiên (`PREFS_NAME.xml`) được tự động loại trừ khỏi Google Auto Backup.

### Thay đổi không tương thích ngược so với `1.x`

Phiên bản major `2.0.0` gỡ bỏ các API cũ của `1.x`. Khi nâng cấp từ `1.x`, vui lòng cập nhật theo bảng ánh xạ sau:

| API `1.x` đã gỡ bỏ | API `2.0.0` thay thế |
| --- | --- |
| `connect(token, push, completion)` (`String`) | `connect(token, tokenFirebase, completion)` (`Unit`, đọc tên qua `userDisplayName()`) / `connectAwait(...)` |
| `suspend getHotlines(): List<Hotline>?` | `getHotlines(completion)` / `suspend getHotlinesAwait(): List<Hotline>` |
| `startOutgoingCall(hotline, phone, ...)` | `startCall(phone, hotline, externalCallId, completion)` / `startCallAwait(...)` |
| `declineIncomingCall(isBusy)` | `declineCall(isBusy, completion)` |
| `muteCall(true)` *(mở mic)* / `isCallMute()` | `setMuted(true)` *(tắt mic)* / `isMuted()` |
| `onOffSpeaker(enable)` | `setSpeakerEnabled(enabled)` |
| `callName()` | `callerName()` |
| `isCall()` | `hasActiveCall()` |
| `notificationCall(map)` | `handlePushNotification(data)` |
| `onCallEnded(reason)` *(1 tham số)* | `onCallEnded(reason, endedBy)` *(2 tham số)* |

::: tip Dependency `2.0.0`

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
- Bổ sung các mã trạng thái kết thúc cuộc gọi mới vào `VBotEndCallReason`: `userNotInGroup (2043)` và `doNotCall (2044)` *(từ `2.0.0` chuẩn hóa theo mã gốc của server lần lượt là `417` và `419`)*.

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

- Bổ sung các sự kiện mới vào `VBotEndCallReason`.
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
- SDK ánh xạ mã phản hồi cuối cùng từ tổng đài: ví dụ `486` → `busy` / `callee`, `487` → `callerCanceled` / `caller`, `500` → `connectionError` / `server`.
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

- **Thin/Shaded AAR — tích hợp một dòng, hết xung đột thư viện:** Toàn bộ thư viện mạng và tuần tự hóa bên thứ ba được đóng gói sẵn trong SDK dưới namespace riêng (`com.vpmedia.sdkvbot.shaded.*`). Bạn **chỉ khai một dòng** dependency, **không cần** khai lại thư viện nào và **không còn** lỗi "Duplicate class" hay bị ép hạ cấp okio/okhttp.
- **Callback `onCallEnded(reason: EndCallReason)`** trả mã kết thúc cuộc gọi, và **`onExternalCallId`** fire khi có cuộc gọi đến.

### Cập nhật

- **Chuyển repository sang `raw.githubusercontent.com`** (Maven tĩnh, không cần credential), thay cho `jitpack.io`.
- `disconnect()` dùng completion `VBotCompletion` thay cho `onSuccess`/`onFailure`.
- `startOutgoingCall(hotline, phone, externalCallId, completion)` là API gọi đi chính thức; `startCall(...)`, `connect(token, push)` không completion, `disconnect(): Boolean`, `isCall()` được đánh dấu `@Deprecated`.
- SDK **không** tự khai `FirebaseMessagingService` — app sở hữu service và chuyển tiếp payload cuộc gọi vào `notificationCall(map)`, không tranh chấp `MESSAGING_EVENT` với `firebase_messaging` sẵn có.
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
