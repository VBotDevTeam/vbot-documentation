---
outline: deep
---

# Cấu hình SDK

Từ phiên bản **2.0.0 (Dự kiến / Beta)**, VBot iOS SDK hỗ trợ cả **Swift Package Manager (SwiftPM)** và **CocoaPods**, cho phép lựa chọn gói chỉ gọi thoại tổng đài hoặc trọn bộ gọi thoại tổng đài kèm gọi thoại/video 1-1, **Cuộc gọi nhóm** và **Phòng họp trực tuyến**.

::: warning Phiên bản Dự kiến / Beta
Phiên bản **`2.0.0`** hiện ở trạng thái **Dự kiến / Beta** (chưa phát hành tag/PodSpecs chính thức). Nếu dự án đang tích hợp cho môi trường Production hiện tại, vui lòng tiếp tục sử dụng `VBotPhoneSDKiOS-Public` phiên bản **`1.1.11`**.
:::

## Yêu cầu hệ thống (`v2.0.0` Beta)

- **iOS:** `14.0+` (các tính năng gọi video 1-1, cuộc gọi nhóm và phòng họp yêu cầu **`iOS 15.0+`**)
- **Xcode:** `16.0+`
- **Swift:** `5.9 / 6.0` (hỗ trợ đầy đủ cả **Swift** và **Objective-C**)

## So sánh chế độ cài đặt (`v2.0.0` Beta)

| Nhu cầu tích hợp | SwiftPM (Product) | CocoaPods (Subspec) | Hỗ trợ OS |
| --- | --- | --- | --- |
| **Thoại tổng đài cơ bản** | `VBotPhoneSDK` | `pod 'VBotPhoneSDK', '~> 2.0.0'` *(hoặc `'VBotPhoneSDK/SIP'`)* | iOS 14.0+ |
| **Thoại + Gọi thoại/video, Cuộc gọi nhóm & Phòng họp** | `VBotPhoneMeetSDK` | `pod 'VBotPhoneSDK/Meet', '~> 2.0.0'` | iOS 14.0+ *(tính năng video/phòng họp kích hoạt từ iOS 15.0+)* |

## Cài đặt v2.0.0 (Dự kiến / Beta)

### 1. Swift Package Manager (Xcode / `Package.swift`)

Thêm package repository vào dự án Xcode (**File > Add Package Dependencies...**) hoặc khai báo trong `Package.swift`:

```swift
dependencies: [
    .package(url: "https://github.com/VBotDevTeam/VBotPhone-iOS-Public.git", from: "2.0.0")
]
```

Chọn product phù hợp trong target ứng dụng:
- Chỉ gọi thoại tổng đài: **`VBotPhoneSDK`**
- Đầy đủ thoại + gọi thoại/video, cuộc gọi nhóm & phòng họp: **`VBotPhoneMeetSDK`**

### 2. CocoaPods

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
platform :ios, '14.0'

target 'YourApp' do
  use_frameworks!
  pod 'VBotPhoneSDK', '~> 2.0.0'
end
```

:::

Sau đó chạy `pod install --repo-update`.

::: tip Lưu ý cách `import` module giữa SwiftPM và CocoaPods
- **SwiftPM (`VBotPhoneMeetSDK`):** Các API gọi video, cuộc gọi nhóm và phòng họp (`VBotPhone.sharedInstance.meet`, `VBotPhoneMeet`, `VBotPhoneMeetDelegate`) nằm ở module riêng **`VBotPhoneMeet`**. Cần import cả 2 module: `import VBotPhoneSDK` và `import VBotPhoneMeet` (hoặc `@import VBotPhoneSDK;` + `@import VBotPhoneMeet;` trong Objective-C).
- **CocoaPods (`pod 'VBotPhoneSDK/Meet'`):** Toàn bộ được đóng gói trong một module duy nhất là **`VBotPhoneSDK`** (`import VBotPhoneSDK` / `@import VBotPhoneSDK;`).
:::

## Cài đặt v1.1.11 (Ổn định hiện tại — CocoaPods)

Nếu dùng bản ổn định `1.1.11` (chỉ gọi thoại tổng đài), thêm `VBotPhoneSDKiOS-Public` vào `Podfile`:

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
     # Bắt buộc
     config.build_settings['BUILD_LIBRARY_FOR_DISTRIBUTION'] = 'YES'
   end
  end
end
```

Sau đó chạy `pod install`. Trong đó phần **config.build_settings['BUILD_LIBRARY_FOR_DISTRIBUTION'] = 'YES'** là bắt buộc để VBotPhoneSDK `1.1.x` hoạt động với các phiên bản Swift mới hơn.

## Lấy token thành viên

Truy cập vào website VBot và đăng nhập

Chọn <span class="highlight-text"> Cài đặt nhóm</span> → <span class="highlight-text"> Thành viên </span> → <span class="highlight-text"> Lấy Token SDK </span>

Sao chép chuỗi token

![sdk2](/iOSSDK/sdk2.png)

![sdk3](/iOSSDK/sdk3.png)
