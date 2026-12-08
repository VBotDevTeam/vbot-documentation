---
outline: deep
---

# Cài đặt SDK

> **Beta · Staging:** Áp dụng cho Android SDK `2.0.0` trên môi trường `VBotEnvironment.STAGING`. Xem bản ổn định tại [Android SDK (1.x)](/android-sdk/cau-hinh-sdk).

Từ phiên bản **2.0.0**, VBot Android SDK hỗ trợ 2 artifact độc lập cho phép tối ưu dung lượng nếu ứng dụng chỉ gọi thoại tổng đài, hoặc tích hợp trọn bộ gọi thoại tổng đài kèm gọi thoại/video 1-1, **Cuộc gọi nhóm** và **Phòng họp trực tuyến**.

## 1. So sánh Artifact

| Nhu cầu tích hợp | Tọa độ Maven | `minSdk` | `compileSdk` | Ghi chú |
| --- | --- | --- | --- | --- |
| **Chỉ gọi thoại tổng đài** | `com.github.VBotDevTeam:VBotPhoneSDKAndroid-Public:2.0.0` | `23` | `34` | Nhẹ, tương thích Kotlin 1.9+, không kéo thư viện video/UI phòng họp, không phụ thuộc `kotlinx-coroutines` |
| **Đầy đủ Phone + Gọi thoại/video, Cuộc gọi nhóm & Phòng họp** | `com.github.VBotDevTeam:VBotPhoneSDKAndroid-Meet:2.0.0` | `24` | `35` | Tự động kéo `VBotPhoneSDKAndroid-Public:2.0.0` cùng giao diện cuộc gọi và phòng họp tích hợp sẵn |

## 2. Thêm Maven Repository

Thêm vào `settings.gradle.kts` (hoặc `settings.gradle` / `build.gradle` ở thư mục gốc). Kho Maven tĩnh không yêu cầu credential:

::: code-group

```kotlin [settings.gradle.kts]
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
        maven(url = "https://raw.githubusercontent.com/VBotDevTeam/VBotPhoneSDKAndroid-Public/main/")

        // Bắt buộc thêm 2 repository dưới đây nếu dùng VBotPhoneSDKAndroid-Meet:
        maven(url = "https://raw.githubusercontent.com/VBotDevTeam/VBotMeetSDKAndroid-Public/main/")
        maven(url = "https://jitpack.io")
    }
}
```

```groovy [settings.gradle]
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
        maven { url 'https://raw.githubusercontent.com/VBotDevTeam/VBotPhoneSDKAndroid-Public/main/' }

        // Bắt buộc thêm 2 repository dưới đây nếu dùng VBotPhoneSDKAndroid-Meet:
        maven { url 'https://raw.githubusercontent.com/VBotDevTeam/VBotMeetSDKAndroid-Public/main/' }
        maven { url 'https://jitpack.io' }
    }
}
```

:::

## 3. Thêm SDK vào `app/build.gradle(.kts)`

Toàn bộ thư viện phụ thuộc đã được đóng gói sẵn bên trong SDK. Bạn chỉ cần khai báo **một dòng** duy nhất cho lựa chọn phù hợp, không cần thêm thư viện phụ trợ hay cấu hình `exclude`.

::: code-group

```kotlin [app/build.gradle.kts]
dependencies {
    // Lựa chọn A: Chỉ gọi thoại tổng đài (minSdk 23+)
    implementation("com.github.VBotDevTeam:VBotPhoneSDKAndroid-Public:2.0.0")

    // HOẶC Lựa chọn B: Trọn bộ gọi tổng đài + gọi thoại/video, Cuộc gọi nhóm & Phòng họp (minSdk 24+)
    // (Đã tự động bao gồm VBotPhoneSDKAndroid-Public:2.0.0 — không khai báo trùng dòng trên)
    implementation("com.github.VBotDevTeam:VBotPhoneSDKAndroid-Meet:2.0.0")
}
```

```groovy [app/build.gradle]
dependencies {
    // Lựa chọn A: Chỉ gọi thoại tổng đài (minSdk 23+)
    implementation 'com.github.VBotDevTeam:VBotPhoneSDKAndroid-Public:2.0.0'

    // HOẶC Lựa chọn B: Trọn bộ gọi tổng đài + gọi thoại/video, Cuộc gọi nhóm & Phòng họp (minSdk 24+)
    // (Đã tự động bao gồm VBotPhoneSDKAndroid-Public:2.0.0 — không khai báo trùng dòng trên)
    implementation 'com.github.VBotDevTeam:VBotPhoneSDKAndroid-Meet:2.0.0'
}
```

