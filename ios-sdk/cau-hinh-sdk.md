---
outline: deep
---

# Cấu hình SDK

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
- Với toàn bộ thao tác tích hợp chuẩn (**Layer 1** — cả gọi tổng đài, gọi thoại/video 1-1, Cuộc gọi nhóm và Phòng họp qua `VBotPhone.sharedInstance` và `VBotPhoneDelegate`), ứng dụng **chỉ cần `import VBotPhoneSDK`** trong Swift (hoặc `@import VBotPhoneSDK;` / `#import <VBotPhoneSDK/VBotPhoneSDK-Swift.h>` trong Objective-C), bất kể bạn chọn `VBotPhoneSDK` hay `VBotPhoneMeetSDK` trên SwiftPM, hay `'VBotPhoneSDK'` / `'VBotPhoneSDK/Meet'` trên CocoaPods.
- Nếu cài đặt gói nhẹ (`VBotPhoneSDK` hoặc `'VBotPhoneSDK/SIP'`) và gọi các API video 1-1, Cuộc gọi nhóm hoặc Phòng họp, SDK sẽ trả về lỗi `NSError(domain: "VBot", code: 2045, ...)` (`VBotEndCallReason.featureUnavailable`).
- Trường hợp cần tự dựng hoàn toàn giao diện cuộc gọi và phòng họp (**Layer 2 — Custom UI**), xem thêm tại [Tùy biến giao diện (Custom UI)](/ios-sdk/custom-ui).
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
- **Tích hợp thủ công (`VBotPhoneSDK.xcframework` — chỉ thoại tổng đài):** SwiftPM và CocoaPods tự động liên kết các framework hệ thống; nếu nhúng thủ công file `.xcframework`, hãy link thêm **`Security.framework`**.
- **Hành vi phiên đăng nhập khi cài lại ứng dụng:** Khi người dùng gỡ và cài lại ứng dụng, phiên đăng nhập trước đó sẽ tự động bị xóa; ứng dụng cần gọi lại `connect(token:pushkitToken:completion:)`.
:::

::: warning Nâng cấp từ phiên bản `1.x`
Phiên bản `2.0.0` là bản nâng cấp lớn, hợp nhất toàn bộ bề mặt API cuộc gọi và phòng họp lên `VBotPhone.sharedInstance` và `VBotPhoneDelegate` (bỏ tương thích ngược với các hàm cũ ở `1.x`). Vui lòng xem bảng ánh xạ chuyển đổi API tại [Changelog](/ios-sdk/changelog).
:::

## 4. Cài đặt v1.1.11 (Phiên bản `1.x` cũ — CocoaPods)

Nếu dự án đang duy trì trên nhánh `1.x` cũ (chỉ gọi thoại tổng đài), khai báo `VBotPhoneSDKiOS-Public` trong `Podfile`:

```ruby
platform :ios, '13.5'

target 'Runner' do
  use_frameworks! :linkage => :static

  pod 'VBotPhoneSDKiOS-Public', :git => 'https://github.com/VBotDevTeam/VBotPhoneSDKiOS-Public.git', :tag => '1.1.11'

  target 'RunnerTests' do
    inherit! :search_paths
    # Pods for testing
  end
end

post_install do |installer|
  installer.pods_project.targets.each do |target|
    target.build_configurations.each do |config|
      # Bắt buộc cho nhánh 1.x
      config.build_settings['BUILD_LIBRARY_FOR_DISTRIBUTION'] = 'YES'
    end
  end
end
```

Sau đó chạy `pod install`. Trong đó `BUILD_LIBRARY_FOR_DISTRIBUTION = YES` là bắt buộc để `VBotPhoneSDKiOS-Public` `1.1.x` hoạt động với các phiên bản Swift mới hơn.

## 5. Lấy token thành viên

1. Truy cập cổng quản trị VBot và đăng nhập.
2. Chọn <span class="highlight-text">Cài đặt nhóm</span> → <span class="highlight-text">Thành viên</span> → <span class="highlight-text">Lấy Token SDK</span>.
3. Sao chép chuỗi token để truyền vào hàm `connect(token:pushkitToken:completion:)`.

![sdk2](/iOSSDK/sdk2.png)

![sdk3](/iOSSDK/sdk3.png)
