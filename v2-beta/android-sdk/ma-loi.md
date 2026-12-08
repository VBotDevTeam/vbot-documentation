---
outline: deep
---

# Mã lỗi & Enum

> **Beta · Staging:** Áp dụng cho Android SDK `2.0.0` trên môi trường `VBotEnvironment.STAGING`. Từ `2.0.0`, hệ thống dùng chung bộ mã `VBotEndCallReason` cho cả cuộc gọi tổng đài, gọi 1-1/Cuộc gọi nhóm và Phòng họp trực tuyến.

## 1. Các Enum trạng thái

### `CallState`

Nhận qua `ClientListener.onCallState(state)`:
`Null`, `Calling`, `Incoming`, `Early`, `Connecting`, `Confirmed`, `Disconnected`.

### `AccountRegistrationState`

Nhận qua `client.getStateAccount()` và `ClientListener.onAccountRegistrationState(status, reason)`:
`Progress`, `Ok`, `Error`, `None`.

### `VBotCallEndParty`

Nhận qua `ClientListener.onCallEnded(reason, endedBy)`:

| Giá trị | `code` | `key` | Ý nghĩa |
| --- | --- | --- | --- |
| `caller` | `0` | `"caller"` | Người gọi hủy / kết thúc cuộc gọi |
| `callee` | `1` | `"callee"` | Người nhận từ chối / kết thúc cuộc gọi |
| `unknown` | `2` | `"unknown"` | Không đủ thông tin xác định bên kết thúc |
| `system` | `3` | `"system"` | Hệ thống cục bộ trên thiết bị kết thúc |
| `server` | `4` | `"server"` | Máy chủ VBot kết thúc / trả lỗi |
| `carrier` | `5` | `"carrier"` | Nhà mạng viễn thông kết thúc / trả lỗi |

### `VBotPushDispatchResult`

Trả về từ `client.handlePushNotification(data)`:

| Thuộc tính | Kiểu | Mô tả |
| --- | --- | --- |
| `handled` | `Boolean` | `true` nếu SDK đã tiếp nhận xử lý payload; `false` nếu là thông báo nghiệp vụ khác hoặc bị bỏ qua |
| `channel` | `VBotPushDispatchChannel` | Kênh tiếp nhận: `SIP` (tổng đài), `MEET` (gọi 1-1 & Cuộc gọi nhóm), hoặc `IGNORED` |

## 2. Xử lý lỗi (`VBotError` & `VBotException`)

- Các hàm dùng callback trả lỗi qua `VBotError(val code: Int, val message: String)`.
- Các hàm `suspend *Await` ném `VBotException(val error: VBotError)` khi thất bại.

::: code-group

```kotlin [Kotlin]
client.startCall(phone = "0901234567", hotline = "1900xxxx") { _, error ->
    if (error == null) return@startCall

    if (error.code == VBotEndCallReason.anotherCallInProgress.code) {
        // Đang có cuộc gọi hoặc phòng họp khác đang diễn ra
    }
    Log.d("VBot", "Lỗi (${error.code}): ${error.message}")
}
```

```java [Java]
client.startCall("0901234567", "1900xxxx", "", (res, error) -> {
    if (error == null) return;

    if (error.getCode() == VBotEndCallReason.anotherCallInProgress.getCode()) {
        // Đang có cuộc gọi hoặc phòng họp khác đang diễn ra
    }
    Log.d("VBot", "Lỗi (" + error.getCode() + "): " + error.getMessage());
});
```

:::

## 3. Bảng mã kết thúc & lỗi (`VBotEndCallReason`)

Từ `v2.0.0`, `VBotEndCallReason` đồng bộ 1:1 tên case và mã số giữa Android và iOS SDK. Truy cập mã số qua `reason.code`, khóa ổn định qua `reason.key` và mô tả qua `reason.description`.

::: warning Lưu ý khi xử lý nguyên nhân kết thúc cuộc gọi
- **Cuộc gọi nội bộ VBot (1-1 / Cuộc gọi nhóm):** `VBotEndCallReason` do hệ thống VBot trực tiếp sinh ra và phản ánh chính xác trạng thái thực tế.
- **Cuộc gọi ra số điện thoại thông thường:** Hệ thống tiếp nhận và chuyển tiếp lại mã phản hồi từ nhà mạng viễn thông. Với một số trạng thái phía thiết bị nhận (như bật Không làm phiền trên điện thoại), mã trả về phụ thuộc vào nhà mạng.
:::

```kotlin
override fun onCallEnded(reason: VBotEndCallReason, endedBy: VBotCallEndParty) {
    when (reason) {
        VBotEndCallReason.normal -> {
            // Cuộc gọi kết thúc bình thường
        }
        VBotEndCallReason.busy,
        VBotEndCallReason.decline,
        VBotEndCallReason.temporarilyUnavailable -> {
            // Đầu bên kia không nghe máy / bận / từ chối
        }
        else -> {
            Log.d("VBot", "Kết thúc (${reason.code}): ${reason.key}, bởi ${endedBy.key}")
        }
    }
}
```

