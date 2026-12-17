---
outline: deep
---

# Cài đặt iOS SDK

Hướng dẫn thêm **VBot iOS SDK (`1.x` Production)** vào dự án iOS qua CocoaPods và chuẩn bị token xác thực thành viên.

> Nếu cần tích hợp tính năng gọi thoại/video 1-1, Cuộc gọi nhóm hoặc Phòng họp trực tuyến (Beta trên Staging), xem [SDK v2.0 Beta](/v2-beta/gioi-thieu).

## 1. Cài đặt qua CocoaPods

Thêm `VBotPhoneSDKiOS-Public` vào tệp `Podfile` của dự án (yêu cầu iOS `13.5+`):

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
      # Bắt buộc để SDK tương thích với các phiên bản Swift mới hơn
      config.build_settings['BUILD_LIBRARY_FOR_DISTRIBUTION'] = 'YES'
    end
  end
end
```

Sau đó chạy lệnh cài đặt:

```bash
pod install
```

> **Lưu ý:** Thiết lập `config.build_settings['BUILD_LIBRARY_FOR_DISTRIBUTION'] = 'YES'` là **bắt buộc** để `VBotPhoneSDK` hoạt động ổn định với các phiên bản Swift mới hơn.

## 2. Lấy Token thành viên SDK

Khi gọi `connect(...)`, ứng dụng cần truyền token định danh của thành viên. Tùy giai đoạn tích hợp, bạn lấy token theo một trong hai cách:

- **Tích hợp thực tế trên hệ thống đối tác:** Backend của bạn gọi API máy chủ VBot để cấp phát token tự động cho từng nhân viên theo hướng dẫn tại [Cấp phát Token từ Backend](/web/backend-provisioning).
- **Kiểm thử nhanh từ cổng quản trị:** Truy cập trang quản trị VBot → **Cài đặt nhóm** → **Thành viên** → **Lấy Token SDK** rồi sao chép chuỗi token dùng thử.

![sdk2](/iOSSDK/sdk2.png)

![sdk3](/iOSSDK/sdk3.png)

---

**Bước tiếp theo:**
- [Khởi tạo & Kết nối](/ios-sdk/khoi-tao-sdk) - Cấu hình Xcode, `Info.plist`, `VBotConfig`, `connect` và VoIP Push
- [Thông báo đẩy](/ios-sdk/push-notification) - Tạo chứng chỉ VoIP trên Apple Developer và tải lên VBot.vn
