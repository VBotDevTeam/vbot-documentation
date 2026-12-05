---
outline: deep
---

# Changelog

Trang này ghi lại các thay đổi của VBot iOS SDK. Vui lòng theo dõi để cập nhật tích hợp kịp thời.

## v2.0.0

### Tính năng mới & Cải tiến

- **Một bề mặt Public API duy nhất (`VBotPhone` & `VBotPhoneDelegate`):** Toàn bộ thao tác gọi thoại tổng đài, gọi thoại/video 1-1, **Cuộc gọi nhóm** và **Phòng họp trực tuyến** được hợp nhất lên `VBotPhone.sharedInstance` và `VBotPhoneDelegate` (hỗ trợ cả **Swift** và **Objective-C**). Dù tích hợp gói nhẹ hay gói đầy đủ, toàn bộ luồng chuẩn (**Layer 1**) chỉ cần một câu lệnh **`import VBotPhoneSDK`**.
- **Giao diện cuộc gọi mặc định đồng nhất + PiP:** Giao diện cuộc gọi mặc định thống nhất cho cả cuộc gọi tổng đài lẫn gọi 1-1/Cuộc gọi nhóm & Phòng họp, hỗ trợ thu nhỏ PiP (`activeCallUiDismissed()`) và mở lại bằng `openActiveCallUI(from:)`.
- **Trải nghiệm Cuộc gọi nhóm liền mạch:** Khi cuộc gọi 1-1 thêm người tham gia, SDK phát `callUpgradedToGroupCall(callId:roomCode:)` và khi kết thúc chỉ phát `callEnded(reason:endedBy:)`, tách biệt hoàn toàn với các sự kiện Phòng họp (`meetingDidJoin`, `meetingDidLeave`, `meetingDidEndForAll`, `meetingDidRequestInviteParticipant`).
- **Thao tác Phòng họp trực tiếp trên `VBotPhone.sharedInstance`:** Hỗ trợ `createMeeting`, `joinMeeting`, `joinAsGuest`, `leaveMeeting` và bổ sung `endMeetingForAll` cho chủ phòng qua `VBotMeetingOptions` / `VBotGuestOptions` (`presentUI` trên Swift / `presentUIOverride` trên Objective-C).
- **Chuẩn hóa hàm điều khiển cuộc gọi & media:** Thống nhất `startCall(...)`, `answerCall(completion:)`, `declineCall(isBusy:completion:)`, `endCall(completion:)`, `hasActiveCall()`, `setMuted(_:)`, `isMuted()`, `setSpeakerEnabled(_:)`, `isSpeakerOn()`, `getDuration()` (`getDurationNumber()` trên Objective-C) và `callerName()`.
- **Thông báo đẩy hợp nhất (VoIP Push & APNs):** Hỗ trợ cập nhật `VBotPhone.sharedInstance.pushKitToken` (cùng `connect(token:pushkitToken:completion:)`), `startIncomingCall(payload:completion:)`, `registerAPNsDeviceToken(_:)` và `handleRemoteNotification(_:completion:)` để định tuyến tự động cả cuộc gọi tổng đài lẫn gọi thoại/video 1-1 & lời mời **Cuộc gọi nhóm**.
- **Bảng mã lỗi chuẩn theo Server (`VBotEndCallReason` & domain `"VBot"`):** Thống nhất một domain `NSError` duy nhất (`VBotEndCallReason.domain == "VBot"`), giữ nguyên mã số phản hồi từ máy chủ (`-1`, `400..419`, `429`, `480`, `486`, `487`, `500`, `502`, `503`, `603`), bổ sung bộ mã mới (`2045..2052`: `featureUnavailable`, `waitingRoomRequired`, `waitingRoomRejected`, `waitingRoomTimeout`, `roomEnded`, `removedFromRoom`, `acceptedElsewhere`, `networkError`), và chuẩn hóa tên case (`normal`, `forbidden`, `authenticationFailed`, `reportIncomingCallFailed`, `callActionFailed`).
- **Chế độ Custom UI (`useCustomUI = true` / `presentUI = false`):** Tắt hoàn toàn màn hình dựng sẵn và hộp thoại quyền micro của SDK (thông báo cuộc gọi đến vẫn hiển thị qua giao diện cuộc gọi hệ thống iOS) để ứng dụng tự dựng giao diện SwiftUI/UIKit qua `VBotPhone.sharedInstance.customUI`.
- **Hỗ trợ cả Swift Package Manager & CocoaPods:** Phân tách gói nhẹ chỉ gọi thoại tổng đài (`VBotPhoneSDK` / `pod 'VBotPhoneSDK'`) và gói đầy đủ (`VBotPhoneMeetSDK` / `pod 'VBotPhoneSDK/Meet'`, hỗ trợ iOS `14.0+`, tính năng video/nhóm/phòng họp kích hoạt từ iOS `15.0+`). Bắt buộc sử dụng `https://` cho `VBotConfig.customBaseUrl` ở bản build Release.

### Thay đổi không tương thích ngược so với `1.x`

Phiên bản major `2.0.0` gỡ bỏ các API cũ của `1.x`. Khi nâng cấp từ `1.x`, vui lòng cập nhật theo bảng ánh xạ sau:

