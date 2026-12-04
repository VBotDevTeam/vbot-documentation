---
outline: deep
---

# Cấu hình SDK

Từ phiên bản **2.0.0 (Dự kiến / Beta)**, VBot Android SDK hỗ trợ 2 artifact độc lập cho phép tối ưu dung lượng nếu chỉ gọi thoại tổng đài, hoặc tích hợp trọn bộ gọi thoại/video 1-1, **Cuộc gọi nhóm** và **Phòng họp trực tuyến**.

::: warning Phiên bản Dự kiến / Beta
Phiên bản **`2.0.0`** hiện ở trạng thái **Dự kiến / Beta** và chưa được publish chính thức lên kho Maven GitHub. Đối với ứng dụng Production hiện tại, vui lòng tiếp tục dùng phiên bản ổn định **`1.1.5`** (`com.github.VBotDevTeam:VBotPhoneSDKAndroid-Public:1.1.5`).
:::

## 1. So sánh Artifact

| Nhu cầu tích hợp | Tọa độ Maven | `minSdk` | `compileSdk` | Ghi chú |
| --- | --- | --- | --- | --- |
| **Chỉ gọi thoại tổng đài (Ổn định hiện tại: `1.1.5`)** | `com.github.VBotDevTeam:VBotPhoneSDKAndroid-Public:1.1.5`<br/>*(Dự kiến Beta: `2.0.0`)* | `23` | `34` | Nhẹ, tương thích Kotlin 1.9+, không kéo thư viện video/UI phòng họp |
| **Phone + Gọi thoại/video, Cuộc gọi nhóm & Phòng họp (`2.0.0` Beta)** | `com.github.VBotDevTeam:VBotPhoneSDKAndroid-Meet:2.0.0` | `24` | `35` | Tự động kéo `VBotPhoneSDKAndroid-Public:2.0.0` cùng giao diện cuộc gọi/phòng họp & PiP tích hợp sẵn |

## 2. Thêm Maven Repository

Thêm vào `settings.gradle` (hoặc `settings.gradle.kts` / `build.gradle` ở thư mục gốc). Kho Maven tĩnh không yêu cầu credential:

::: code-group

```kotlin [settings.gradle.kts]
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
        maven(url = "https://raw.githubusercontent.com/VBotDevTeam/VBotPhoneSDKAndroid-Public/main/")

        // Bắt buộc thêm 2 repository dưới đây nếu dùng VBotPhoneSDKAndroid-Meet (2.0.0 Beta):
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

        // Bắt buộc thêm 2 repository dưới đây nếu dùng VBotPhoneSDKAndroid-Meet (2.0.0 Beta):
        maven { url 'https://raw.githubusercontent.com/VBotDevTeam/VBotMeetSDKAndroid-Public/main/' }
        maven { url 'https://jitpack.io' }
    }
}
```

:::

## 3. Thêm SDK vào `app/build.gradle(.kts)`

Toàn bộ thư viện mạng và phụ thuộc bên thứ ba của SDK đã được đóng gói sẵn (shade) dưới namespace nội bộ `com.vpmedia.sdkvbot.shaded.*`. Bạn chỉ cần khai báo **một dòng** duy nhất, không cần thêm `okhttp`, `retrofit`, `okio`, `gson`, `rxjava` hay cấu hình `exclude`.

```kotlin
dependencies {
    // Bản ổn định hiện tại (chỉ gọi thoại tổng đài):
    implementation("com.github.VBotDevTeam:VBotPhoneSDKAndroid-Public:1.1.5")

    // --- HOẶC bản v2.0.0 (Dự kiến / Beta) ---
    // Lựa chọn A: Chỉ gọi thoại tổng đài (minSdk 23+)
    // implementation("com.github.VBotDevTeam:VBotPhoneSDKAndroid-Public:2.0.0")

    // Lựa chọn B: Trọn bộ gọi tổng đài + gọi thoại/video, Cuộc gọi nhóm & Phòng họp (minSdk 24+)
    // (Đã bao gồm VBotPhoneSDKAndroid-Public:2.0.0 — không khai báo trùng)
    // implementation("com.github.VBotDevTeam:VBotPhoneSDKAndroid-Meet:2.0.0")
}
```

::: tip Yêu cầu cấu hình cho `VBotPhoneSDKAndroid-Meet` (`2.0.0` Beta)
- Cần `minSdk >= 24`, `compileSdk >= 35` và Java 17 (`sourceCompatibility` / `targetCompatibility = JavaVersion.VERSION_17`).
- Hỗ trợ đầy đủ cả Kotlin lẫn Java thuần và ứng dụng dùng XML/ViewBinding (không bắt buộc bật Jetpack Compose compiler plugin).
:::

::: warning Nâng cấp từ 1.0.x
Hãy **xoá toàn bộ** các dòng khai báo `rxjava` / `gson` / `retrofit` / `okhttp` / `reactive-streams` / `timber` mà tài liệu cũ yêu cầu, cùng mọi `exclude group: 'com.squareup.okio'` đã thêm để né xung đột — chúng không còn cần thiết. Đồng thời chuyển repository sang `raw.githubusercontent.com` như hướng dẫn trên.
:::

## 4. ProGuard / R8

Cả `VBotPhoneSDKAndroid-Public` và `VBotPhoneSDKAndroid-Meet` đều đóng gói sẵn **consumer ProGuard rules** (`consumer-rules.pro`) bên trong AAR. Khi bật `minifyEnabled true` hoặc `shrinkResources true` ở bản release, ứng dụng tích hợp **không cần** khai báo thêm rule ProGuard thủ công cho SDK.
