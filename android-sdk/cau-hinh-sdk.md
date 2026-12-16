---
outline: deep
---

# Cài đặt Android SDK

Hướng dẫn thêm **VBot Android SDK (`1.x` Production)** vào dự án Android qua Maven tĩnh.

> Nếu cần tích hợp tính năng gọi thoại/video 1-1, Cuộc gọi nhóm hoặc Phòng họp trực tuyến (Beta trên Staging), xem [SDK v2.0 Beta](/v2-beta/gioi-thieu).

## 1. Thêm Maven repository

Khai báo trong `settings.gradle` (hoặc `build.gradle` ở thư mục gốc). Repository công khai phục vụ qua `raw.githubusercontent.com` và không yêu cầu thông tin xác thực:

```groovy
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
        maven { url 'https://raw.githubusercontent.com/VBotDevTeam/VBotPhoneSDKAndroid-Public/main/' }
    }
}
```

## 2. Thêm dependency vào `app/build.gradle`

```groovy
dependencies {
    // Chỉ một dòng duy nhất — mọi thư viện phụ thuộc đã nằm sẵn trong SDK.
    implementation 'com.github.VBotDevTeam:VBotPhoneSDKAndroid-Public:1.1.5'
}
```

::: warning Nâng cấp từ 1.0.x
Hãy **xoá toàn bộ** các dòng khai báo `rxjava` / `gson` / `retrofit` / `okhttp` / `reactive-streams` / `timber` mà tài liệu cũ yêu cầu, cùng mọi `exclude group: 'com.squareup.okio'` đã thêm để né xung đột — chúng không còn cần thiết. Đồng thời đổi repository từ `jitpack.io` sang `raw.githubusercontent.com` như trên.
:::

## 3. ProGuard / R8

SDK đã đính kèm sẵn **consumer ProGuard rules**, vì vậy ứng dụng không cần khai báo thêm rule thủ công kể cả khi bật minify hoặc R8.

## 4. Lấy Token thành viên SDK

Khi kết nối SDK, ứng dụng cần truyền `token` định danh của thành viên. Tùy giai đoạn tích hợp, bạn lấy token theo một trong hai cách:

- **Tích hợp thực tế trên hệ thống đối tác:** Backend của bạn gọi API máy chủ VBot để cấp phát token tự động cho từng nhân viên theo hướng dẫn tại [Cấp phát Token từ Backend](/web/backend-provisioning).
- **Kiểm thử nhanh từ cổng quản trị:** Truy cập trang quản trị VBot → **Cài đặt nhóm** → **Thành viên** → **Lấy Token SDK** để sao chép token dùng thử.

---

**Bước tiếp theo:**
- [Khởi tạo & Kết nối](/android-sdk/khoi-tao-sdk) — Khai báo quyền, cấu hình `VBotConfig` và gọi `connect(...)`
- [Thông báo đẩy](/android-sdk/push-notification) — Cấu hình Firebase để nhận cuộc gọi đến
