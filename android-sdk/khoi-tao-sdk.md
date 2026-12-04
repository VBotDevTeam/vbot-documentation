---
outline: deep
---

# Khởi tạo SDK

Hướng dẫn cấu hình quyền, khởi tạo `VBotClient` và kết nối tài khoản (bao gồm **Zero-Config SSO** từ v2.0.0 Beta) trong ứng dụng Android.

## Quyền (Permissions)

SDK khai báo sẵn các quyền cần thiết trong manifest của thư viện (`INTERNET`, `ACCESS_NETWORK_STATE`, `DISABLE_KEYGUARD`, `POST_NOTIFICATIONS`, `USE_FULL_SCREEN_INTENT`). Riêng quyền `BLUETOOTH_CONNECT` được đóng gói sẵn trong `VBotPhoneSDKAndroid-Meet` (v2.0.0 Beta); nếu chỉ dùng `VBotPhoneSDKAndroid-Public` và có nhu cầu kết nối tai nghe Bluetooth trên Android 12+, hãy khai báo thêm `BLUETOOTH_CONNECT`.

**Ứng dụng của bạn PHẢI tự khai báo** trong `AndroidManifest.xml`:

```xml
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.RECORD_AUDIO" />
<!-- Khai báo thêm CAMERA khi sử dụng gọi video / phòng họp (v2.0.0 Beta) -->
<uses-permission android:name="android.permission.CAMERA" />
```

Xin **runtime permissions** trước khi thực hiện cuộc gọi hoặc tham gia phòng họp (`RECORD_AUDIO` bắt buộc để gọi/nghe; bổ sung `CAMERA` khi gọi video/phòng họp, `BLUETOOTH_CONNECT` trên Android 12+ và `POST_NOTIFICATIONS` trên Android 13+):

```kotlin
private val permissionLauncher = registerForActivityResult(
    ActivityResultContracts.RequestMultiplePermissions()
) { result ->
    val micGranted = result[Manifest.permission.RECORD_AUDIO] == true
    // micGranted == false → chặn luồng gọi, hướng dẫn user vào Settings bật lại
}

private fun requestCallPermissions(includeVideoAndBluetooth: Boolean = true) {
    val needed = mutableListOf(Manifest.permission.RECORD_AUDIO)
    if (includeVideoAndBluetooth) {
        needed.add(Manifest.permission.CAMERA)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            needed.add(Manifest.permission.BLUETOOTH_CONNECT)
        }
    }
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
        needed.add(Manifest.permission.POST_NOTIFICATIONS)
    }
    permissionLauncher.launch(needed.toTypedArray())
}
```

## Khởi tạo & Kết nối (Zero-Config SSO)

Từ **v2.0.0 (Dự kiến / Beta)**, `VBotClient.setup(...)` tự động lưu cấu hình cục bộ để giữ nguyên môi trường khi app được đánh thức từ trạng thái đã đóng qua push notification. Khi gọi `connect(...)`, nếu dự án VBot đã bật tính năng gọi thoại/video & phòng họp và `enableMeet = true` (mặc định), SDK tự động đồng bộ phiên đăng nhập mà không cần cấu hình đăng nhập riêng.

### Kotlin

```kotlin
val config = VBotConfig(
    environment = VBotEnvironment.PRODUCTION, // PRODUCTION (mặc định), STAGING, hoặc SANDBOX
    customBaseUrl = null,                     // URL API tùy chỉnh (ghi đè environment)
    // Tham số từ v2.0.0 (Dự kiến / Beta):
    enableMeet = true,                        // Mặc định true: bật Zero-Config SSO cho gọi video & phòng họp
    customMeetBaseUrl = null                  // URL tùy chỉnh (tùy chọn)
)

val client = VBotClient(applicationContext)
if (!client.isSetup()) {
    client.setup(config)
}

// Kết nối VBotClient — trả kết quả một lần qua completion
client.connect(token = "vbot-token", tokenFirebase = "fcm-token") { displayName, error ->
    if (error == null) {
        // Kết nối thành công — displayName là tên hiển thị của tài khoản
        // (v2.0.0 Beta) Kiểm tra tính năng video/cuộc gọi nhóm/phòng họp đã sẵn sàng:
        val meetReady = client.isMeetAvailable()
    } else {
        // Thất bại — error.code / error.message
    }
}
```

### Java (`v2.0.0` Beta)

```java
VBotClient client = new VBotClient(getApplicationContext());
if (!client.isSetup()) {
    client.setup(new VBotConfig(VBotEnvironment.PRODUCTION));
}

client.connect(vbotToken, fcmToken, (displayName, error) -> {
    runOnUiThread(() -> {
        if (error == null) {
            boolean meetReady = client.isMeetAvailable();
        } else {
            int code = error.getCode();
            String msg = error.getMessage();
        }
    });
});
```

Trong đó:

- **token**: Token định danh thành viên do backend của bạn cấp.
- **tokenFirebase**: FCM push token của thiết bị (để server gửi thông báo cuộc gọi đến).

| Giá trị `VBotEnvironment` | URL API |
| --- | --- |
| `PRODUCTION` _(mặc định)_ | `https://open-api-h01.vbot.vn/v3.0/` |
| `STAGING` | `https://open-api-staging.vbot.vn/v3.0/` |
| `SANDBOX` | `https://apivbottest.vpmedia.vn/open-api-v3` |

Truy vấn trạng thái tài khoản:

```kotlin
client.isUserConnected()      // Đã có token lưu cục bộ hay chưa
client.isMeetAvailable()      // (v2.0.0 Beta) Tài khoản và module gọi thoại/video & phòng họp đã sẵn sàng
client.userDisplayName()      // Tên hiển thị tài khoản
client.getStateAccount()      // AccountRegistrationState
```

## Ngắt kết nối

`disconnect()` kết thúc các cuộc gọi đang hoạt động, hủy đăng ký push trên hệ thống, đăng xuất trên máy chủ và xoá toàn bộ credential cục bộ. Kết quả trả qua completion `VBotCompletion`:

```kotlin
client.disconnect { _, error ->
    if (error != null) {
        // logout trên server thất bại (offline, timeout...) — nhưng session cục bộ đã được xóa
    }
}
```

> Phân biệt: `endCall()` / `endActiveCall()` chỉ kết thúc cuộc gọi hiện tại; `disconnect()` đăng xuất hẳn tài khoản. Ở v2.0.0 Beta, chức năng `joinAsGuest(...)` vẫn hoạt động bình thường sau khi đã `disconnect()`.
