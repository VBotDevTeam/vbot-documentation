---
outline: deep
---

# Khởi tạo & Kết nối

> **Beta · Staging:** Áp dụng cho Android SDK `2.0.0` trên môi trường `VBotEnvironment.STAGING`. Xem bản ổn định tại [Android SDK (1.x)](/android-sdk/khoi-tao-sdk).

Hướng dẫn cấu hình quyền, khởi tạo `VBotClient`, kết nối tài khoản, lấy danh sách hotline và ngắt kết nối trong ứng dụng Android.

## Quyền (Permissions)

SDK khai báo sẵn các quyền cần thiết trong manifest của thư viện (`INTERNET`, `ACCESS_NETWORK_STATE`, `DISABLE_KEYGUARD`, `POST_NOTIFICATIONS`, `USE_FULL_SCREEN_INTENT`). Riêng quyền `BLUETOOTH_CONNECT` được đóng gói sẵn trong `VBotPhoneSDKAndroid-Meet`; nếu chỉ dùng `VBotPhoneSDKAndroid-Public` và có nhu cầu kết nối tai nghe Bluetooth trên Android 12+, hãy khai báo thêm `BLUETOOTH_CONNECT` trong manifest của ứng dụng.

**Ứng dụng của bạn PHẢI tự khai báo** trong `AndroidManifest.xml`:

```xml
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.RECORD_AUDIO" />
<!-- Khai báo thêm CAMERA khi sử dụng gọi video / Cuộc gọi nhóm / Phòng họp -->
<uses-permission android:name="android.permission.CAMERA" />
```

Xin **runtime permissions** trước khi thực hiện cuộc gọi hoặc tham gia phòng họp (`RECORD_AUDIO` bắt buộc để gọi/nghe; bổ sung `CAMERA` khi gọi video/phòng họp, `BLUETOOTH_CONNECT` trên Android 12+ và `POST_NOTIFICATIONS` trên Android 13+):

```kotlin
private val permissionLauncher = registerForActivityResult(
    ActivityResultContracts.RequestMultiplePermissions()
) { result ->
    val micGranted = result[Manifest.permission.RECORD_AUDIO] == true
    // micGranted == false → chặn luồng gọi, hướng dẫn người dùng vào Cài đặt bật lại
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

## Khởi tạo & Cấu hình (`VBotConfig`)

`VBotClient.setup(config)` tự động lưu cấu hình cục bộ để giữ nguyên môi trường và chế độ hiển thị ngay cả khi ứng dụng được đánh thức từ trạng thái đã đóng qua thông báo đẩy.

### Tham số `VBotConfig`

| Tham số | Kiểu | Mặc định | Mô tả |
| --- | --- | --- | --- |
| `environment` | `VBotEnvironment` | `VBotEnvironment.PRODUCTION` | Môi trường kết nối API (`PRODUCTION`, `STAGING`, `SANDBOX`) |
| `customBaseUrl` | `String?` | `null` | URL API tùy chỉnh (ghi đè `environment`) |
| `enableMeet` | `Boolean` | `true` | Tự động kích hoạt gọi thoại/video 1-1, Cuộc gọi nhóm và Phòng họp khi dự án hỗ trợ |
| `useCustomUI` | `Boolean` | `false` | `false`: SDK tự mở màn hình mặc định cho cả tổng đài lẫn 1-1/nhóm & phòng họp; `true`: tắt toàn bộ màn hình UI của SDK để ứng dụng tự dựng giao diện |

::: warning Quy định giao thức `https://` cho `customBaseUrl`
Trong bản phát hành (`Release`), `customBaseUrl` **bắt buộc phải sử dụng giao thức `https://`** (không dùng `http://`; riêng `http://localhost` hoặc `http://127.0.0.1` chỉ được phép trong bản `Debug` để kiểm thử cục bộ). Nếu giá trị không hợp lệ, SDK sẽ bỏ qua và sử dụng URL mặc định của `environment`.
:::

| Giá trị `VBotEnvironment` | URL API |
| --- | --- |
| `PRODUCTION` _(mặc định)_ | `https://open-api-h01.vbot.vn/v3.0/` |
| `STAGING` _(khuyên dùng cho Beta)_ | `https://open-api-staging.vbot.vn/v3.0/` |
| `SANDBOX` | `https://apivbottest.vpmedia.vn/open-api-v3` |

## Kết nối tài khoản (`connect` / `connectAwait`)

Khi gọi `connect(token, tokenFirebase)` thành công, nếu dự án VBot đã bật tính năng gọi thoại/video, Cuộc gọi nhóm & Phòng họp và `enableMeet = true` (mặc định), SDK tự động kích hoạt tính năng này mà không cần bước đăng nhập riêng.

- **token**: Token định danh thành viên *(bắt buộc, không được rỗng)* — do backend của bạn cấp qua API ([Cấp phát Token từ Backend](/web/backend-provisioning)), hoặc sao chép trực tiếp từ trang quản trị (`Cài đặt nhóm → Thành viên → Lấy Token SDK`) khi kiểm thử Staging.
- **tokenFirebase**: FCM push token của thiết bị để nhận thông báo cuộc gọi đến *(bắt buộc, không được rỗng)*.

::: code-group

