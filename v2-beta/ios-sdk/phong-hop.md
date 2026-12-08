---
outline: deep
---

# Phòng họp trực tuyến

> **Beta · Staging:** Áp dụng cho iOS SDK `2.0.0` trên môi trường `VBotEnvironment.staging`. Yêu cầu gói `VBotPhoneMeetSDK` (SwiftPM) hoặc `pod 'VBotPhoneSDK/Meet'` (CocoaPods), `enableMeet = true` và `iOS 15.0+`.

Các thao tác **Phòng họp** được gọi trực tiếp trên `VBotPhone.sharedInstance` qua `VBotMeetingOptions` và `VBotGuestOptions`. Nếu ứng dụng chỉ cài gói nhẹ (`VBotPhoneSDK` / `'VBotPhoneSDK/SIP'`), cấu hình `enableMeet: false`, hoặc chạy trên iOS 14, các hàm phòng họp trả về `VBotEndCallReason.featureUnavailable` (`2045`).

Nếu đang có cuộc gọi hoặc phòng họp hoạt động, SDK trả ngay lỗi `VBotEndCallReason.anotherCallInProgress` (`2011`).

## 1. Tạo, tham gia & kết thúc phòng họp

::: code-group

```swift [Swift]
// 1. Tạo phòng họp mới và tham gia
let meetingOptions = VBotMeetingOptions(
    title: "Họp giao ban",
    waitingRoomEnabled: false,
    displayName: "Nguyễn Văn A",
    micEnabled: true,
    cameraEnabled: true,
    showPreJoin: true,
    presentUI: nil
)

VBotPhone.sharedInstance.createMeeting(options: meetingOptions, from: self) { roomCode, error in
    if let error {
        print("Không thể tạo phòng họp (\(error.code)): \(error.localizedDescription)")
        return
    }
    if let roomCode {
        print("Mã phòng họp: \(roomCode)")
    }
}

// 2. Tham gia phòng họp đã có bằng mã
let joinOptions = VBotMeetingOptions(showPreJoin: true)
VBotPhone.sharedInstance.joinMeeting(code: "abc-def-ghi", options: joinOptions, from: self) { error in
    if let error {
        print("Không thể vào phòng họp (\(error.code)): \(error.localizedDescription)")
    }
}

// 3. Tham gia phòng họp với tư cách khách (hoạt động cả trước connect() hoặc sau disconnect())
let guestOptions = VBotGuestOptions(
    micEnabled: true,
    cameraEnabled: true,
    showPreJoin: true,
    presentUI: nil
)
VBotPhone.sharedInstance.joinAsGuest(
    code: "abc-def-ghi",
    displayName: "Khách mời",
    options: guestOptions,
    from: self
) { error in
    if let error {
        print("Không thể tham gia phòng họp (\(error.code)): \(error.localizedDescription)")
    }
}

// 4. Rời phòng họp (chỉ riêng mình)
VBotPhone.sharedInstance.leaveMeeting { error in
    if let error {
        print("Lỗi rời phòng họp (\(error.code)): \(error.localizedDescription)")
    }
}

// 5. Kết thúc phòng họp cho tất cả thành viên (chỉ chủ phòng; trả mã 403 nếu không có quyền)
VBotPhone.sharedInstance.endMeetingForAll { error in
    if let error {
        print("Không thể kết thúc phòng họp (\(error.code)): \(error.localizedDescription)")
    }
}
```

