---
outline: deep
---

# Khởi tạo & Kết nối

Hướng dẫn khai báo quyền, cấu hình `VBotConfig`, khởi tạo `VBotClient`, kết nối tài khoản và ngắt kết nối trên Android (`1.x`).

## 1. Quyền (Permissions)

SDK khai báo sẵn 3 quyền trong manifest của thư viện: `DISABLE_KEYGUARD`, `POST_NOTIFICATIONS`, `USE_FULL_SCREEN_INTENT`. **Ứng dụng của bạn phải tự khai báo** trong `AndroidManifest.xml`:

```xml
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.RECORD_AUDIO" />
```

Xin **runtime permission** trước khi thực hiện hoặc nhận cuộc gọi — bắt buộc có `RECORD_AUDIO` để gọi/nghe và `POST_NOTIFICATIONS` trên Android 13+:

```kotlin
private val permissionLauncher = registerForActivityResult(
    ActivityResultContracts.RequestMultiplePermissions()
) { result ->
    val micGranted = result[Manifest.permission.RECORD_AUDIO] == true
    // micGranted == false → chặn luồng gọi, hướng dẫn người dùng vào Settings bật lại
}

private fun requestCallPermissions() {
    val needed = mutableListOf(Manifest.permission.RECORD_AUDIO)
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
        needed.add(Manifest.permission.POST_NOTIFICATIONS)
    }
    permissionLauncher.launch(needed.toTypedArray())
}
```

## 2. Cấu hình (`VBotConfig` & `VBotEnvironment`)

| Tham số | Kiểu | Mặc định | Mô tả |
| --- | --- | --- | --- |
| `environment` | `VBotEnvironment` | `VBotEnvironment.PRODUCTION` | Môi trường kết nối (`PRODUCTION`, `STAGING`, `SANDBOX`) |
| `customBaseUrl` | `String?` | `null` | URL API tùy chỉnh để ghi đè cấu hình mặc định theo môi trường |

## 3. Khởi tạo (`setup`) & Kết nối (`connect`)

Gọi `client.setup(config)` trước khi kết nối, sau đó gọi `client.connect(token, tokenFirebase)` để đăng nhập tài khoản SDK lên tổng đài:

```kotlin
val config = VBotConfig(
    environment = VBotEnvironment.PRODUCTION, // PRODUCTION (mặc định), STAGING, hoặc SANDBOX
    customBaseUrl = null                      // URL API tùy chỉnh nếu muốn ghi đè môi trường
)

val client = VBotClient(context)
client.setup(config) // Hoặc client.setup() nếu dùng cấu hình mặc định

// Kết nối VBotClient — trả kết quả một lần qua completion
client.connect(token = "vbot-token", tokenFirebase = "fcm-token") { displayName, error ->
    if (error == null) {
        // Kết nối thành công — displayName là tên hiển thị của tài khoản
    } else {
        // Thất bại — kiểm tra error.code / error.message
    }
}
```

Trong đó:
- **`token`**: Token định danh tài khoản do backend của bạn cấp (xem [Cấp phát Token từ Backend](/web/backend-provisioning)) hoặc sao chép từ cổng quản trị khi test nhanh.
- **`tokenFirebase`**: FCM push token của thiết bị để máy chủ gửi thông báo cuộc gọi đến.

## 4. Ngắt kết nối (`disconnect`)

`disconnect()` kết thúc cuộc gọi hiện tại, đăng xuất khỏi máy chủ và xoá thông tin phiên cục bộ. Kết quả trả qua completion `VBotCompletion`:

```kotlin
client.disconnect { _, error ->
    if (error != null) {
        // Đăng xuất trên máy chủ thất bại (offline, timeout...) — phiên cục bộ đã được xoá
    }
}
```

> **Phân biệt:** `endCall()` chỉ kết thúc cuộc gọi đang diễn ra; `disconnect()` đăng xuất hẳn tài khoản khỏi tổng đài.

---

**Bước tiếp theo:**
- [Cuộc gọi](/android-sdk/huong-dan-su-dung) — Lắng nghe sự kiện, gọi đi, nhận cuộc gọi đến và thao tác trong cuộc gọi
- [Thông báo đẩy](/android-sdk/push-notification) — Lấy `tokenFirebase` và xử lý cuộc gọi đến qua FCM
