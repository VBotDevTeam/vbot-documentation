---
outline: deep
---

# Cài đặt SDK

> **Beta · Staging:** Áp dụng cho iOS SDK `2.0.0` trên môi trường `VBotEnvironment.staging`. Xem bản ổn định tại [iOS SDK (1.x)](/ios-sdk/cau-hinh-sdk).

Từ phiên bản **2.0.0**, VBot iOS SDK hỗ trợ cả **Swift Package Manager (SwiftPM)** và **CocoaPods** với 2 tùy chọn tích hợp độc lập: gói nhẹ chỉ gọi thoại tổng đài, hoặc gói đầy đủ gồm gọi thoại tổng đài kèm gọi thoại/video 1-1, **Cuộc gọi nhóm** và **Phòng họp trực tuyến**.

## 1. Yêu cầu hệ thống

- **iOS:** `14.0+` (tính năng gọi thoại/video 1-1, **Cuộc gọi nhóm** và **Phòng họp trực tuyến** kích hoạt từ **`iOS 15.0+`**)
- **Xcode:** `16.0+`
- **Swift:** `5.9 / 6.0` (hỗ trợ đầy đủ cả **Swift** và **Objective-C**)

## 2. So sánh chế độ cài đặt

| Nhu cầu tích hợp | SwiftPM (Product) | CocoaPods (Subspec) | Hỗ trợ OS | Ghi chú |
| --- | --- | --- | --- | --- |
| **Gói nhẹ: Thoại tổng đài cơ bản** | `VBotPhoneSDK` | `pod 'VBotPhoneSDK', '~> 2.0.0'` *(hoặc `'VBotPhoneSDK/SIP'`)* | iOS 14.0+ | Nhẹ, không kéo thư viện video và giao diện phòng họp |
| **Gói đầy đủ: Thoại + Video, Cuộc gọi nhóm & Phòng họp** | `VBotPhoneMeetSDK` | `pod 'VBotPhoneSDK/Meet', '~> 2.0.0'` | iOS 14.0+ *(tính năng video/nhóm/phòng họp từ iOS 15.0+)* | Bao gồm gọi thoại/video 1-1, Cuộc gọi nhóm, Phòng họp và giao diện cuộc gọi tích hợp sẵn |

::: tip Một câu lệnh `import VBotPhoneSDK` duy nhất cho tích hợp chuẩn
- Với toàn bộ thao tác tích hợp chuẩn (cả gọi tổng đài, gọi thoại/video 1-1, Cuộc gọi nhóm và Phòng họp qua `VBotPhone.sharedInstance` và `VBotPhoneDelegate`), ứng dụng **chỉ cần `import VBotPhoneSDK`** trong Swift (hoặc `@import VBotPhoneSDK;` / `#import <VBotPhoneSDK/VBotPhoneSDK-Swift.h>` trong Objective-C), bất kể bạn chọn `VBotPhoneSDK` hay `VBotPhoneMeetSDK` trên SwiftPM, hay `'VBotPhoneSDK'` / `'VBotPhoneSDK/Meet'` trên CocoaPods.
- Nếu cài đặt gói nhẹ (`VBotPhoneSDK` hoặc `'VBotPhoneSDK/SIP'`) và gọi các API video 1-1, Cuộc gọi nhóm hoặc Phòng họp, SDK sẽ trả về lỗi `NSError(domain: "VBot", code: 2045, ...)` (`VBotEndCallReason.featureUnavailable`).
- Trường hợp cần tự dựng hoàn toàn giao diện cuộc gọi và phòng họp (**Custom UI**), xem thêm tại [Tùy biến giao diện (Custom UI)](/v2-beta/ios-sdk/custom-ui).
:::

## 3. Cài đặt v2.0.0

### Swift Package Manager (Xcode / `Package.swift`)

Thêm repository vào Xcode (**File > Add Package Dependencies...**) hoặc khai báo trong `Package.swift`:

```swift
dependencies: [
    .package(url: "https://github.com/VBotDevTeam/VBotPhone-iOS-Public.git", from: "2.0.0")
]
```

Chọn đúng product cho target ứng dụng:

- Chỉ gọi thoại tổng đài: **`VBotPhoneSDK`**
- Đầy đủ thoại tổng đài + gọi thoại/video 1-1, Cuộc gọi nhóm & Phòng họp: **`VBotPhoneMeetSDK`**

### CocoaPods

::: code-group

```ruby [Đầy đủ Phone + Video & Phòng họp]
source 'https://github.com/VBotDevTeam/PodSpecs.git'
source 'https://cdn.cocoapods.org/'

platform :ios, '14.0'

target 'YourApp' do
  use_frameworks!
  pod 'VBotPhoneSDK/Meet', '~> 2.0.0'
end
```

```ruby [Chỉ gọi thoại tổng đài]
source 'https://github.com/VBotDevTeam/PodSpecs.git'
source 'https://cdn.cocoapods.org/'

platform :ios, '14.0'

target 'YourApp' do
  use_frameworks!
  pod 'VBotPhoneSDK', '~> 2.0.0'
end
```

:::

Sau đó chạy:

```bash
pod install --repo-update
```

::: tip Lưu ý nhúng thủ công & vòng đời phiên đăng nhập
- **Tích hợp thủ công (`VBotPhoneSDK.xcframework` - Chỉ thoại tổng đài):** SwiftPM và CocoaPods tự động liên kết các framework hệ thống; nếu nhúng thủ công file `.xcframework`, hãy link thêm **`Security.framework`**.
- **Hành vi phiên đăng nhập khi cài lại ứng dụng:** Khi người dùng gỡ và cài lại ứng dụng, phiên đăng nhập trước đó sẽ tự động bị xóa; ứng dụng cần gọi lại `connect(token:pushkitToken:completion:)`.
:::

::: warning Nâng cấp từ phiên bản `1.x`
Phiên bản `2.0.0` thay đổi một số tên hàm điều khiển trên `VBotPhone.sharedInstance` và `VBotPhoneDelegate` (không tương thích ngược với một số hàm cũ ở `1.x`). Vui lòng xem bảng ánh xạ chuyển đổi API tại [Changelog](/v2-beta/ios-sdk/changelog).
:::

## 4. Lấy token thành viên

- **Tích hợp trên app đối tác:** Backend của bạn gọi API máy chủ VBot để cấp phát member token cho từng người dùng theo hướng dẫn tại [Cấp phát Token từ Backend](/web/backend-provisioning).
- **Kiểm thử nhanh trên Staging:** Truy cập cổng quản trị VBot → <span class="highlight-text">Cài đặt nhóm</span> → <span class="highlight-text">Thành viên</span> → <span class="highlight-text">Lấy Token SDK</span> để sao chép chuỗi token truyền vào hàm `connect(token:pushkitToken:completion:)`.

![sdk2](/iOSSDK/sdk2.png)

![sdk3](/iOSSDK/sdk3.png)

## Bước tiếp theo

- [Khởi tạo & Kết nối](/v2-beta/ios-sdk/khoi-tao-sdk) - Cấu hình Xcode, `Info.plist`, `VBotConfig` và kết nối tài khoản
- [Thông báo đẩy](/v2-beta/ios-sdk/push-notification) - Cấu hình VoIP Push và APNs nhận cuộc gọi đến