```objc [Objective-C]
if (@available(iOS 15.0, *)) {
    VBotPhone *phone = [VBotPhone sharedInstance];
    if (![phone isMeetAvailable]) {
        return;
    }

    VBotMeetingOptions *meetingOptions = [[VBotMeetingOptions alloc] initWithTitle:@"Họp giao ban"
                                                                waitingRoomEnabled:NO
                                                                       displayName:@"Nguyễn Văn A"
                                                                        micEnabled:YES
                                                                     cameraEnabled:YES
                                                                       showPreJoin:YES
                                                                 presentUIOverride:nil];

    [phone createMeetingWithOptions:meetingOptions
                               from:self
                         completion:^(NSString * _Nullable roomCode, NSError * _Nullable error) {
        if (error) {
            NSLog(@"Không thể tạo phòng (%ld): %@", (long)error.code, error.localizedDescription);
            return;
        }
        NSLog(@"Mã phòng họp: %@", roomCode);
    }];

    // Tham gia phòng đã có bằng mã
    VBotMeetingOptions *joinOptions = [[VBotMeetingOptions alloc] init];
    joinOptions.showPreJoin = YES;
    [phone joinMeetingWithCode:@"abc-def-ghi"
                       options:joinOptions
                          from:self
                    completion:^(NSError * _Nullable error) {
        if (error) {
            NSLog(@"Không thể vào phòng (%ld): %@", (long)error.code, error.localizedDescription);
        }
    }];

    // Tham gia tư cách khách (không yêu cầu đăng nhập trước)
    VBotGuestOptions *guestOptions = [[VBotGuestOptions alloc] initWithMicEnabled:YES
                                                                    cameraEnabled:YES
                                                                      showPreJoin:YES
                                                                presentUIOverride:nil];
    [phone joinAsGuestWithCode:@"abc-def-ghi"
                   displayName:@"Khách mời"
                       options:guestOptions
                          from:self
                    completion:^(NSError * _Nullable error) {
        if (error) {
            NSLog(@"Không thể vào phòng (%ld): %@", (long)error.code, error.localizedDescription);
        }
    }];

    // Rời phòng họp (chỉ riêng mình) hoặc kết thúc phòng cho tất cả (chỉ chủ phòng)
    [phone leaveMeetingWithCompletion:^(NSError * _Nullable error) {}];
    [phone endMeetingForAllWithCompletion:^(NSError * _Nullable error) {}];
}
```

:::

> Trong khi phòng họp đang diễn ra, các hàm điều khiển âm thanh chung trên `VBotPhone.sharedInstance` (`setMuted(_:)`, `isMuted()`, `setSpeakerEnabled(_:)`, `isSpeakerOn()`, `hasActiveCall()`, `openActiveCallUI(from:)`) đều hoạt động bình thường. Riêng `getDuration()` trả về `0` khi đang ở Phòng họp độc lập.

## 2. Tham số `VBotMeetingOptions` & `VBotGuestOptions`

| Lớp | Tham số (Swift) | Kiểu | Mặc định | Mô tả |
| --- | --- | --- | --- | --- |
| `VBotMeetingOptions` | `title` | `String?` | `nil` | Tiêu đề phòng họp (khi tạo phòng) |
| | `waitingRoomEnabled` | `Bool` | `false` | Bật phòng chờ duyệt trước khi vào phòng |
| | `displayName` | `String?` | `nil` | Tên hiển thị trong phòng họp |
| | `micEnabled` | `Bool` | `true` | Bật micro khi vào phòng |
| | `cameraEnabled` | `Bool` | `true` | Bật camera khi vào phòng |
| | `showPreJoin` | `Bool` | `false` | Hiển thị màn hình xem trước thiết bị trước khi vào phòng |
| | `presentUI` | `Bool?` | `nil` | `nil`: dùng theo `!config.useCustomUI`; `true`/`false`: ghi đè cho phiên này *(Objective-C dùng `presentUIOverride` kiểu `NSNumber *`)* |
| `VBotGuestOptions` | `micEnabled` | `Bool` | `true` | Bật micro khi vào phòng |
| | `cameraEnabled` | `Bool` | `true` | Bật camera khi vào phòng |
| | `showPreJoin` | `Bool` | `false` | Hiển thị màn hình xem trước thiết bị trước khi vào phòng |
| | `presentUI` | `Bool?` | `nil` | `nil`: dùng theo `!config.useCustomUI`; `true`/`false`: ghi đè cho phiên này *(Objective-C dùng `presentUIOverride` kiểu `NSNumber *`)* |

