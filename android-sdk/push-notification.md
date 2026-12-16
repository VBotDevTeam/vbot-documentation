---
outline: deep
---

# Thông báo đẩy (Push Notification)

VBot Android SDK sử dụng Google Firebase Cloud Messaging (FCM) để đánh thức ứng dụng và nhận thông báo cuộc gọi đến.

## 1. Cấu hình trên Firebase Console

1. Tạo Firebase Project mới (hoặc chọn Project hiện có) và thêm ứng dụng Android của bạn vào Project.
2. Tải tệp `google-services.json` về máy.
3. Vào <span class="highlight-text">Project Settings</span> → <span class="highlight-text">Service accounts</span> → <span class="highlight-text">Firebase Admin SDK</span>.
4. Chọn <span class="highlight-text">Java</span>, sau đó bấm <span class="highlight-text">Generate new private key</span> để tải tệp JSON khóa dịch vụ.

![Push1](/Push-Notification/Push1.png)

5. Mở tệp JSON vừa tải về và sao chép toàn bộ nội dung bên trong.

## 2. Khai báo chứng chỉ trên VBot.vn

1. Đăng nhập tài khoản Admin tại [VBot.vn](https://vbot.vn).
2. Truy cập <span class="highlight-text">Cài đặt nhóm</span> → <span class="highlight-text">SDK Mobile Push</span> → chọn <span style="color: #22c55e;">+ Thêm mới</span>.

![Push2](/Push-Notification/Push2.png)

3. Nhập tên ứng dụng, chọn loại <span class="highlight-text">FCM Push Credential (Android)</span>, dán toàn bộ nội dung JSON đã sao chép vào ô <span class="highlight-text">KEY</span> rồi bấm <span class="highlight-text">Lưu</span>.

![Push3](/Push-Notification/Push3.avif)

## 3. Cấu hình trong Project Android

1. Đặt tệp `google-services.json` vào thư mục `app/`.

![Push4](/Push-Notification/Push4.png)

2. Trong tệp `build.gradle (Module :app)`, bổ sung dependencies và plugin:

```groovy
plugins {
    id 'com.google.gms.google-services'
}

dependencies {
    implementation platform('com.google.firebase:firebase-bom:32.4.0')
    implementation 'com.google.firebase:firebase-messaging-ktx:23.3.1'
}
```

3. Trong tệp `build.gradle (Project)`, đảm bảo đã khai báo plugin `com.google.gms.google-services`.

## 4. Nhận & xử lý payload cuộc gọi đến

VBot SDK **không** tự khai báo `FirebaseMessagingService`. Ứng dụng của bạn tự quản lý service và chuyển payload cuộc gọi vào `notificationCall(map)`, giúp SDK chạy song song an toàn với thông báo nghiệp vụ có sẵn mà không tranh chấp `MESSAGING_EVENT`.

1. Khai báo service của ứng dụng trong `AndroidManifest.xml`:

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

2. Chuyển `HashMap<String, String>` chứa payload cuộc gọi sang SDK trong `onMessageReceived`:

```kotlin
class FirebaseService : FirebaseMessagingService() {
    override fun onNewToken(token: String) {
        // Lưu FCM token để truyền vào client.connect(token, tokenFirebase)
    }

    override fun onMessageReceived(remoteMessage: RemoteMessage) {
        val map = HashMap(remoteMessage.data) // Cần chứa key "transId" và "offCall"
        VBotClient(applicationContext).apply {
            if (!isSetup()) setup(VBotConfig(VBotEnvironment.PRODUCTION))
            notificationCall(map)
        }
    }
}
```

Cơ chế xử lý của `notificationCall(map)`:
- **`offCall == "0"`**: Hiển thị thông báo cuộc gọi đến và chuẩn bị kết nối. Nếu không thiết lập được trong **20 giây** → phát `onCallEnded(IncomingCallTimeout)`.
- **`offCall != "0"`**: Cuộc gọi đã bị hủy từ phía người gọi → hủy chuẩn bị và gỡ thông báo.

::: tip Nếu app đã dùng `firebase_messaging` (Flutter)
Nếu dự án đã có service xử lý thông báo nghiệp vụ, trong `onMessageReceived` hãy phân loại theo key `transId`/`offCall`: thông báo cuộc gọi thì chuyển sang `notificationCall(map)`, các thông báo khác giữ nguyên luồng cũ. Android chỉ cho phép một service nhận `MESSAGING_EVENT` — không khai báo thêm service riêng cho VBot.
:::

---

**Xem thêm:**
- [Cuộc gọi](/android-sdk/huong-dan-su-dung) — Thao tác nghe (`answerCall`), từ chối (`declineIncomingCall`) và lắng nghe sự kiện
- [Mã lỗi & Enum](/android-sdk/ma-loi) — Tra cứu lý do kết thúc cuộc gọi