:::

::: tip Yêu cầu cấu hình cho `VBotPhoneSDKAndroid-Meet:2.0.0`
- Cần `minSdk >= 24`, `compileSdk >= 35` và Java 17 (`sourceCompatibility` / `targetCompatibility = JavaVersion.VERSION_17`).
- Hỗ trợ đầy đủ cả **Kotlin** lẫn **Java thuần** và ứng dụng dùng XML/ViewBinding (không bắt buộc bật Jetpack Compose compiler plugin).
- Nếu ứng dụng chỉ cài `VBotPhoneSDKAndroid-Public:2.0.0` và gọi các hàm video, cuộc gọi nhóm hoặc phòng họp (`startCall(context, options)`, `createMeeting`, `joinMeeting`, `joinAsGuest`, `leaveMeeting`, `endMeetingForAll`), SDK trả lỗi `VBotEndCallReason.featureUnavailable` (`2045`).
:::

::: warning Nâng cấp từ phiên bản `1.x`
- Phiên bản `2.0.0` thay đổi một số tên hàm điều khiển trên `VBotClient` và `ClientListener` (không tương thích ngược với một số hàm cũ ở `1.x`). Vui lòng xem chi tiết danh sách thay thế API tại [Changelog](/v2-beta/android-sdk/changelog).
- Nếu nâng cấp từ `1.0.x`, hãy **xoá toàn bộ** các thư viện phụ trợ cũ cùng mọi cấu hình `exclude` thủ công không còn cần thiết, và chuyển repository sang `raw.githubusercontent.com` như hướng dẫn trên.
:::

## 4. ProGuard / R8

Cả `VBotPhoneSDKAndroid-Public:2.0.0` và `VBotPhoneSDKAndroid-Meet:2.0.0` đều đóng gói sẵn **consumer ProGuard rules** (`consumer-rules.pro`) bên trong AAR. Khi bật `minifyEnabled true` và `shrinkResources true` ở bản release, ứng dụng tích hợp (bao gồm cả ứng dụng Java thuần không dùng Compose) **không cần** khai báo thêm rule ProGuard thủ công cho SDK.

## 5. Xử lý xung đột Auto Backup (Manifest Merger)

`VBotPhoneSDKAndroid-Public` cấu hình sẵn quy tắc loại trừ file dữ liệu phiên (`PREFS_NAME.xml`) khỏi Google Auto Backup và Device Transfer.

Nếu ứng dụng của bạn đã tự khai báo `android:fullBackupContent` hoặc `android:dataExtractionRules` riêng trong `AndroidManifest.xml`, Android Manifest Merger sẽ báo xung đột thuộc tính trừ khi bạn thêm `tools:replace`:

```xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:tools="http://schemas.android.com/tools">

    <application
        android:fullBackupContent="@xml/app_backup_rules"
        android:dataExtractionRules="@xml/app_data_extraction_rules"
        tools:replace="android:fullBackupContent,android:dataExtractionRules">
        ...
    </application>
</manifest>
```

Khi dùng file XML backup của riêng ứng dụng, nhớ bổ sung quy tắc loại trừ `PREFS_NAME.xml` để tránh sao lưu token và thông tin phiên đăng nhập ra ngoài thiết bị:

```xml
<!-- res/xml/app_backup_rules.xml (Android 11 trở xuống) -->
<full-backup-content>
    <exclude domain="sharedpref" path="PREFS_NAME.xml" />
</full-backup-content>

<!-- res/xml/app_data_extraction_rules.xml (Android 12+) -->
<data-extraction-rules>
    <cloud-backup>
        <exclude domain="sharedpref" path="PREFS_NAME.xml" />
    </cloud-backup>
    <device-transfer>
        <exclude domain="sharedpref" path="PREFS_NAME.xml" />
    </device-transfer>
</data-extraction-rules>
```

## Bước tiếp theo

- [Khởi tạo & Kết nối](/v2-beta/android-sdk/khoi-tao-sdk) — Khai báo quyền Android và kết nối tài khoản bằng `VBotClient`
- [Thông báo đẩy](/v2-beta/android-sdk/push-notification) — Cấu hình FCM nhận cuộc gọi đến
