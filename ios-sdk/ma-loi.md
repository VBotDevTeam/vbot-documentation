---
outline: deep
---

# Mã lỗi & Enum

Tài liệu tra cứu các kiểu trạng thái, 42 mã lý do kết thúc cuộc gọi `VBotEndCallReason`, bảng trạng thái do nhà mạng trả về và xử lý `NSError` trên iOS SDK (`1.x`).

## 1. Enum trạng thái

- **`VBotCallState`**: nhận qua `VBotPhoneDelegate.callStateChanged(state:)`.
- **`VBotCallEndParty`**: nhận qua `VBotPhoneDelegate.callEnded(reason:endedBy:)` với các giá trị `caller`, `callee`, `system`, `server`, `carrier`, `unknown`.

## 2. Mã lý do kết thúc cuộc gọi (`VBotEndCallReason`)

Enum `VBotEndCallReason` có kiểu `Int` (`@objc`), được nhận qua `callEnded(reason:endedBy:)`. Truy cập mã số qua `reason.rawValue`, tên khóa ổn định qua `reason.key` và mô tả qua `reason.description`. Delegate cũ `callEnded(reason:)` vẫn tương thích ngược.

::: warning Lưu ý khi đọc nguyên nhân kết thúc
- **Cuộc gọi nội bộ VBot:** `VBotEndCallReason` do VBot trực tiếp sinh ra và phản ánh chính xác trạng thái thực tế.
- **Cuộc gọi ra nhà mạng:** Hệ thống chỉ tiếp nhận và truyền tải lại mã phản hồi do nhà mạng trả về, không nắm được hành động thực tế của người dùng.
- **Trường hợp người nhận bật Không làm phiền (DND):** Cả VBot lẫn nhà mạng đều không thể xác định trạng thái này để trả về mã phản hồi riêng. Các dev cần lưu ý khi thiết kế logic xử lý ngoại lệ hoặc hiển thị thông báo phía client.
:::

::: code-group

```swift [Swift]
func callEnded(reason: VBotEndCallReason, endedBy: VBotCallEndParty) {
    switch reason {
    case .normaly:
        // Cuộc gọi kết thúc bình thường
        break
    case .busy, .decline, .temporarilyUnavailable:
        // Đầu bên kia không nhận cuộc gọi
        break
    default:
        print("Cuộc gọi kết thúc: \(reason.key), bởi \(endedBy.key)")
    }
}
```

```objc [Objective-C]
- (void)callEndedWithReason:(enum VBotEndCallReason)reason
                     endedBy:(enum VBotCallEndParty)endedBy {
    NSLog(@"Cuộc gọi kết thúc (%ld): %@, bởi %@", (long)reason, reason.key, endedBy.key);
}
```

:::

### Danh mục đầy đủ `VBotEndCallReason`

