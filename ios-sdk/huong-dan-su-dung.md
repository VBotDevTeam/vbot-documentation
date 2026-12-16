---
outline: deep
---

# Cuộc gọi

Hướng dẫn lấy danh sách hotline, thực hiện cuộc gọi đi, điều khiển trong cuộc gọi và lắng nghe sự kiện `VBotPhoneDelegate` (hỗ trợ cả **Swift** và **Objective-C**) trên VBot iOS SDK (`1.x`).

> Nếu bạn chưa thiết lập Xcode, `VBotConfig`, `connect` và `PKPushRegistry`, xem trước tại [Khởi tạo & Kết nối](/ios-sdk/khoi-tao-sdk).

## 1. Lấy danh sách Hotline

```swift
VBotPhone.sharedInstance.getHotlines { hotlines, error in
    if error != nil {
        // Lấy danh sách hotline thất bại
        return
    }
    // Lấy danh sách hotline thành công
}
```

## 2. Thực hiện cuộc gọi đi (`startOutgoingCall`)

::: code-group

```swift [Swift]
VBotPhone.sharedInstance.startOutgoingCall(
    displayName: "Nguyễn Văn A",
    number: "0901234567",
    hotline: "1900xxxx",
    externalCallId: "extcall123" // Mã định danh cuộc gọi từ hệ thống ngoài (Tuỳ chọn)
) { success, error in
    if success {
        // Bắt đầu cuộc gọi đi thành công
    } else {
        // Lỗi khởi tạo cuộc gọi đi (kiểm tra error)
    }
}
```

```objc [Objective-C]
[[VBotPhone sharedInstance] startOutgoingCallWithDisplayName:@"Nguyễn Văn A"
                                                      number:@"0901234567"
                                                     hotline:@"1900xxxx"
                                              externalCallId:@"extcall123" // nil nếu không sử dụng
                                                  completion:^(BOOL success, NSError * _Nullable error) {
    if (success) {
        NSLog(@"Gọi đi thành công");
    } else {
        NSLog(@"Gọi đi thất bại với lỗi: %@", error.localizedDescription);
    }
}];
```

:::

| Tham số | Bắt buộc | Mô tả |
| --- | --- | --- |
| `displayName` | Có | Tên người nhận hiển thị trên màn hình cuộc gọi hệ thống iOS |
| `number` | Có | Số điện thoại cần gọi |
| `hotline` | Có | Số hotline sử dụng để gọi ra |
| `externalCallId` | Không | Mã cuộc gọi từ hệ thống bên ngoài dùng để đối soát dữ liệu |

<div class="note">
<strong>Giá trị <code>externalCallId</code> phải thỏa các điều kiện sau:</strong>
<ul>
  <li>Độ dài tối đa: <strong>32 ký tự</strong>.</li>
  <li>Ký tự hợp lệ: chữ thường (<code>a</code>–<code>z</code>) và chữ số (<code>0</code>–<code>9</code>).</li>
  <li><strong>Không</strong> chứa ký tự đặc biệt, chữ in hoa hoặc khoảng trắng.</li>
</ul>
</div>

## 3. Thao tác trong cuộc gọi

```swift
// Kết thúc cuộc gọi
VBotPhone.sharedInstance.endCall { error in
    if let error = error as NSError? {
        return
    }
}

// Bật / Tắt microphone
VBotPhone.sharedInstance.muteCall()

// Bật / Tắt loa ngoài
VBotPhone.sharedInstance.onOffSpeaker()
```

## 4. Lắng nghe các sự kiện (`VBotPhoneDelegate`)

Đăng ký đối tượng lắng nghe sự kiện qua `addDelegate(_:)` và hủy đăng ký qua `removeDelegate(_:)` khi giải phóng màn hình:

::: code-group

```swift [Swift]
// Đăng ký delegate
VBotPhone.sharedInstance.addDelegate(self)

// Hủy đăng ký delegate
deinit {
    VBotPhone.sharedInstance.removeDelegate(self)
}

protocol VBotPhoneDelegate {
    // Trạng thái cuộc gọi thay đổi
    func callStateChanged(state: VBotCallState)

    // Cuộc gọi đi đã bắt đầu
    func callStarted()

    // Cuộc gọi đến được chấp nhận (khi user chọn nghe máy)
    func callAccepted()

    // Cuộc gọi kết thúc kèm nguyên nhân và bên kết thúc cuộc gọi
    func callEnded(reason: VBotEndCallReason, endedBy: VBotCallEndParty)

    // Trạng thái quyền truy cập microphone
    func microphonePermission(status: AVAudioSession.RecordPermission)

    // Trạng thái tắt/mở âm microphone thay đổi
    func callMuteStateDidChange(muted: Bool)

    // Nhận externalCallId (gọi 1 lần khi bắt đầu cuộc gọi có chứa ID này)
    func didReceiveExternalCallId(_ externalCallId: String)

    // Yêu cầu hiển thị / quay lại / ẩn giao diện cuộc gọi
    func showCallVC()
    func returnToCallVC()
    func hideCallVC()

    // Mất kết nối mạng / kết nối mạng thay đổi
    func networkIsUnreachable()
    func internetConnectionChanged()
}
```

```objc [Objective-C]
@interface ViewController () <VBotPhoneDelegate>
@end

@implementation ViewController

- (void)viewDidLoad {
    [super viewDidLoad];
    [[VBotPhone sharedInstance] addDelegate:self];
}

- (void)dealloc {
    [[VBotPhone sharedInstance] removeDelegate:self];
}

#pragma mark - VBotPhoneDelegate

- (void)callStateChangedWithState:(enum VBotCallState)state {
    NSLog(@"Trạng thái cuộc gọi thay đổi: %ld", (long)state);
}

- (void)callStarted {
    NSLog(@"Cuộc gọi đi đã bắt đầu");
}

- (void)callAccepted {
    NSLog(@"Cuộc gọi đã được chấp nhận");
}

- (void)callEndedWithReason:(enum VBotEndCallReason)reason
                     endedBy:(enum VBotCallEndParty)endedBy {
    NSLog(@"Cuộc gọi kết thúc: %@, bởi %@", reason.key, endedBy.key);
}

- (void)didReceiveExternalCallId:(NSString *)externalCallId {
    NSLog(@"Nhận được External Call ID: %@", externalCallId);
}

@end
```

:::

---

**Xem thêm:**
- [Mã lỗi & Enum](/ios-sdk/ma-loi) — Danh sách đầy đủ `VBotEndCallReason`, trạng thái nhà mạng và xử lý `NSError`
- [Thông báo đẩy](/ios-sdk/push-notification) — Tạo chứng chỉ VoIP và cấu hình nhận cuộc gọi đến
- [Changelog](/ios-sdk/changelog) — Lịch sử các phiên bản `1.x`
