---
outline: deep
---

# Cuộc gọi

> **Beta · Staging:** Áp dụng cho iOS SDK `2.0.0` trên môi trường `VBotEnvironment.staging`. Xem bản ổn định tại [iOS SDK (1.x)](/ios-sdk/huong-dan-su-dung).

Từ phiên bản `2.0.0`, toàn bộ thao tác thực hiện, điều khiển và lắng nghe sự kiện cho **gọi thoại tổng đài**, **gọi thoại/video 1-1** và **Cuộc gọi nhóm** đều sử dụng thống nhất trên `VBotPhone.sharedInstance` và `VBotPhoneDelegate`.

SDK tự động kiểm soát loại trừ lẫn nhau trên mọi kênh. Nếu đang có phiên hoạt động mà bạn khởi tạo cuộc gọi hoặc phòng họp mới, SDK trả ngay lỗi `VBotEndCallReason.anotherCallInProgress` (`2011`).

## 1. Gọi thoại tổng đài ra số điện thoại

::: code-group

```swift [Swift]
VBotPhone.sharedInstance.startCall(
    number: "0901234567",
    hotline: "1900xxxx",         // Truyền "" nếu không chỉ định đầu số
    displayName: "Nguyễn Văn A",
    externalCallId: "extcall123" // Tùy chọn, tối đa 32 ký tự [a-z0-9]
) { error in
    if let error {
        print("Không thể gọi tổng đài (\(error.code)): \(error.localizedDescription)")
    }
}
```

```objc [Objective-C]
[[VBotPhone sharedInstance] startCallWithNumber:@"0901234567"
                                        hotline:@"1900xxxx"
                                    displayName:@"Nguyễn Văn A"
                                 externalCallId:@"extcall123" // nil nếu không sử dụng
                                     completion:^(NSError * _Nullable error) {
    if (error) {
        NSLog(@"Không thể gọi tổng đài (%ld): %@", (long)error.code, error.localizedDescription);
    }
}];
```

:::

<div class="note">
<strong>Lưu ý về giá trị <code>externalCallId</code>:</strong>
<ul>
  <li>Độ dài tối đa: <strong>32 ký tự</strong>.</li>
  <li>Chỉ sử dụng chữ thường (<code>a</code>–<code>z</code>) và chữ số (<code>0</code>–<code>9</code>).</li>
  <li><strong>Không</strong> chứa ký tự đặc biệt, dấu gạch ngang, chữ in hoa hoặc khoảng trắng.</li>
</ul>
</div>

## 2. Gọi thoại / video 1-1 & Cuộc gọi nhóm (`VBotCallOptions`)

SDK hỗ trợ gọi 1-1 theo `userId`, `externalUserId` hoặc qua `VBotCallOptions`. Khi người dùng đang trong cuộc gọi 1-1 và thêm người tham gia, cuộc gọi tự động chuyển thành **Cuộc gọi nhóm**:

::: code-group

```swift [Swift]
// Cách 1: Gọi theo userId nội bộ
VBotPhone.sharedInstance.startCall(userId: "user_123", video: true, from: self) { error in
    if let error {
        print("Không thể gọi (\(error.code)): \(error.localizedDescription)")
    }
}

// Cách 2: Gọi theo externalUserId (từ hệ thống đối tác)
VBotPhone.sharedInstance.startCall(
    externalUserId: "ext_456",
    callerName: "Nguyễn Văn A",
    video: true,
    from: self
) { error in
    if let error {
        print("Không thể gọi (\(error.code)): \(error.localizedDescription)")
    }
}

// Cách 3: Gọi qua VBotCallOptions (hỗ trợ ghi đè presentUI cho riêng cuộc gọi này)
let callOptions = VBotCallOptions(
    userId: "user_123",
    externalUserId: nil,
    callerName: "Nguyễn Văn A",
    video: true,
    presentUI: nil // nil: dùng theo !config.useCustomUI; true/false: ghi đè theo từng cuộc gọi
)
VBotPhone.sharedInstance.startCall(options: callOptions, from: self) { error in
    if let error {
        print("Không thể gọi (\(error.code)): \(error.localizedDescription)")
    }
}
```

```objc [Objective-C]
// Objective-C dùng presentUIOverride (@YES / @NO / nil) và yêu cầu iOS 15.0+
if (@available(iOS 15.0, *)) {
    VBotCallOptions *options = [[VBotCallOptions alloc] initWithUserId:@"user_123"
                                                        externalUserId:nil
                                                            callerName:@"Nguyễn Văn A"
                                                                 video:YES
                                                     presentUIOverride:nil];

    [[VBotPhone sharedInstance] startCallWithOptions:options
                                                from:self
                                          completion:^(NSError * _Nullable error) {
        if (error) {
            NSLog(@"Không thể gọi (%ld): %@", (long)error.code, error.localizedDescription);
        }
    }];
}
```

:::