| Case | `rawValue` | Ý nghĩa |
| --- | --- | --- |
| `normaly` | `1000` | Cuộc gọi kết thúc bình thường |
| `busy` | `1001` | Máy bận |
| `timeOut` | `1004` | Hết thời gian chờ kết nối |
| `noPushToken` | `1018` | Chưa đăng ký push notification |
| `notReadyForStartCall` | `2002` | Chưa sẵn sàng để gọi đi / khởi tạo không thành công |
| `invalidPhoneNumber` | `2004` | Số điện thoại không hợp lệ |
| `noDataFromServer` | `2005` | Không có dữ liệu từ máy chủ |
| `endCallBeforeServerStartCall` | `2006` | Cuộc gọi kết thúc khi chưa kết nối |
| `noCallCreated` | `2007` | Lỗi khi khởi tạo cuộc gọi |
| `dataInvalid` | `2008` | Dữ liệu không hợp lệ |
| `noVBotUser` | `2009` | Không tìm thấy thông tin tài khoản |
| `authenticatedFailed` | `2010` | Xác thực thất bại |
| `anotherCallInProgress` | `2011` | Đang có cuộc gọi khác |
| `decline` | `2013` | Từ chối cuộc gọi |
| `temporarilyUnavailable` | `2014` | Không liên lạc được |
| `reportNewIncomingCallFailed` | `2016` | Không thể tiếp nhận cuộc gọi đến |
| `alertDataNotFound` | `2017` | Dữ liệu thông báo không hợp lệ |
| `setupEndpointFailed` | `2019` | Khởi tạo dịch vụ gọi thất bại |
| `requestCallKitActionFailed` | `2020` | Thực thi hành động cuộc gọi thất bại |
| `noAccount` | `2022` | Tài khoản chưa được cấu hình |
| `incomingCallTimeout` | `2023` | Cuộc gọi đến hết thời gian chờ |
| `incorrectInformation` | `2024` | Thông tin không chính xác |
| `unauthenticated` | `2025` | Chưa xác thực |
| `insufficientBalance` | `2026` | Số dư không đủ |
| `recipientBlocksCalls` | `2027` | Người nhận chặn cuộc gọi |
| `destinationNotFound` | `2028` | Không tìm thấy số đích |
| `callIntervalNotAllowed` | `2029` | Không được phép gọi trong khung giờ này |
| `memberNotActivated` | `2030` | Thành viên chưa kích hoạt |
| `memberNotInProject` | `2031` | Thành viên không thuộc dự án |
| `doNotDisturb` | `2032` | Không làm phiền |
| `destinationGone` | `2033` | Số đích không còn tồn tại |
| `recipientAbsent` | `2034` | Người nhận vắng mặt |
| `packageExpired` | `2035` | Gói cước đã hết hạn |
| `hotlineTelcoNotSupported` | `2036` | Hotline không hỗ trợ nhà mạng |
| `telcoNotFound` | `2037` | Không tìm thấy nhà mạng |
| `invalidParameter` | `2038` | Tham số không hợp lệ |
| `projectExpired` | `2039` | Dự án đã hết hạn |
| `callerCanceled` | `2040` | Người gọi đã hủy |
| `connectionError` | `2041` | Lỗi kết nối |
| `transmissionError` | `2042` | Lỗi đường truyền |
| `unknownError` | `9996` | Lỗi chưa xác định |
| `microphonePermissionDenied` | `9999` | Chưa cấp quyền microphone |

### Bảng tổng hợp trạng thái do Nhà mạng viễn thông trả về

| Case | `rawValue` | `endedBy` | Ý nghĩa |
| :--- | :---: | :---: | :--- |
| `destinationNotFound` | `2028` | `nhà mạng` | Không tìm thấy số đích |
| `destinationGone` | `2033` | `nhà mạng` | Số đích không còn tồn tại |
| `temporarilyUnavailable` | `2014` | `nhà mạng` | Không liên lạc được |
| `transmissionError` | `2042` | `nhà mạng` | Lỗi đường truyền |
| `busy` | `1001` | `callee` | Máy bận |
| `decline` | `2013` | `callee` | Từ chối cuộc gọi |
| `recipientAbsent` | `2034` | `callee` | Người nhận vắng mặt |
| `recipientBlocksCalls` | `2027` | `callee` | Người nhận chặn cuộc gọi |
| `normaly` | `1000` | `caller`/`callee` | Cuộc gọi kết thúc bình thường |

## 3. Xử lý lỗi `NSError` khi gọi hàm SDK

Bảng mã trên cũng được dùng cho lỗi trả về qua completion của các hàm SDK: lỗi là `NSError` với `code` trùng `rawValue` tương ứng.

```swift
VBotPhone.sharedInstance.startOutgoingCall(
    displayName: "Nguyễn Văn A",
    number: "0901234567",
    hotline: "1900xxxx"
) { success, error in
    guard let error = error else { return }

    if error.code == VBotEndCallReason.anotherCallInProgress.rawValue {
        // Đang có cuộc gọi khác
    }
    print("Gọi đi thất bại: \(error.localizedDescription)")
}
```

::: tip Đối chiếu với Android SDK
Android SDK dùng enum `VBotEndCallReason` với **tên case và mã số đồng bộ** với bảng trên, nên logic xử lý mã lỗi dùng chung được cho cả hai nền tảng. Xem bảng tương ứng tại [Mã lỗi & Enum (Android)](/android-sdk/ma-loi).
:::

---

**Xem thêm:**
- [Cuộc gọi](/ios-sdk/huong-dan-su-dung) — Gọi đi và lắng nghe `VBotPhoneDelegate`
- [Changelog](/ios-sdk/changelog) — Lịch sử các phiên bản `1.x`