```kotlin [Kotlin (Callback & Coroutine)]
val config = VBotConfig(
    environment = VBotEnvironment.STAGING,
    customBaseUrl = null,
    enableMeet = true,
    useCustomUI = false
)

val client = VBotClient(applicationContext)
if (!client.isSetup()) {
    client.setup(config)
}

// Cách 1: Dùng callback (trả kết quả trên Main thread)
client.connect(token = vbotToken, tokenFirebase = fcmToken) { _, error ->
    if (error == null) {
        val displayName = client.userDisplayName()
        val meetReady = client.isMeetAvailable()
    } else {
        // error.code / error.message
    }
}

// Cách 2: Dùng suspend trong coroutine (ném VBotException nếu lỗi)
lifecycleScope.launch {
    try {
        client.connectAwait(token = vbotToken, tokenFirebase = fcmToken)
        val displayName = client.userDisplayName()
        val meetReady = client.isMeetAvailable()
    } catch (e: VBotException) {
        // e.error.code / e.error.message
    }
}
```

```java [Java]
VBotConfig config = new VBotConfig(
        VBotEnvironment.STAGING,
        null,   // customBaseUrl
        true,   // enableMeet
        false   // useCustomUI
);

VBotClient client = new VBotClient(getApplicationContext());
if (!client.isSetup()) {
    client.setup(config);
}

// Kết quả trả về trực tiếp trên Main thread
client.connect(vbotToken, fcmToken, (res, error) -> {
    if (error == null) {
        String displayName = client.userDisplayName();
        boolean meetReady = client.isMeetAvailable();
    } else {
        int code = error.getCode();
        String msg = error.getMessage();
    }
});
```

:::

Truy vấn trạng thái tài khoản:

```kotlin
client.isSetup()            // Đã gọi setup() hay chưa
client.isUserConnected()    // Đã có token lưu cục bộ hay chưa
client.isMeetAvailable()    // Tài khoản và tính năng gọi video/nhóm/phòng họp đã sẵn sàng
client.userDisplayName()    // Tên hiển thị tài khoản hoặc null
client.userToken()          // Token người dùng hiện tại hoặc null
client.getStateAccount()    // AccountRegistrationState (Progress, Ok, Error, None)
client.getAccountUsername() // Định danh tài khoản nội bộ hoặc null
```

## Lấy danh sách Hotline (`getHotlines` / `getHotlinesAwait`)

Dùng để lấy danh sách đầu số hotline khả dụng của tài khoản khi thực hiện cuộc gọi tổng đài:

::: code-group

```kotlin [Kotlin (Callback & Coroutine)]
// Cách 1: Callback trên Main thread
client.getHotlines { hotlines, error ->
    if (error == null && hotlines != null) {
        hotlines.forEach { hotline ->
            Log.d("VBot", "${hotline.name} - ${hotline.phoneNumber}")
        }
    } else {
        // error?.code / error?.message
    }
}

// Cách 2: Coroutine suspend
lifecycleScope.launch {
    try {
        val hotlines: List<Hotline> = client.getHotlinesAwait()
        hotlines.forEach { hotline ->
            Log.d("VBot", "${hotline.name} - ${hotline.phoneNumber}")
        }
    } catch (e: VBotException) {
        // e.error.code / e.error.message
    }
}
```

```java [Java]
client.getHotlines((hotlines, error) -> {
    if (error == null && hotlines != null) {
        for (Hotline hotline : hotlines) {
            Log.d("VBot", hotline.getName() + " - " + hotline.getPhoneNumber());
        }
    } else if (error != null) {
        Log.e("VBot", error.getCode() + ": " + error.getMessage());
    }
});
```

:::

Mỗi phần tử `Hotline` gồm 2 thuộc tính: `name: String` (tên hotline) và `phoneNumber: String` (số điện thoại hotline).

## Ngắt kết nối (`disconnect` / `disconnectAwait`)

`disconnect()` kết thúc các cuộc gọi đang hoạt động, hủy đăng ký push trên hệ thống, đăng xuất trên máy chủ và xoá toàn bộ dữ liệu xác thực cục bộ:

::: code-group

```kotlin [Kotlin]
// Callback
client.disconnect { _, error ->
    if (error != null) {
        // Đăng xuất trên máy chủ thất bại (mất mạng, timeout...), nhưng dữ liệu phiên cục bộ đã được xóa
    }
}

// Hoặc Coroutine suspend
lifecycleScope.launch {
    try {
        client.disconnectAwait()
    } catch (e: VBotException) {
        // e.error.code / e.error.message
    }
}
```

```java [Java]
client.disconnect((res, error) -> {
    if (error != null) {
        // Dữ liệu phiên cục bộ luôn được xóa ngay cả khi gọi API đăng xuất thất bại
    }
});
```

:::

> Phân biệt: `endCall()` chỉ kết thúc cuộc gọi hiện tại; `disconnect()` đăng xuất hẳn tài khoản. Sau khi `disconnect()` (hoặc trước khi `connect()`), chức năng tham gia phòng họp tư cách khách `joinAsGuest(...)` vẫn hoạt động bình thường.

## Bước tiếp theo

- [Cuộc gọi](/v2-beta/android-sdk/cuoc-goi) — Gọi thoại tổng đài, gọi thoại/video 1-1, Cuộc gọi nhóm & `ClientListener`
- [Phòng họp trực tuyến](/v2-beta/android-sdk/phong-hop) — Tạo, tham gia và quản lý phòng họp (`createMeeting`, `joinMeeting`, `joinAsGuest`)
- [Thông báo đẩy](/v2-beta/android-sdk/push-notification) — Cấu hình FCM để nhận cuộc gọi đến khi ứng dụng ở nền / tắt hẳn