| Tham số `VBotCallOptions` | Kiểu (Swift) | Mặc định | Mô tả |
| --- | --- | --- | --- |
| `userId` | `String?` | `nil` | ID tài khoản VBot người nhận |
| `externalUserId` | `String?` | `nil` | ID người dùng phía hệ thống đối tác (cần truyền `userId` hoặc `externalUserId`) |
| `callerName` | `String?` | `nil` | Tên hiển thị cho cuộc gọi |
| `video` | `Bool` | `false` | `true`: gọi video; `false`: chỉ gọi thoại |
| `presentUI` | `Bool?` | `nil` | `null`/`nil`: dùng theo `!config.useCustomUI`; Objective-C dùng `presentUIOverride` kiểu `NSNumber *` |

> Nếu ứng dụng chỉ cài gói nhẹ (`VBotPhoneSDK` / `'VBotPhoneSDK/SIP'`), cấu hình `enableMeet: false`, hoặc chạy trên thiết bị dưới iOS 15.0, các hàm gọi thoại/video 1-1 trả về lỗi `VBotEndCallReason.featureUnavailable` (`2045`).

## 3. Điều khiển cuộc gọi & Âm thanh

Các thao tác dưới đây định tuyến đồng nhất cho cả **cuộc gọi tổng đài**, **cuộc gọi 1-1** và **Cuộc gọi nhóm**:

::: code-group

```swift [Swift]
// Kiểm tra có phiên cuộc gọi hoặc phòng họp đang hoạt động hay không
let active: Bool = VBotPhone.sharedInstance.hasActiveCall()

// Nghe cuộc gọi đến đang đổ chuông (tổng đài hoặc 1-1/nhóm)
VBotPhone.sharedInstance.answerCall { error in
    if let error {
        print("Không thể nhận cuộc gọi (\(error.code)): \(error.localizedDescription)")
    }
}

// Từ chối cuộc gọi đến đang đổ chuông (isBusy: true báo bận 486, false từ chối 603)
VBotPhone.sharedInstance.declineCall(isBusy: true) { error in
    if let error {
        print("Không thể từ chối (\(error.code)): \(error.localizedDescription)")
    }
}

// Kết thúc cuộc gọi đang diễn ra (tổng đài hoặc 1-1/nhóm)
VBotPhone.sharedInstance.endCall { error in
    if let error {
        print("Lỗi kết thúc cuộc gọi (\(error.code)): \(error.localizedDescription)")
    }
}

// Mở lại màn hình cuộc gọi mặc định đang thu nhỏ (false nếu useCustomUI = true hoặc không có phiên chạy)
let reopened: Bool = VBotPhone.sharedInstance.openActiveCallUI(from: self)

// Tắt / mở micro: true = tắt mic, false = mở mic
VBotPhone.sharedInstance.setMuted(true)
let muted: Bool = VBotPhone.sharedInstance.isMuted()

// Bật / tắt loa ngoài: true = loa ngoài, false = tai nghe/mặc định
VBotPhone.sharedInstance.setSpeakerEnabled(true)
let speakerOn: Bool = VBotPhone.sharedInstance.isSpeakerOn()

// Giữ cuộc gọi và gửi DTMF (áp dụng cho cuộc gọi tổng đài; an toàn trên 1-1/nhóm)
VBotPhone.sharedInstance.holdCall { error in }
let onHold: Bool = VBotPhone.sharedInstance.isCallHold()
VBotPhone.sharedInstance.sendDTMF(digit: "1") { error in }

// Thời lượng hiện tại tính bằng giây (nil khi nhàn rỗi; 0 khi chưa kết nối/đang đổ chuông hoặc đang trong Phòng họp)
let durationSec: Int? = VBotPhone.sharedInstance.getDuration()

// Tên hiển thị người bên kia / tiêu đề cuộc gọi hiện tại (hoặc nil)
let remoteName: String? = VBotPhone.sharedInstance.callerName()
```

```objc [Objective-C]
VBotPhone *phone = [VBotPhone sharedInstance];
BOOL active = [phone hasActiveCall];

[phone setMuted:YES];
[phone setSpeakerEnabled:YES];

NSNumber *durationSec = [phone getDurationNumber]; // nil khi nhàn rỗi; 0 khi chưa kết nối hoặc trong Phòng họp
NSString *remoteName = [phone callerName];
BOOL reopened = [phone openActiveCallUIFrom:self];

// Selector điều khiển khác: answerCallWithCompletion:, declineCallWithIsBusy:completion:,
// holdCallWithCompletion:, isCallHold, sendDTMFWithDigit:completion:
[phone endCallWithCompletion:^(NSError * _Nullable error) {
    if (error) {
        NSLog(@"Lỗi kết thúc cuộc gọi: %@", error.localizedDescription);
    }
}];
```

:::

## 4. Lắng nghe sự kiện (`VBotPhoneDelegate`)

Toàn bộ callback trên `VBotPhoneDelegate` đều là tùy chọn (`@objc optional`) và được gọi trên **Main thread**. Đăng ký bằng `addDelegate(_:)` và hủy đăng ký bằng `removeDelegate(_:)`.

::: code-group

