---
outline: deep
---

# Thông báo đẩy

> **Beta · Staging:** Áp dụng cho Android SDK `2.0.0` trên môi trường `VBotEnvironment.STAGING`. Xem bản ổn định tại [Android SDK (1.x)](/android-sdk/push-notification).

VBot Android SDK sử dụng Google Firebase Cloud Messaging (FCM) để nhận thông báo cuộc gọi đến cho cả cuộc gọi thoại tổng đài lẫn cuộc gọi thoại/video 1-1 và lời mời **Cuộc gọi nhóm**.

## Trên Firebase

1. Tạo Project trên Firebase Console.
2. Thêm ứng dụng Android của bạn vào Project vừa tạo.
3. Tải file <span class="highlight-text">google-services.json</span>.
4. Vào <span class="highlight-text">Project Settings</span> → <span class="highlight-text">Service accounts</span> → <span class="highlight-text">Firebase Admin SDK</span>.
5. Trong màn hình hiện ra, chọn <span class="highlight-text">Java</span> rồi nhấn <span class="highlight-text">Generate new private key</span>.

![Push1](/Push-Notification/Push1.png)

6. Mở file JSON vừa tải về và sao chép toàn bộ nội dung có trong file.

## Trên Website VBot

1. Dùng tài khoản Admin đăng nhập vào cổng quản trị [VBot.vn](https://vbot.vn).
2. Truy cập vào <span class="highlight-text">Cài đặt nhóm</span> → <span class="highlight-text">SDK Mobile Push</span>.
3. Chọn <span style="color: #22c55e;">+ Thêm mới</span>.

![Push2](/Push-Notification/Push2.png)

4. Nhập tên của app.
5. Chọn loại là <span class="highlight-text">FCM Push Credential (Android)</span>.
6. Dán nội dung file Service Account JSON vừa sao chép vào ô <span class="highlight-text">KEY</span> và chọn <span class="highlight-text">Lưu</span>.

![Push3](/Push-Notification/Push3.avif)

::: tip Cấu hình thêm cho cuộc gọi thoại/video & Cuộc gọi nhóm (`v2.0.0`)
Ngoài bước cấu hình cho cuộc gọi tổng đài ở trên, nếu dự án sử dụng thêm tính năng gọi thoại/video 1-1 và lời mời **Cuộc gọi nhóm**, hãy tải file JSON **Firebase Service Account** vừa tạo lên mục **Push Settings** của tổ chức trên cổng quản trị với `identifier` trùng khớp với `applicationId` của ứng dụng Android (ví dụ `com.example.vbotphone`).
:::

## Trên Project App của bạn

Thêm <span class="highlight-text">google-services.json</span> vào thư mục <span class="highlight-text">app</span>.

![Push4](/Push-Notification/Push4.png)

Trong file <span class="highlight-text">build.gradle(.kts)</span> (Module `:app`), thêm dependency Firebase Messaging và plugin Google Services:

```groovy
dependencies {
    implementation platform('com.google.firebase:firebase-bom:32.4.0')
    implementation 'com.google.firebase:firebase-messaging-ktx:23.3.1'
}
```

```groovy
plugins {
    id 'com.google.gms.google-services'
}
```

Trong file <span class="highlight-text">build.gradle</span> (Project), ở mục `plugins`, thêm dòng sau:

```groovy
id 'com.google.gms.google-services'
```

## Nhận cuộc gọi đến (`updatePushToken` & `handlePushNotification`)

VBot SDK **không** tự khai báo `FirebaseMessagingService`. Ứng dụng của bạn sở hữu service và chuyển tiếp token cũng như payload thông báo đẩy vào `VBotClient`. Nhờ vậy SDK **cùng tồn tại** an toàn với `firebase_messaging` hoặc hệ thống thông báo nghiệp vụ sẵn có của bạn mà không tranh chấp `MESSAGING_EVENT`.

Trong file <span class="highlight-text">AndroidManifest.xml</span>, bên trong thẻ `<application>`, khai báo service của **chính app bạn**:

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

Từ **v2.0.0**, sử dụng `updatePushToken(token)` và `handlePushNotification(data)` để nhận thông báo đẩy cho cả cuộc gọi tổng đài lẫn cuộc gọi thoại/video & Cuộc gọi nhóm đến (phương thức tiếp nhận push cũ ở bản `1.x` đã được gỡ bỏ ở bản `2.0.0`):

::: code-group

```kotlin [Kotlin]
class FirebaseService : FirebaseMessagingService() {
    override fun onNewToken(token: String) {
        obtainClient().updatePushToken(token)
    }

    override fun onMessageReceived(remoteMessage: RemoteMessage) {
        val data = HashMap(remoteMessage.data)
        val result = obtainClient().handlePushNotification(data)
        if (!result.handled) {
            // Không phải thông báo cuộc gọi của VBot → tự hiển thị notification nghiệp vụ của app
        }
    }

    private fun obtainClient(): VBotClient {
        // VBotClient tự khôi phục cấu hình VBotConfig đã lưu từ lần setup() trước;
        // chỉ fallback STAGING nếu app chưa từng gọi setup().
        return VBotClient(applicationContext).apply {
            if (!isSetup()) {
                setup(VBotConfig(VBotEnvironment.STAGING))
            }
        }
    }
}
```

```java [Java]
public class FirebaseService extends FirebaseMessagingService {
    @Override
    public void onNewToken(@NonNull String token) {
        obtainClient().updatePushToken(token);
    }

    @Override
    public void onMessageReceived(@NonNull RemoteMessage remoteMessage) {
        Map<String, String> data = new HashMap<>(remoteMessage.getData());
        VBotPushDispatchResult result = obtainClient().handlePushNotification(data);
        if (!result.getHandled()) {
            // Không phải thông báo cuộc gọi của VBot → tự hiển thị notification nghiệp vụ của app
        }
    }

    private VBotClient obtainClient() {
        VBotClient client = new VBotClient(getApplicationContext());
        if (!client.isSetup()) {
            client.setup(new VBotConfig(VBotEnvironment.STAGING));
        }
        return client;
    }
}
```

:::

### Kết quả trả về `VBotPushDispatchResult`

`handlePushNotification(data)` tự động định tuyến cả cuộc gọi tổng đài lẫn cuộc gọi thoại/video & lời mời Cuộc gọi nhóm đến, đồng thời kiểm soát loại trừ lẫn nhau nếu đang có cuộc gọi hoạt động (`anotherCallInProgress`).

| Thuộc tính / Giá trị | Kiểu | Mô tả |
| --- | --- | --- |
| `handled` | `Boolean` | `true` nếu payload thuộc VBot và SDK đã tiếp nhận xử lý; `false` nếu là thông báo nghiệp vụ khác hoặc bị bỏ qua |
| `channel` | `VBotPushDispatchChannel` | Kênh tiếp nhận payload (`SIP`, `MEET`, `IGNORED`) |

| Giá trị `VBotPushDispatchChannel` | Ý nghĩa |
| --- | --- |
| `SIP` | Thông báo cuộc gọi thoại tổng đài đến (hoặc hủy đổ chuông) |
| `MEET` | Thông báo cuộc gọi thoại/video 1-1, lời mời **Cuộc gọi nhóm**, hoặc cập nhật cuộc gọi nhỡ/đã hủy |
| `IGNORED` | Không phải thông báo của VBot, payload không hợp lệ hoặc bị bỏ qua do đang có cuộc gọi khác hoạt động |

::: info Hành vi khi bật chế độ Custom UI (`useCustomUI = true`)
Khi khởi tạo `VBotConfig(..., useCustomUI = true)`, nếu có thông báo cuộc gọi đến từ FCM, SDK **không mở bất kỳ Activity nào của thư viện**. Thay vào đó, SDK hiển thị thông báo chuẩn dẫn về launcher Activity của ứng dụng kèm nút nghe / từ chối trực tiếp, đồng thời phát sự kiện `onIncomingCall(callerName, video)` vào `ClientListener`.
:::

::: tip Nếu app đã dùng `firebase_messaging` (Flutter) hoặc service FCM riêng
Nếu ứng dụng đã có `FirebaseMessagingService` xử lý thông báo nghiệp vụ, hãy chuyển tiếp `remoteMessage.data` sang `handlePushNotification(data)` ngay trong `onMessageReceived` sẵn có. Khi `result.handled == false`, tiếp tục hiển thị thông báo nghiệp vụ như bình thường. Android chỉ cho phép một service nhận `MESSAGING_EVENT`, vì vậy không khai báo thêm service thứ hai cho VBot.
:::

## Bước tiếp theo

- [Khởi tạo & Kết nối](/v2-beta/android-sdk/khoi-tao-sdk) — Truyền `fcmToken` vào `connect(...)`
- [Tùy biến giao diện](/v2-beta/android-sdk/custom-ui) — Cấu hình `singleTop` & `onNewIntent` khi dùng `useCustomUI = true`