::: tip Lưu ý thời điểm hoàn tất khi `showPreJoin = true` và quyền `endMeetingForAll`
- **`createMeeting`**: SDK tạo phòng trên máy chủ và trả về `roomCode` ngay khi mở màn hình xem trước (hoặc ngay khi khởi tạo xong ở chế độ `useCustomUI = true` / `presentUI = false`) để chủ phòng có sẵn mã chia sẻ. Nếu người dùng bấm hủy trên màn hình xem trước, SDK đóng màn hình và phát `meetingDidLeave(roomCode:reason:error:)` với `.callerCanceled` (`487`).
- **`joinMeeting` và `joinAsGuest`**: chỉ kích hoạt completion sau khi đã tham gia phòng thành công (hoặc trả lỗi `VBotEndCallReason.callerCanceled` / `487` nếu người dùng hủy trên màn hình xem trước).
- **`endMeetingForAll`**: nếu người gọi không phải chủ phòng hoặc máy chủ từ chối, phòng họp vẫn giữ nguyên và callback trả lỗi `403` (`VBotEndCallReason.forbidden`).
:::

## 3. Lắng nghe sự kiện Phòng họp (`VBotPhoneDelegate`)

Các callback phòng họp dưới đây **chỉ** kích hoạt khi ứng dụng chủ động đi vào luồng Phòng họp (`createMeeting`, `joinMeeting`, `joinAsGuest`):

::: code-group

```swift [Swift]
extension AppDelegate: VBotPhoneDelegate {
    func meetingDidJoin(roomCode: String, isHost: Bool) {
        print("Đã tham gia phòng họp \(roomCode), isHost=\(isHost)")
    }

    func meetingDidLeave(roomCode: String, reason: VBotEndCallReason, error: NSError?) {
        print("Đã rời phòng họp \(roomCode): \(reason.key)")
    }

    func meetingDidEndForAll(roomCode: String) {
        print("Phòng họp \(roomCode) đã kết thúc cho tất cả")
    }

    // Người dùng bấm nút mời thêm thành viên trên màn hình phòng họp mặc định
    func meetingDidRequestInviteParticipant(roomCode: String, from presentingVC: UIViewController) {
        // Mở danh bạ / màn hình chọn thành viên của ứng dụng để mời vào phòng họp
    }

    func activeCallUiDismissed() {
        // Gọi VBotPhone.sharedInstance.openActiveCallUI(from:) để mở lại màn hình phòng họp
    }
}
```

```objc [Objective-C]
- (void)meetingDidJoinWithRoomCode:(NSString *)roomCode isHost:(BOOL)isHost {
    NSLog(@"Đã tham gia phòng họp %@, isHost=%d", roomCode, isHost);
}

- (void)meetingDidLeaveWithRoomCode:(NSString *)roomCode
                             reason:(VBotEndCallReason)reason
                              error:(NSError * _Nullable)error {
    NSLog(@"Đã rời phòng họp %@, code=%ld", roomCode, (long)reason);
}

- (void)meetingDidEndForAllWithRoomCode:(NSString *)roomCode {
    NSLog(@"Phòng họp %@ đã kết thúc cho tất cả", roomCode);
}

- (void)meetingDidRequestInviteParticipantWithRoomCode:(NSString *)roomCode
                                                  from:(UIViewController *)presentingVC {
    // Mở màn hình mời thành viên của ứng dụng
}

- (void)activeCallUiDismissed {
    // Gọi [[VBotPhone sharedInstance] openActiveCallUIFrom:self] để mở lại
}
```

:::

## Xem thêm

- [Cuộc gọi](/v2-beta/ios-sdk/cuoc-goi) — Gọi thoại tổng đài, gọi thoại/video 1-1 & Cuộc gọi nhóm
- [Tùy biến giao diện](/v2-beta/ios-sdk/custom-ui) — Tự dựng giao diện phòng họp với `MeetingRoom` (chat, phụ đề, duyệt phòng chờ)
- [Mã lỗi & Enum](/v2-beta/ios-sdk/ma-loi) — Danh sách mã lỗi phòng họp (`2045`–`2052`)