| Nhóm | Case | `code` | Ý nghĩa |
| --- | --- | --- | --- |
| **Máy chủ / Tổng đài / Nhà mạng** | `wrongParameter` | `-1` | Sai tham số |
| | `incorrectInformation` | `400` | Dữ liệu / thông tin không hợp lệ |
| | `unauthenticated` | `401` | Chưa xác thực / phiên hết hạn |
| | `insufficientBalance` | `402` | Số dư tài khoản không đủ |
| | `forbidden` | `403` | Người nhận chặn cuộc gọi hoặc không có quyền thực hiện |
| | `destinationNotFound` | `404` | Không tìm thấy số đích hoặc phòng họp |
| | `callIntervalNotAllowed` | `405` | Ngoài khung giờ gọi cho phép |
| | `memberNotActivated` | `406` | Thành viên chưa kích hoạt |
| | `memberNotInProject` | `407` | Thành viên không thuộc dự án |
| | `timeOut` | `408` | Hết thời gian chờ kết nối |
| | `doNotDisturb` | `409` | Người nhận đang bật không làm phiền / xung đột trạng thái |
| | `destinationGone` | `410` | Số đích không còn tồn tại |
| | `recipientAbsent` | `411` | Người nhận vắng mặt |
| | `packageExpired` | `412` | Gói cước đã hết hạn |
| | `hotlineTelcoNotSupported` | `413` | Hotline không hỗ trợ nhà mạng |
| | `telcoNotFound` | `414` | Không tìm thấy nhà mạng cho số điện thoại |
| | `invalidParameter` | `415` | Tham số không hợp lệ |
| | `projectExpired` | `416` | Dự án đã hết hạn |
| | `userNotInGroup` | `417` | Thành viên không thuộc nhóm |
| | `doNotCall` | `419` | Người nhận từ chối cuộc gọi quảng cáo (DNC) |
| | `tooManyRequests` | `429` | Vượt quá giới hạn tần suất yêu cầu |
| | `temporarilyUnavailable` | `480` | Tạm thời không liên lạc được |
| | `busy` | `486` | Máy bận |
| | `callerCanceled` | `487` | Người gọi đã hủy / thao tác bị hủy |
| | `connectionError` | `500` | Lỗi hệ thống / kết nối máy chủ |
| | `transmissionError` | `502` | Lỗi đường truyền |
| | `serviceUnavailable` | `503` | Dịch vụ tạm thời không khả dụng |
| | `decline` | `603` | Từ chối cuộc gọi |
| **Kết thúc / Trạng thái Client** | `normal` | `1000` | Kết thúc bình thường / rời cuộc gọi hoặc phòng họp chủ động |
| | `noPushToken` | `1018` | Chưa đăng ký push token |
| | `notReadyForStartCall` | `2002` | Hệ thống chưa sẵn sàng |
| | `invalidPhoneNumber` | `2004` | Số điện thoại không hợp lệ |
| | `noDataFromServer` | `2005` | Không có dữ liệu phản hồi từ máy chủ |
| | `endCallBeforeServerStartCall` | `2006` | Cuộc gọi kết thúc trước khi thiết lập |
| | `noCallCreated` | `2007` | Không thể khởi tạo cuộc gọi |
| | `dataInvalid` | `2008` | Dữ liệu không hợp lệ |
| | `noVBotUser` | `2009` | Không tìm thấy thông tin tài khoản |
| | `authenticationFailed` | `2010` | Xác thực thất bại |
| | `anotherCallInProgress` | `2011` | Đang có cuộc gọi khác đang diễn ra |
| | `reportIncomingCallFailed` | `2016` | Không thể tiếp nhận cuộc gọi đến |
| | `alertDataNotFound` | `2017` | Dữ liệu thông báo cuộc gọi đến không hợp lệ |
| | `setupEndpointFailed` | `2019` | Khởi tạo dịch vụ thất bại |
| | `callActionFailed` | `2020` | Thực thi hành động cuộc gọi thất bại |
| | `noAccount` | `2022` | Tài khoản chưa được cấu hình |
| | `incomingCallTimeout` | `2023` | Cuộc gọi đến hết thời gian chờ / cuộc gọi nhỡ |
| **Bổ sung v2.0** | `featureUnavailable` | `2045` | Tính năng không có trong gói đã cài hoặc chưa kích hoạt |
| | `waitingRoomRequired` | `2046` | Phòng họp yêu cầu chờ duyệt |
| | `waitingRoomRejected` | `2047` | Yêu cầu vào phòng bị từ chối |
| | `waitingRoomTimeout` | `2048` | Hết thời gian chờ duyệt vào phòng |
| | `roomEnded` | `2049` | Phòng họp đã kết thúc / bị chủ phòng đóng cho tất cả |
| | `removedFromRoom` | `2050` | Bị mời ra khỏi phòng họp |
| | `acceptedElsewhere` | `2051` | Cuộc gọi đã được trả lời ở thiết bị khác |
| | `networkError` | `2052` | Lỗi mạng cục bộ trên thiết bị |
| | `unknownError` | `9996` | Lỗi chưa xác định |
| | `microphonePermissionDenied` | `9999` | Chưa cấp quyền microphone |

## Xem thêm

- [Cuộc gọi](/v2-beta/android-sdk/cuoc-goi) — Thực hiện cuộc gọi và lắng nghe `ClientListener.onCallEnded`
- [Tùy biến giao diện](/v2-beta/android-sdk/custom-ui) — Xây dựng màn hình gọi riêng theo `CallSession` và `MeetingRoom`