| API `1.x` đã gỡ bỏ | API `2.0.0` thay thế |
| --- | --- |
| `VBotConfig(supportPopupCall:...)` | `VBotConfig(includesCallsInRecents:iconTemplateImageData:environment:customBaseUrl:enableMeet:useCustomUI:)` |
| `startOutgoingCall(displayName:number:hotline:externalCallId:completion:)` | `startCall(number:hotline:displayName:externalCallId:completion:)` |
| `muteCall()` / `isCallMute()` | `setMuted(_:)` (`true` = tắt mic) / `isMuted()` |
| `onOffSpeaker()` | `setSpeakerEnabled(_:)` / `isSpeakerOn()` |
| `returnToCallVCIfNeeded()` / `hideCallVCIfNeeded()` | `openActiveCallUI(from:)` |
| `showCallVC()`, `returnToCallVC()`, `hideCallVC()` | `activeCallUiDismissed()` & `openActiveCallUI(from:)` *(hoặc `useCustomUI = true`)* |
| `callEnded(reason:)` *(1 tham số)* | `callEnded(reason:endedBy:)` *(2 tham số)* |

::: tip Cập nhật cài đặt `2.0.0`

```swift
// Swift Package Manager (SwiftPM)
.package(url: "https://github.com/VBotDevTeam/VBotPhone-iOS-Public.git", from: "2.0.0")
// Product: VBotPhoneSDK (chỉ thoại tổng đài) hoặc VBotPhoneMeetSDK (đầy đủ)
```

```ruby
# CocoaPods
source 'https://github.com/VBotDevTeam/PodSpecs.git'
source 'https://cdn.cocoapods.org/'

pod 'VBotPhoneSDK/Meet', '~> 2.0.0' # hoặc pod 'VBotPhoneSDK', '~> 2.0.0' nếu chỉ gọi thoại tổng đài
```

:::

## v1.1.11

_Ngày phát hành: 07/10/2026_

### Sửa lỗi & Cải tiến

- Sửa lỗi kết quả trả về `VBotEndCallReason`: Đảm bảo nhận đúng nguyên nhân kết thúc cuộc gọi.
- Khắc phục lỗi hiển thị sai trạng thái đã kết nối trên màn hình cuộc gọi hệ thống khi cuộc gọi chưa được nghe máy.

::: tip Cập nhật Podfile

```ruby
pod 'VBotPhoneSDKiOS-Public', :git => 'https://github.com/VBotDevTeam/VBotPhoneSDKiOS-Public.git', :tag => '1.1.11'
```

:::

## v1.1.10

_Ngày phát hành: 11/09/2026_

### Tính năng mới & Cải tiến

- Bổ sung các sự kiện mới vào `VBotEndCallReason`.
- Xử lý rớt mạng.

::: tip Cập nhật Podfile

```ruby
pod 'VBotPhoneSDKiOS-Public', :git => 'https://github.com/VBotDevTeam/VBotPhoneSDKiOS-Public.git', :tag => '1.1.10'
```

:::

## v1.1.9

_Ngày phát hành: 21/08/2026_

### Tính năng mới & Cải tiến

- Sửa lỗi nhận cuộc gọi Auto Call.

::: tip Cập nhật Podfile

```ruby
pod 'VBotPhoneSDKiOS-Public', :git => 'https://github.com/VBotDevTeam/VBotPhoneSDKiOS-Public.git', :tag => '1.1.9'
```

:::

## v1.1.8

_Ngày phát hành: 03/08/2026_

### Tính năng mới

- Delegate `callEnded(reason: VBotEndCallReason, endedBy: VBotCallEndParty)` cho biết nguyên nhân và bên kết thúc cuộc gọi. Delegate cũ `callEnded(reason:)` vẫn tương thích ngược.
- `VBotEndCallReason` và `VBotCallEndParty` có `key` và `description` public để hiển thị và analytics.

::: tip Cập nhật Podfile

```ruby
pod 'VBotPhoneSDKiOS-Public', :git => 'https://github.com/VBotDevTeam/VBotPhoneSDKiOS-Public.git', :tag => '1.1.8'
```

:::

## v1.1.7

_Ngày phát hành: 06/07/2026_

### Tính năng mới

- **Hỗ trợ cấu hình môi trường API & Custom Base URL:** Thêm enum `VBotEnvironment` trong `VBotConfig` hỗ trợ cấu hình nhanh môi trường kết nối (Production, Staging, Sandbox) hoặc thiết lập API URL tùy chỉnh qua `customBaseUrl`.
- **Tương thích hoàn toàn với Objective-C:** Cập nhật các annotation `@objc`/`@objcMembers` và cung cấp bộ tài liệu tích hợp cho dự án sử dụng Objective-C.
- **Thêm Delegate mới:** Bổ sung các phương thức callback hỗ trợ tùy biến giao diện cuộc gọi (`showCallVC`, `returnToCallVC`, `hideCallVC`, `networkIsUnreachable`, `internetConnectionChanged`).

### Cập nhật

- Nâng cấp dependency: `VBotPhoneSDKiOS-Public 1.1.7`

::: tip Cập nhật Podfile

```ruby
pod 'VBotPhoneSDKiOS-Public', '1.1.7'
```

:::

## v1.1.6

_Ngày phát hành: 13/02/2026_

### Tính năng mới

- **Hỗ trợ `externalCallId`:** Hàm `startOutgoingCall` hỗ trợ tham số `externalCallId` (tùy chọn), cho phép truyền mã cuộc gọi từ hệ thống bên ngoài để dễ dàng liên kết dữ liệu lịch sử cuộc gọi.
- **Thêm Delegate nhận dạng cuộc gọi:** Bổ sung delegate method `didReceiveExternalCallId` để nhận diện cuộc gọi thông qua mã `externalCallId`.

### Cập nhật

- Nâng cấp dependency: `VBotPhoneSDKiOS-Public 1.1.6`

::: tip Cập nhật Podfile

```ruby
pod 'VBotPhoneSDKiOS-Public', '1.1.6'
```

:::
