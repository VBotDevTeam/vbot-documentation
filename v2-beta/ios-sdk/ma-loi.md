---
outline: deep
---

# Mã lỗi & Enum

> **Beta · Staging:** Áp dụng cho iOS SDK `2.0.0` trên môi trường `VBotEnvironment.staging`. Từ `2.0.0`, mọi `NSError` công khai đều dùng chung domain `VBotEndCallReason.domain` (`"VBot"`) và mã số đồng bộ cho cả tổng đài, gọi 1-1/Cuộc gọi nhóm và Phòng họp.

## 1. Các Enum trạng thái

### `VBotCallState`

Nhận qua `VBotPhoneDelegate.callStateChanged(state:)`:
`.null`, `.calling`, `.incoming`, `.early`, `.connecting`, `.confirmed`, `.disconnected`.

### `VBotCallEndParty`

Nhận qua `VBotPhoneDelegate.callEnded(reason:endedBy:)`:

| Case | `rawValue` | `key` | Ý nghĩa |
| --- | --- | --- | --- |
| `.caller` | `0` | `"caller"` | Người gọi hủy / kết thúc cuộc gọi |
| `.callee` | `1` | `"callee"` | Người nhận từ chối / kết thúc cuộc gọi |
| `.unknown` | `2` | `"unknown"` | Không đủ thông tin xác định bên kết thúc |
| `.system` | `3` | `"system"` | Hệ thống cục bộ trên thiết bị kết thúc |
| `.server` | `4` | `"server"` | Máy chủ VBot kết thúc / trả lỗi |
| `.carrier` | `5` | `"carrier"` | Nhà mạng viễn thông kết thúc / trả lỗi |

## 2. Xử lý lỗi (`VBotEndCallReason.domain`)

- Trong Swift, truy cập `reason.rawValue`, `reason.key`, `reason.description` hoặc chuyển đổi từ mã số nguyên bằng `VBotEndCallReason.from(code:)` / `VBotEndCallReason(rawValue:)`.
- Nếu cuộc gọi 1-1 hoặc cuộc gọi nhóm kết thúc do không trả lời: cuộc gọi đến nhỡ trả `incomingCallTimeout` (`2023`, `endedBy: .system`); cuộc gọi đi không có phản hồi trả `temporarilyUnavailable` (`480`) hoặc `timeOut` (`408`).

::: code-group

```swift [Swift]
func callEnded(reason: VBotEndCallReason, endedBy: VBotCallEndParty) {
    switch reason {
    case .normal:
        // Cuộc gọi kết thúc bình thường
        break
    case .busy, .decline, .temporarilyUnavailable:
        // Đầu bên kia máy bận, từ chối hoặc tạm thời không liên lạc được
        break
    default:
        print("Cuộc gọi kết thúc (\(reason.rawValue)): \(reason.key), bởi \(endedBy.key)")
    }
}

// Kiểm tra mã lỗi trả về từ hàm SDK:
VBotPhone.sharedInstance.startCall(number: "0901234567", hotline: "1900xxxx") { error in
    guard let error else { return }

    if error.domain == VBotEndCallReason.domain,
       error.code == VBotEndCallReason.anotherCallInProgress.rawValue {
        // Đang có cuộc gọi hoặc phòng họp khác đang diễn ra
    }
    print("Gọi đi thất bại (\(error.code)): \(error.localizedDescription)")
}
```

```objc [Objective-C]
- (void)callEndedWithReason:(VBotEndCallReason)reason endedBy:(VBotCallEndParty)endedBy {
    switch (reason) {
        case VBotEndCallReasonNormal:
            break;
        case VBotEndCallReasonBusy:
        case VBotEndCallReasonDecline:
        case VBotEndCallReasonTemporarilyUnavailable:
            break;
        default:
            NSLog(@"Kết thúc cuộc gọi: code=%ld, endedBy=%ld", (long)reason, (long)endedBy);
            break;
    }
}

// Kiểm tra mã lỗi trong callback completion:
if (error && [error.domain isEqualToString:@"VBot"] && error.code == VBotEndCallReasonAnotherCallInProgress) {
    // Đang có cuộc gọi hoặc phòng họp khác đang diễn ra
}
```

:::

## 3. Bảng mã kết thúc & lỗi (`VBotEndCallReason`)

