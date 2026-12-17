---
outline: deep
---

# Mã lỗi & Enum

Tài liệu tra cứu các enum trạng thái, 44 mã lý do kết thúc cuộc gọi `VBotEndCallReason`, bảng trạng thái do nhà mạng trả về và cách xử lý `VBotError` trên Android SDK (`1.x`).

## 1. Enum trạng thái

- **`CallState`** (nhận qua `ClientListener.onCallState(state)`):
  `Null`, `Calling`, `Incoming`, `Early`, `Connecting`, `Confirmed`, `Disconnected`.
- **`AccountRegistrationState`** (nhận qua `ClientListener.onAccountRegistrationState(status, reason)`):
  `None`, `Ok`, `Error`, `Progress`.
- **`VBotCallEndParty`** (nhận qua `ClientListener.onCallEnded(reason, endedBy)`):
  `caller`, `callee`, `system`, `server`, `carrier`, `unknown`.

## 2. Mã lý do kết thúc cuộc gọi (`VBotEndCallReason`)

Enum `VBotEndCallReason` được truyền qua `onCallEnded(reason, endedBy)`. Truy cập mã số qua `reason.code`, tên khóa ổn định qua `reason.key` và mô tả qua `reason.description`.

::: warning Lưu ý khi đọc nguyên nhân kết thúc
- **Cuộc gọi nội bộ VBot:** `VBotEndCallReason` do VBot trực tiếp sinh ra và phản ánh chính xác trạng thái thực tế.
- **Cuộc gọi ra nhà mạng:** Hệ thống chỉ tiếp nhận và truyền tải lại mã phản hồi do nhà mạng trả về, không nắm được hành động thực tế trên thiết bị đầu cuối.
- **Trường hợp người nhận bật Không làm phiền (DND):** Cả VBot lẫn nhà mạng đều không thể xác định chính xác trạng thái này để trả về mã riêng. Hãy lưu ý khi hiển thị thông báo phía ứng dụng.
:::

```kotlin
override fun onCallEnded(reason: VBotEndCallReason, endedBy: VBotCallEndParty) {
    when (reason) {
        VBotEndCallReason.normaly -> {
            // Cuộc gọi kết thúc bình thường
        }
        VBotEndCallReason.busy,
        VBotEndCallReason.decline,
        VBotEndCallReason.temporarilyUnavailable -> {
            // Đầu bên kia không nhận cuộc gọi
        }
        else -> {
            Log.d("VBot", "Cuộc gọi kết thúc: ${reason.key}, bởi ${endedBy.key}")
        }
    }
}
```

### Danh mục đầy đủ `VBotEndCallReason`

| Case | `code` | Ý nghĩa |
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
| `userNotInGroup` | `2043` | Người dùng không thuộc nhóm này |
| `doNotCall` | `2044` | Người nhận chặn cuộc gọi quảng cáo (Do Not Call) |
| `unknownError` | `9996` | Lỗi chưa xác định |
| `microphonePermissionDenied` | `9999` | Chưa cấp quyền microphone |

### Bảng tổng hợp trạng thái do Nhà mạng viễn thông trả về

| Case | `code` | `endedBy` | Ý nghĩa |
| :--- | :---: | :---: | :--- |
| `destinationNotFound` | `2028` | `nhà mạng` | Không tìm thấy số đích |
| `destinationGone` | `2033` | `nhà mạng` | Số đích không còn tồn tại |
| `temporarilyUnavailable` | `2014` | `nhà mạng` | Không liên lạc được |
| `transmissionError` | `2042` | `nhà mạng` | Lỗi đường truyền |
| `busy` | `1001` | `callee` | Máy bận |
| `decline` | `2013` | `callee` | Từ chối cuộc gọi |
| `recipientAbsent` | `2034` | `callee` | Người nhận vắng mặt |
| `recipientBlocksCalls` | `2027` | `callee` | Người nhận chặn cuộc gọi |
| `doNotCall` | `2044` | `callee` | Thuê bao từ chối cuộc gọi quảng cáo / thuộc danh sách DNC (Do Not Call) |
| `normaly` | `1000` | `caller`/`callee` | Cuộc gọi kết thúc bình thường |

## 3. Xử lý lỗi (`VBotError`)

Lỗi trả về qua completion của các hàm `connect`, `disconnect`, `startOutgoingCall`:

```kotlin
class VBotError(val code: Int, val message: String)
```

Với `startOutgoingCall`, `code` trùng giá trị `code` trong bảng `VBotEndCallReason` ở trên. Với các hàm gọi API máy chủ, `code` là mã lỗi API trả về:

```kotlin
client.startOutgoingCall(hotline = "1900xxxx", phone = "0901234567") { _, error ->
    if (error == null) return@startOutgoingCall

    if (error.code == VBotEndCallReason.anotherCallInProgress.code) {
        // Đang có cuộc gọi khác
    }
    Log.d("VBot", "Gọi đi thất bại: ${error.message}")
}
```

::: tip Đối chiếu với iOS SDK
`VBotEndCallReason` trên Android dùng **cùng tên case và cùng bộ mã số** với iOS SDK, nên logic xử lý mã lỗi dùng chung được cho cả hai nền tảng. Xem bảng tương ứng tại [Mã lỗi & Enum (iOS)](/ios-sdk/ma-loi).
:::

---

**Xem thêm:**
- [Cuộc gọi](/android-sdk/huong-dan-su-dung) - Gọi đi, nhận cuộc gọi và lắng nghe `ClientListener`
- [Changelog](/android-sdk/changelog) - Lịch sử các phiên bản `1.x`
