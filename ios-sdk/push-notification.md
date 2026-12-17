---
outline: deep
---

# Thông báo đẩy (Push Notification)

Hướng dẫn thiết lập VoIP Push Notification để đánh thức ứng dụng và nhận cuộc gọi đến trên VBot iOS SDK (`1.x`).

## Tổng quan các bước

1. Bật VoIP và Push Notifications trong Xcode (chi tiết phần code tiếp nhận PushKit xem tại [Khởi tạo & Kết nối](/ios-sdk/khoi-tao-sdk)).
2. Tạo chứng chỉ VoIP từ Apple Developer và xuất `cert.pem` / `key.pem`.
3. Tải chứng chỉ lên trang quản trị VBot.vn.

## 1. Bật VoIP trong dự án Xcode

1. Chọn <span class="highlight-text">Xcode Project</span> → <span class="highlight-text">Signing & Capabilities</span>.
2. Thêm <span class="highlight-text">Background Modes</span> và <span class="highlight-text">Push Notifications</span>.
3. Ở **Background Modes**, tích chọn **Audio, AirPlay, and Picture in Picture** | **Voice over IP** | **Background Fetch** | **Remote Notifications**.

![ios1](/iOSSDK/ios1.png)

4. Mở tệp `Info.plist` và thêm khóa quyền micro:

```xml
<key>NSMicrophoneUsageDescription</key>
<string>Microphone access is necessary to be able to make calls.</string>
```

## 2. Tạo chứng chỉ VoIP

### Bước A: Tạo tệp CSR

1. Mở ứng dụng <span class="highlight-text">Keychain Access</span> trên macOS.
2. Từ menu chọn <span class="highlight-text">Keychain Access</span> → <span class="highlight-text">Certificate Assistant</span> → <span class="highlight-text">Request a Certificate From a Certificate Authority</span>.

![ios2](/iOSSDK/ios2.png)

3. Nhập tên tệp (ví dụ `demo_sdk.certSigningRequest`) → chọn <span class="highlight-text">Saved to disk</span> → <span class="highlight-text">Save</span>.

### Bước B: Tạo và xuất tệp Certificate (`.pem`)

1. Truy cập <span class="highlight-text">Certificates, Identifiers & Profiles - Apple Developer</span> → <span class="highlight-text">Create a New Certificate</span> → chọn <span class="highlight-text">VoIP Services Certificate</span> → <span class="highlight-text">Continue</span>.

![ios3](/iOSSDK/ios3.png)

2. Chọn <span class="highlight-text">App ID</span> của dự án Xcode → <span class="highlight-text">Continue</span>.

![ios4](/iOSSDK/ios4.png)

3. Tải lên tệp **CSR** vừa tạo từ Keychain → chọn <span class="highlight-text">Continue</span>.

![ios5](/iOSSDK/ios5.png)

4. Chọn <span class="highlight-text">Download</span>.

![ios6](/iOSSDK/ios6.png)

5. Mở tệp `.cer` vừa tải để thêm vào Keychain, sau đó xuất chứng chỉ dưới định dạng <span class="highlight-text">.p12</span> từ **Keychain Access**.

![ios7](/iOSSDK/ios7.png)

6. Mở **Terminal** tại thư mục chứa tệp `.p12` (ví dụ `cred.p12`) và chạy hai lệnh sau để tách thành `cert.pem` và `key.pem`:

```bash
# Xuất tệp certificate key (cert.pem)
openssl pkcs12 -in cred.p12 -nokeys -out cert.pem -nodes

# Xuất tệp private key (key.pem)
openssl pkcs12 -in cred.p12 -nocerts -out key.pem -nodes
```

7. Mở `cert.pem` và `key.pem` bằng trình soạn thảo văn bản, xoá mọi dòng metadata nằm ngoài khối `-----BEGIN CERTIFICATE----- ... -----END CERTIFICATE-----` và `-----BEGIN RSA PRIVATE KEY----- ... -----END RSA PRIVATE KEY-----`:

**cert.pem**

```text
-----BEGIN CERTIFICATE-----
ZXJ0aWZpY2F0aW9uIEF1dGhvcmrlgLb1tsHGn6pzNzANBgkqhkiG9w0BAQsFADB1
...
vo+A0PVuYKzbkqF6QK6mMqeIptAn8HM28R8ImNyBID=
-----END CERTIFICATE-----
```

**key.pem**

```text
-----BEGIN RSA PRIVATE KEY-----
ZXJ0aWZpY2F0aW9uIEF1dGhvcmrlgLb1tsHGn6pzNzANBgkqhkiG9w0BAQsFADB1
...
vo+A0PVuYKzbkqF6QK6mMqeIptAn8HM28R8ImNyBID=
-----END RSA PRIVATE KEY-----
```

## 3. Khai báo chứng chỉ trên VBot.vn

1. Đăng nhập trang quản trị VBot.vn.
2. Chọn <span class="highlight-text">Cài đặt nhóm</span> → <span class="highlight-text">SDK Mobile Push</span> → <span class="highlight-text">Thêm mới</span>.
3. Chọn loại `APN Push Credential (iOS)`, nhập Bundle ID và dán nội dung từ `cert.pem` và `key.pem` như hình minh họa rồi chọn <span class="highlight-text">Lưu</span>.

![ios8](/iOSSDK/ios8.png)

---

**Xem thêm:**
- [Khởi tạo & Kết nối](/ios-sdk/khoi-tao-sdk) - Cấu hình `PKPushRegistry` và truyền `pushkitToken` khi `connect`
- [Cuộc gọi](/ios-sdk/huong-dan-su-dung) - Gọi đi và lắng nghe sự kiện `VBotPhoneDelegate`
