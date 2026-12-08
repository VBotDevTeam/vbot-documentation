---
outline: deep
---

# Nâng cấp & Changelog

> **Beta · Staging:** Áp dụng cho iOS SDK `2.0.0` trên môi trường `VBotEnvironment.staging`. Xem lịch sử phát hành ổn định tại [Changelog iOS SDK (1.x)](/ios-sdk/changelog).

Trang này ghi lại các thay đổi dành cho nhà phát triển khi tích hợp **iOS SDK v2.0.0 Beta**.

## v2.0.0 (Beta)

### Tính năng mới

- **Gọi thoại, gọi video 1-1 & Cuộc gọi nhóm:** Hỗ trợ gọi thoại/video giữa các tài khoản và mời thêm người tham gia ngay trong cuộc gọi.
- **Phòng họp trực tuyến:** Hỗ trợ tạo phòng họp (`createMeeting`), tham gia phòng họp bằng mã (`joinMeeting`) và tham gia với tư cách khách (`joinAsGuest`).
- **Giao diện tích hợp sẵn & Custom UI:** Cung cấp sẵn giao diện cuộc gọi video và phòng họp mặc định (hỗ trợ thu nhỏ qua `activeCallUiDismissed()` và mở lại qua `openActiveCallUI(from:)`), hoặc tắt giao diện mặc định (`useCustomUI`) để ứng dụng tự thiết kế màn hình riêng ([hướng dẫn Custom UI](/v2-beta/ios-sdk/custom-ui)).
- **Thông báo đẩy cho cuộc gọi 1-1/nhóm:** Hỗ trợ nhận thông báo cuộc gọi đến cho cả tổng đài lẫn cuộc gọi 1-1/nhóm.
- **Hỗ trợ cả SwiftPM & CocoaPods:** Hỗ trợ cài đặt qua gói nhẹ chỉ thoại tổng đài (`VBotPhoneSDK` / `'VBotPhoneSDK'`) hoặc gói đầy đủ (`VBotPhoneMeetSDK` / `'VBotPhoneSDK/Meet'`, yêu cầu iOS `14.0+`, tính năng video/nhóm/phòng họp từ iOS `15.0+`).

### Thay đổi khi nâng cấp từ `1.x`

- Hỗ trợ cả **Swift** và **Objective-C** chỉ với `import VBotPhoneSDK`.
- Bắt buộc sử dụng `https://` cho `customBaseUrl` trên bản release.
- Một số hàm trên `VBotPhone.sharedInstance` và `VBotPhoneDelegate` được đổi tên để gọn và nhất quán hơn:

| API `1.x` | API `2.0.0` mới |
| --- | --- |
| `VBotConfig(supportPopupCall:...)` | `VBotConfig(includesCallsInRecents:iconTemplateImageData:environment:customBaseUrl:enableMeet:useCustomUI:)` |
| `startOutgoingCall(...)` | `startCall(...)` |
| `muteCall()` / `isCallMute()` | `setMuted(_:)` (`true` = tắt mic) / `isMuted()` |
| `onOffSpeaker()` | `setSpeakerEnabled(_:)` / `isSpeakerOn()` |
| `returnToCallVCIfNeeded()` / `hideCallVCIfNeeded()` | `openActiveCallUI(from:)` |
| `showCallVC()`, `returnToCallVC()`, `hideCallVC()` | `activeCallUiDismissed()` & `openActiveCallUI(from:)` *(hoặc `useCustomUI = true`)* |
| `callEnded(reason:)` | `callEnded(reason:endedBy:)` |

::: tip Khai báo cài đặt `2.0.0`

```swift
// Swift Package Manager (SwiftPM)
.package(url: "https://github.com/VBotDevTeam/VBotPhone-iOS-Public.git", from: "2.0.0")
// Product: VBotPhoneSDK (chỉ thoại) hoặc VBotPhoneMeetSDK (đầy đủ)
```

```ruby
# CocoaPods
source 'https://github.com/VBotDevTeam/PodSpecs.git'
source 'https://cdn.cocoapods.org/'

pod 'VBotPhoneSDK/Meet', '~> 2.0.0' # hoặc pod 'VBotPhoneSDK', '~> 2.0.0' nếu chỉ gọi thoại
```

:::

> Xem lịch sử phát hành các phiên bản `1.x` ổn định tại [Changelog iOS SDK (1.x)](/ios-sdk/changelog).
