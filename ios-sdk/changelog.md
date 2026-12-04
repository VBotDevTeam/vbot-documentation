---
outline: deep
---

# Changelog

Trang này ghi lại các thay đổi của VBot iOS SDK. Vui lòng theo dõi để cập nhật tích hợp kịp thời.

## v2.0.0 (Dự kiến / Beta)

_Trạng thái: **Dự kiến (Beta)** — đang hoàn thiện trước khi phát hành tag/PodSpecs chính thức._

::: warning Phiên bản Dự kiến / Beta
`v2.0.0` hiện **chưa được phát hành chính thức** lên repository SwiftPM / PodSpecs công khai. Với các ứng dụng đang chạy ổn định trên môi trường Production, vui lòng tiếp tục sử dụng `VBotPhoneSDKiOS-Public` `1.1.11`.
:::

### Tính năng mới & Cải tiến

- **Hỗ trợ cả Swift Package Manager & CocoaPods:** Phân tách 2 tùy chọn tích hợp để tối ưu dung lượng:
  - **Chỉ gọi thoại tổng đài** (`iOS 14.0+`): SwiftPM product `VBotPhoneSDK` hoặc CocoaPods `pod 'VBotPhoneSDK', '~> 2.0.0'` (`'VBotPhoneSDK/SIP'`).
  - **Đầy đủ Phone + Gọi thoại/video, Cuộc gọi nhóm & Phòng họp** (`iOS 14.0+`, tính năng video/cuộc gọi nhóm/phòng họp kích hoạt từ `iOS 15.0+`): SwiftPM product `VBotPhoneMeetSDK` hoặc CocoaPods `pod 'VBotPhoneSDK/Meet', '~> 2.0.0'`.
- **Zero-Config SSO qua `connect(token:pushkitToken:)`:** Khi bật `enableMeet: true` (mặc định) trong `VBotConfig`, SDK tự động kích hoạt phiên gọi thoại/video & phòng họp mà không cần đăng nhập thêm (hỗ trợ `customMeetBaseUrl` và `meetTokenProvider` tùy chọn).
- **Thông báo đẩy hợp nhất (PushKit + APNs):** Bổ sung `registerAPNsDeviceToken(_:)` và `handleRemoteNotification(_:completion:)` trên `VBotPhone.sharedInstance` để nhận đầy đủ cuộc gọi thoại/video và lời mời cuộc gọi nhóm ở chế độ nền, song song với `startIncomingCall(payload:completion:)` của VoIP PushKit.
- **API `VBotPhone.sharedInstance.meet` & `VBotPhoneMeetDelegate`:** Hỗ trợ cả **Swift** và **Objective-C** cho gọi thoại/video 1-1 theo `userId` hoặc `externalUserId`, nâng cấp liền mạch sang **Cuộc gọi nhóm**, tạo/tham gia **Phòng họp trực tuyến** và tham gia khách (`joinAsGuest`).
- **Đồng bộ mã `VBotEndCallReason`:** Bổ sung `userNotInGroup (2043)` và `doNotCall (2044)` đồng thời chuẩn hóa 1:1 tên case và `rawValue` với Android SDK (`destinationNotFound = 2024`, ..., `transmissionError = 2028`, `incorrectInformation = 2029`).

::: tip Cập nhật cài đặt (Dự kiến / Beta)

```swift
// Swift Package Manager (SwiftPM)
.package(url: "https://github.com/VBotDevTeam/VBotPhone-iOS-Public.git", from: "2.0.0")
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
- Khắc phục lỗi hiển thị sai trạng thái đã kết nối trên CallKit khi cuộc gọi chưa được nghe máy.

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

- Sửa lỗi nhận cuộc gọi Auto Call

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

```swift
pod 'VBotPhoneSDKiOS-Public', '1.1.7'
```

:::

## v1.1.6

_Ngày phát hành: 13/02/2026_

### Tính năng mới

- **Hỗ trợ `externalCallId`:** Hàm `startOutgoingCall` hỗ trợ tham số `externalCallId` (tùy chọn), cho phép truyền mã cuộc gọi từ hệ thống bên ngoài để dễ dàng liên kết dữ liệu lịch sử cuộc gọi.
- **Thêm Delegate nhận dạng cuộc gọi:** Bổ sung delegate method `didReceiveExternalCallId` để nhận diện cuộc gọi thông qua mã externalCallId.

### Cập nhật

- Nâng cấp dependency: `VBotPhoneSDKiOS-Public 1.1.6`

::: tip Cập nhật Podfile

```swift
pod 'VBotPhoneSDKiOS-Public', '1.1.6'
```

:::
