---
outline: deep
---

# Push Notification

VBot Android SDK sử dụng Google Firebase để nhận thông báo cuộc gọi đến.

## Trên Firebase

Tạo Project

Thêm ứng dụng của bạn vào Project vừa tạo

Tải file <span class="highlight-text"> google-services.json </span>

Vào <span class="highlight-text"> Project Setting </span> -> <span class="highlight-text"> Service accounts </span> -> <span class="highlight-text"> Firebase Admin SDK </span>

Trong màn hình hiện ra. Chọn <span class="highlight-text"> Java </span>

Chọn <span class="highlight-text"> Generate new private key </span>

![Push1](/Push-Notification/Push1.png)

Mở file vừa tải về. Sao chép toàn bộ nội dung có trong file

## Trên Website VBot

Dùng tài khoản Admin đăng nhập vào website [VBot.vn](https://vbot.vn)

Truy cập vào <span class="highlight-text"> Cài đặt nhóm </span> -> <span class="highlight-text"> SDK Mobile Push </span>

Chọn <span style="color: #22c55e;">+ Thêm mới</span>

![Push2](/Push-Notification/Push2.png)

Nhập tên của app

Chọn loại là <span class="highlight-text"> FCM Push Credential (Android)</span>

Dán nội dung file vừa sao chép ở bước trên vào ô <span class="highlight-text"> KEY </span>

Chọn <span class="highlight-text"> Lưu </span>

![Push3](/Push-Notification/Push3.avif)

::: tip Cấu hình cho cuộc gọi thoại/video & Cuộc gọi nhóm (`v2.0.0` Beta)
Nếu dự án sử dụng thêm tính năng gọi thoại/video & Cuộc gọi nhóm ở bản `2.0.0`, hãy tải file JSON **Firebase Service Account** vừa tạo lên mục **Push Settings** của tổ chức trên cổng quản trị với `identifier` trùng khớp với `applicationId` của ứng dụng Android (ví dụ `com.example.vbotphone`).
:::

## Trên Project App của bạn

Thêm <span class="highlight-text"> google-services.json </span> vào thư mục <span class="highlight-text"> app </span>

![Push4](/Push-Notification/Push4.png)

Trong file <span class="highlight-text"> build.gradle(Module :app) </span>

Ở mục <span class="highlight-text"> dependencies </span>, thêm 2 dòng sau:

```groovy
implementation platform('com.google.firebase:firebase-bom:32.4.0')
implementation 'com.google.firebase:firebase-messaging-ktx:23.3.1'
```

Ở mục <span class="highlight-text"> plugins </span>, thêm dòng sau:

```groovy
id 'com.google.gms.google-services'
```

Trong file <span class="highlight-text"> build.gradle(Project) </span>, ở mục <span class="highlight-text"> plugins </span>, thêm dòng sau:

```groovy
id 'com.google.gms.google-services'
```

## Nhận cuộc gọi đến

VBot SDK **không** tự khai báo `FirebaseMessagingService`. App của bạn sở hữu service và chuyển tiếp token cũng như payload thông báo đẩy vào `VBotClient`. Nhờ vậy SDK **cùng tồn tại** an toàn với `firebase_messaging` / hệ thống notification nghiệp vụ sẵn có của bạn, không tranh chấp `MESSAGING_EVENT`.

Trong file <span class="highlight-text"> manifests </span>, ở thẻ <span class="highlight-text"> application </span>, khai service của **chính app bạn**:

```xml
<service
    android:name=".FirebaseService"
    android:exported="false"
    android:stopWithTask="false">
    <intent-filter>
        <action android:name="com.google.firebase.MESSAGING_EVENT" />
    </intent-filter>
</service>
```

Tạo class đón thông báo FCM. Từ **v2.0.0 (Dự kiến / Beta)**, sử dụng `updatePushToken(token)` và `handlePushNotification(data)` để định tuyến hợp nhất cho cả cuộc gọi tổng đài lẫn cuộc gọi thoại/video đến:

::: code-group

```kotlin [v2.0.0 (Dự kiến / Beta)]
class FirebaseService : FirebaseMessagingService() {
    override fun onNewToken(token: String) {
        obtainClient().updatePushToken(token)
    }

    override fun onMessageReceived(remoteMessage: RemoteMessage) {
        val data = HashMap(remoteMessage.data)
        obtainClient().handlePushNotification(data)
    }

    private fun obtainClient(): VBotClient {
        // VBotClient tự khôi phục cấu hình VBotConfig đã lưu qua setup();
        // chỉ fallback PRODUCTION nếu app chưa từng gọi setup().
        return VBotClient(applicationContext).apply {
            if (!isSetup()) {
                setup(VBotConfig(VBotEnvironment.PRODUCTION))
            }
        }
    }
}
```

```kotlin [v1.1.5 (Ổn định hiện tại)]
class FirebaseService : FirebaseMessagingService() {
    override fun onNewToken(token: String) {
        // Lưu token; truyền vào connect() ở lần kết nối kế tiếp
    }

    override fun onMessageReceived(remoteMessage: RemoteMessage) {
        val map = HashMap(remoteMessage.data) // cần chứa key "transId" và "offCall"
        VBotClient(applicationContext).apply {
            if (!isSetup()) setup(VBotConfig(VBotEnvironment.PRODUCTION))
            notificationCall(map)
        }
    }
}
```

:::

### Cơ chế phân luồng của `handlePushNotification(data)` (`v2.0.0` Beta)

- **Thông báo cuộc gọi tổng đài** (`offCall` / `transId`): tự động kiểm tra xung đột với cuộc gọi thoại/video đang diễn ra rồi xử lý cuộc gọi đến (`offCall == "0"`: hiện notification & chuẩn bị kết nối; `offCall != "0"`: hủy thông báo). Nếu không kết nối được trong **20 giây** → `onCallEnded(incomingCallTimeout)` và tự dọn.
- **Thông báo cuộc gọi thoại/video & Cuộc gọi nhóm**: tự động kiểm tra xung đột với cuộc gọi tổng đài đang diễn ra rồi hiển thị giao diện nhận cuộc gọi đến.
- Hàm `notificationCall(map)` cũ vẫn được giữ để tương thích ngược (nội bộ chuyển tiếp sang `handlePushNotification`).

::: tip Nếu app đã dùng firebase_messaging (Flutter)
Nếu bạn đã có service xử lý notification nghiệp vụ, chỉ cần trong `onMessageReceived` chuyển tiếp payload sang `handlePushNotification(data)` (ở v2.0.0 Beta) hoặc route payload có `transId`/`offCall` sang `notificationCall(map)` (ở v1.1.5), các notification nghiệp vụ còn lại xử lý như bình thường. Android chỉ cho một service nhận `MESSAGING_EVENT` — hãy dùng service sẵn có của bạn, không khai thêm service riêng cho VBot.
:::