Từ `v2.0.0`, `VBotEndCallReason` dùng chung mã số của hệ thống và đồng bộ 1:1 tên case, mã số với Android SDK.

::: warning Lưu ý khi xử lý nguyên nhân kết thúc cuộc gọi
- **Cuộc gọi nội bộ VBot (1-1 / Cuộc gọi nhóm):** `VBotEndCallReason` do hệ thống VBot trực tiếp sinh ra và phản ánh chính xác trạng thái thực tế.
- **Cuộc gọi ra số điện thoại thông thường:** Hệ thống tiếp nhận và chuyển tiếp lại mã phản hồi từ nhà mạng viễn thông. Với một số trạng thái phía thiết bị nhận (như bật Không làm phiền trên điện thoại), mã trả về phụ thuộc vào nhà mạng.
:::

| Nhóm | Case (`VBotEndCallReason`) | `rawValue` | `key` | `endedBy` mặc định | Ý nghĩa |
| --- | --- | --- | --- | --- | --- |
| **Máy chủ / Tổng đài / Nhà mạng** | `wrongParameter` | `-1` | `wrong_parameter` | - | Sai tham số |
| | `incorrectInformation` | `400` | `incorrect_information` | `.server` | Dữ liệu / thông tin không hợp lệ |
| | `unauthenticated` | `401` | `unauthenticated` | `.server` | Chưa xác thực hoặc phiên hết hạn |
| | `insufficientBalance` | `402` | `insufficient_balance` | `.server` | Số dư tài khoản không đủ |
| | `forbidden` | `403` | `forbidden` | `.callee` | Người nhận chặn cuộc gọi hoặc không có quyền thực hiện |
| | `destinationNotFound` | `404` | `destination_not_found` | `.carrier` | Không tìm thấy số đích / phòng họp / tài nguyên |
| | `callIntervalNotAllowed` | `405` | `call_interval_not_allowed` | `.server` | Ngoài khung giờ gọi cho phép |
| | `memberNotActivated` | `406` | `member_not_activated` | `.server` | Thành viên chưa được kích hoạt |
| | `memberNotInProject` | `407` | `member_not_in_project` | `.server` | Thành viên không thuộc dự án |
| | `timeOut` | `408` | `time_out` | `.server` | Hết thời gian chờ kết nối |
| | `doNotDisturb` | `409` | `do_not_disturb` | `.callee` | Người nhận đang bật không làm phiền / xung đột trạng thái |
| | `destinationGone` | `410` | `destination_gone` | `.carrier` | Số đích không còn tồn tại |
| | `recipientAbsent` | `411` | `recipient_absent` | `.callee` | Người nhận vắng mặt |
| | `packageExpired` | `412` | `package_expired` | `.server` | Gói cước đã hết hạn |
| | `hotlineTelcoNotSupported` | `413` | `hotline_telco_not_supported` | `.server` | Hotline không hỗ trợ nhà mạng |
| | `telcoNotFound` | `414` | `telco_not_found` | `.carrier` | Không tìm thấy nhà mạng cho số điện thoại |
| | `invalidParameter` | `415` | `invalid_parameter` | `.system` | Tham số không hợp lệ |
| | `projectExpired` | `416` | `project_expired` | `.server` | Dự án đã hết hạn |
| | `userNotInGroup` | `417` | `user_not_in_group` | `.server` | Thành viên không thuộc nhóm |
| | `doNotCall` | `419` | `do_not_call` | `.callee` | Người nhận từ chối cuộc gọi quảng cáo (DNC) |
| | `tooManyRequests` | `429` | `too_many_requests` | `.server` | Vượt quá giới hạn tần suất yêu cầu |
| | `temporarilyUnavailable` | `480` | `temporarily_unavailable` | `.carrier` | Tạm thời không liên lạc được |
| | `busy` | `486` | `busy` | `.callee` | Máy bận |
| | `callerCanceled` | `487` | `caller_canceled` | `.caller` | Người gọi đã hủy cuộc gọi / thao tác bị hủy |
| | `connectionError` | `500` | `connection_error` | `.server` | Lỗi hệ thống / kết nối máy chủ |
| | `transmissionError` | `502` | `transmission_error` | `.carrier` | Lỗi đường truyền |
| | `serviceUnavailable` | `503` | `service_unavailable` | `.server` | Dịch vụ tạm thời không khả dụng |
| | `decline` | `603` | `decline` | `.callee` | Từ chối cuộc gọi |
| **Kết thúc / Trạng thái Client** | `normal` | `1000` | `normal` | - | Kết thúc bình thường / rời cuộc gọi hoặc phòng họp chủ động |
| | `noPushToken` | `1018` | `no_push_token` | - | Chưa đăng ký mã thông báo đẩy cuộc gọi |
| | `notReadyForStartCall` | `2002` | `not_ready_for_start_call` | - | Hệ thống chưa sẵn sàng thực hiện cuộc gọi |
| | `invalidPhoneNumber` | `2004` | `invalid_phone_number` | - | Số điện thoại không hợp lệ |
| | `noDataFromServer` | `2005` | `no_data_from_server` | - | Không nhận được dữ liệu phản hồi từ máy chủ |
| | `endCallBeforeServerStartCall` | `2006` | `end_call_before_server_start_call` | - | Cuộc gọi kết thúc trước khi hoàn tất thiết lập |
| | `noCallCreated` | `2007` | `no_call_created` | - | Không thể khởi tạo cuộc gọi |
| | `dataInvalid` | `2008` | `data_invalid` | - | Dữ liệu không hợp lệ |
| | `noVBotUser` | `2009` | `no_vbot_user` | - | Không tìm thấy thông tin tài khoản |
| | `authenticationFailed` | `2010` | `authentication_failed` | - | Xác thực thất bại |
| | `anotherCallInProgress` | `2011` | `another_call_in_progress` | - | Đang có cuộc gọi hoặc phòng họp khác đang diễn ra |
| | `reportIncomingCallFailed` | `2016` | `report_incoming_call_failed` | - | Không thể tiếp nhận cuộc gọi đến |
| | `alertDataNotFound` | `2017` | `alert_data_not_found` | - | Dữ liệu thông báo cuộc gọi đến không hợp lệ |
| | `setupEndpointFailed` | `2019` | `setup_endpoint_failed` | - | Khởi tạo dịch vụ cuộc gọi thất bại |
| | `callActionFailed` | `2020` | `call_action_failed` | - | Thực thi hành động cuộc gọi thất bại |
| | `noAccount` | `2022` | `no_account` | - | Tài khoản chưa được cấu hình |
| | `incomingCallTimeout` | `2023` | `incoming_call_timeout` | - | Cuộc gọi đến hết thời gian chờ / cuộc gọi nhỡ |
| **Bổ sung v2.0** | `featureUnavailable` | `2045` | `feature_unavailable` | - | Tính năng không có trong gói đã cài hoặc chưa hỗ trợ trên phiên bản iOS hiện tại |
| | `waitingRoomRequired` | `2046` | `waiting_room_required` | - | Phòng họp yêu cầu chờ chủ phòng duyệt |
| | `waitingRoomRejected` | `2047` | `waiting_room_rejected` | - | Yêu cầu tham gia phòng họp bị từ chối |
| | `waitingRoomTimeout` | `2048` | `waiting_room_timeout` | - | Hết thời gian chờ duyệt vào phòng họp |
| | `roomEnded` | `2049` | `room_ended` | - | Phòng họp đã kết thúc / bị chủ phòng đóng cho tất cả |
| | `removedFromRoom` | `2050` | `removed_from_room` | - | Đã bị mời ra khỏi phòng họp |
| | `acceptedElsewhere` | `2051` | `accepted_elsewhere` | - | Cuộc gọi đã được trả lời ở thiết bị khác |
| | `networkError` | `2052` | `network_error` | - | Mất kết nối mạng cục bộ trên thiết bị |
| | `unknownError` | `9996` | `unknown_error` | - | Lỗi chưa xác định |
| | `microphonePermissionDenied` | `9999` | `microphone_permission_denied` | - | Chưa cấp quyền truy cập micro |

## Xem thêm

- [Cuộc gọi](/v2-beta/ios-sdk/cuoc-goi) - Thực hiện cuộc gọi và lắng nghe `VBotPhoneDelegate.callEnded(reason:endedBy:)`
- [Tùy biến giao diện](/v2-beta/ios-sdk/custom-ui) - Tự dựng màn hình gọi riêng theo `CallSession` và `MeetingRoom`
