---
outline: deep
---

# Nâng cấp & Changelog

> **Beta · Staging:** Áp dụng cho Android SDK `2.0.0` trên môi trường `VBotEnvironment.STAGING`. Xem lịch sử phát hành ổn định tại [Changelog Android SDK (1.x)](/android-sdk/changelog).

Trang này ghi lại các thay đổi dành cho nhà phát triển khi tích hợp **Android SDK v2.0.0 Beta**.

## v2.0.0 (Beta)

### Tính năng mới

- **Gọi thoại, gọi video 1-1 & Cuộc gọi nhóm:** Hỗ trợ gọi thoại/video giữa các tài khoản và mời thêm người tham gia ngay trong cuộc gọi.
- **Phòng họp trực tuyến:** Hỗ trợ tạo phòng họp (`createMeeting`), tham gia phòng họp bằng mã (`joinMeeting`) và tham gia với tư cách khách (`joinAsGuest`).
- **Giao diện tích hợp sẵn & Custom UI:** Cung cấp sẵn giao diện cuộc gọi video và phòng họp mặc định (hỗ trợ thu nhỏ và mở lại qua `openActiveCallUI`), hoặc tắt giao diện mặc định (`useCustomUI`) để ứng dụng tự thiết kế màn hình riêng ([hướng dẫn Custom UI](/v2-beta/android-sdk/custom-ui)).
- **Thông báo đẩy cho cuộc gọi 1-1/nhóm:** Bổ sung `updatePushToken` và `handlePushNotification` để nhận thông báo cuộc gọi đến cho cả tổng đài lẫn cuộc gọi 1-1/nhóm.
- **Tùy chọn gói cài đặt:** Bổ sung gói `VBotPhoneSDKAndroid-Meet` (đầy đủ tính năng gọi video, Cuộc gọi nhóm & Phòng họp) bên cạnh `VBotPhoneSDKAndroid-Public` (chỉ gọi thoại tổng đài).

### Thay đổi khi nâng cấp từ `1.x`

- Một số hàm trên `VBotClient` và `ClientListener` được đổi tên để gọn và nhất quán hơn.
- Bắt buộc sử dụng `https://` cho `customBaseUrl` trên bản release.

| API `1.x` | API `2.0.0` mới |
| --- | --- |
| `connect(token, push, completion)` *(trả tên qua callback)* | `connect(token, tokenFirebase, completion)` *(đọc tên qua `userDisplayName()`)* |
| `suspend getHotlines()` | `getHotlines(completion)` / `getHotlinesAwait()` |
| `startOutgoingCall(...)` | `startCall(...)` / `startCallAwait(...)` |
| `declineIncomingCall(isBusy)` | `declineCall(isBusy, completion)` |
| `muteCall(true)` *(bật mic)* / `isCallMute()` | `setMuted(true)` *(tắt mic)* / `isMuted()` |
| `onOffSpeaker(enable)` | `setSpeakerEnabled(enabled)` |
| `callName()` / `isCall()` | `callerName()` / `hasActiveCall()` |
| `notificationCall(map)` | `handlePushNotification(data)` |
| `onCallEnded(reason)` | `onCallEnded(reason, endedBy)` |

::: tip Khai báo Gradle `2.0.0`

```groovy
// Chỉ gọi thoại tổng đài
implementation 'com.github.VBotDevTeam:VBotPhoneSDKAndroid-Public:2.0.0'

// Đầy đủ gọi tổng đài + gọi thoại/video, Cuộc gọi nhóm & Phòng họp
implementation 'com.github.VBotDevTeam:VBotPhoneSDKAndroid-Meet:2.0.0'
```

:::

> Xem lịch sử phát hành các phiên bản `1.x` ổn định tại [Changelog Android SDK (1.x)](/android-sdk/changelog).