```swift [Swift]
VBotPhone.sharedInstance.addDelegate(self)
// Hủy đăng ký khi giải phóng: VBotPhone.sharedInstance.removeDelegate(self)

extension AppDelegate: VBotPhoneDelegate {
    // Trạng thái cuộc gọi thay đổi (.null, .calling, .incoming, .early, .connecting, .confirmed, .disconnected)
    func callStateChanged(state: VBotCallState) {
        print("Trạng thái cuộc gọi: \(state.description)")
    }

    func callStarted() {}
    func callAccepted() {}

    // Có cuộc gọi đến (cả tổng đài lẫn gọi thoại/video 1-1 và Cuộc gọi nhóm)
    func didReceiveIncomingCall(callerName: String, video: Bool) {
        print("Cuộc gọi đến từ \(callerName), video=\(video)")
    }

    // Cuộc gọi 1-1 đã thêm người tham gia và mở rộng thành Cuộc gọi nhóm
    func callUpgradedToGroupCall(callId: String, roomCode: String?) {
        print("Đã chuyển sang Cuộc gọi nhóm: \(callId)")
    }

    // Cuộc gọi kết thúc (duy nhất 1 chữ ký 2 tham số từ v2.0.0)
    func callEnded(reason: VBotEndCallReason, endedBy: VBotCallEndParty) {
        print("Kết thúc cuộc gọi: \(reason.key) (\(reason.rawValue)), bởi \(endedBy.key)")
    }

    func callMuteStateDidChange(muted: Bool) {}
    func callSpeakerStateDidChange(speakerOn: Bool) {}

    // Màn hình cuộc gọi mặc định vừa thu nhỏ khi phiên vẫn đang chạy
    func activeCallUiDismissed() {
        // Gọi VBotPhone.sharedInstance.openActiveCallUI(from:) để mở lại
    }

    func microphonePermission(status: AVAudioSession.RecordPermission) {}
    func networkIsUnreachable() {}
    func internetConnectionChanged() {}
    func didReceiveExternalCallId(_ externalCallId: String) {}

    func didFailWithError(_ error: NSError) {
        print("Lỗi SDK (\(error.code)): \(error.localizedDescription)")
    }
}
```

```objc [Objective-C]
@interface CallViewController () <VBotPhoneDelegate>
@end

@implementation CallViewController

- (void)viewDidLoad {
    [super viewDidLoad];
    [[VBotPhone sharedInstance] addDelegate:self];
}

- (void)dealloc {
    [[VBotPhone sharedInstance] removeDelegate:self];
}

#pragma mark - VBotPhoneDelegate

- (void)callStateChangedWithState:(VBotCallState)state {
    NSLog(@"Trạng thái cuộc gọi: %ld", (long)state);
}

- (void)callStarted {}
- (void)callAccepted {}

- (void)didReceiveIncomingCallWithCallerName:(NSString *)callerName video:(BOOL)video {
    NSLog(@"Cuộc gọi đến từ %@, video=%d", callerName, video);
}

- (void)callUpgradedToGroupCallWithCallId:(NSString *)callId roomCode:(NSString * _Nullable)roomCode {
    NSLog(@"Đã chuyển sang Cuộc gọi nhóm: %@", callId);
}

- (void)callEndedWithReason:(VBotEndCallReason)reason endedBy:(VBotCallEndParty)endedBy {
    NSLog(@"Kết thúc cuộc gọi: code=%ld, endedBy=%ld", (long)reason, (long)endedBy);
}

- (void)callMuteStateDidChangeWithMuted:(BOOL)muted {}
- (void)callSpeakerStateDidChangeWithSpeakerOn:(BOOL)speakerOn {}
- (void)activeCallUiDismissed {}
- (void)microphonePermissionWithStatus:(AVAudioSessionRecordPermission)status {}
- (void)networkIsUnreachable {}
- (void)internetConnectionChanged {}
- (void)didReceiveExternalCallId:(NSString *)externalCallId {}

- (void)didFailWithError:(NSError *)error {
    NSLog(@"Lỗi SDK (%ld): %@", (long)error.code, error.localizedDescription);
}

@end
```

:::

::: info Tách bạch vòng đời Cuộc gọi nhóm và Phòng họp
Khi đang trong cuộc gọi 1-1 và mời thêm người tham gia, SDK phát `callUpgradedToGroupCall(callId:roomCode:)` và giữ nguyên ngữ cảnh **Cuộc gọi nhóm**. Khi cuộc gọi nhóm kết thúc (dù tự tắt hay bị người tạo kết thúc cho tất cả), SDK **chỉ phát `callEnded(reason:endedBy:)`** - Tuyệt đối **không** phát `meetingDidJoin`, `meetingDidLeave`, `meetingDidEndForAll` hay `meetingDidRequestInviteParticipant`.
:::

## Xem thêm

- [Phòng họp trực tuyến](/v2-beta/ios-sdk/phong-hop) - Tạo và tham gia phòng họp (`createMeeting`, `joinMeeting`, `joinAsGuest`)
- [Tùy biến giao diện](/v2-beta/ios-sdk/custom-ui) - Tự dựng giao diện cuộc gọi riêng với `CallSession`
- [Mã lỗi & Enum](/v2-beta/ios-sdk/ma-loi) - Danh sách đầy đủ mã kết thúc cuộc gọi `VBotEndCallReason`
