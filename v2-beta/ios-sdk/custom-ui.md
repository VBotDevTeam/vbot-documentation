---
outline: deep
---

# Tùy biến giao diện

> **Beta · Staging:** Áp dụng cho iOS SDK `2.0.0` trên môi trường `VBotEnvironment.staging` (`iOS 15.0+` cho video, Cuộc gọi nhóm & Phòng họp). Tắt giao diện mặc định để tự dựng UI bằng SwiftUI hoặc UIKit.

Hướng dẫn tắt toàn bộ màn hình mặc định của VBot SDK để ứng dụng tự xây dựng giao diện (Custom UI) trên iOS, kết hợp `VBotPhone.sharedInstance` cho cuộc gọi tổng đài và `VBotPhone.sharedInstance.customUI` cho gọi 1-1, Cuộc gọi nhóm và Phòng họp.

::: info Phiên bản và yêu cầu hệ thống
Tài liệu này áp dụng cho `v2.0.0` (yêu cầu **iOS 15.0+** cho tính năng Custom UI video/nhóm & phòng họp). Để bật đầy đủ tính năng gọi 1-1, Cuộc gọi nhóm và Phòng họp, ứng dụng cần cài đặt gói hỗ trợ Meet (`VBotPhoneMeetSDK` qua SwiftPM hoặc `pod 'VBotPhoneSDK/Meet'` qua CocoaPods).
:::

## 1. Import đúng module cho SwiftPM và CocoaPods

Trên iOS, hãy luôn bọc `import VBotPhoneMeet` trong điều kiện `#if canImport(VBotPhoneMeet)` bên cạnh `import VBotPhoneSDK`:

```swift
import VBotPhoneSDK
#if canImport(VBotPhoneMeet)
import VBotPhoneMeet
#endif
```

- **SwiftPM (`VBotPhoneMeetSDK`):** Khi thêm product `VBotPhoneMeetSDK`, lệnh `import VBotPhoneMeet` tự động cung cấp sẵn các kiểu (`CallSession`, `MeetingRoom`, `VBotMeetClient`, `CallSessionState`, `CallDirection`, `MeetingParticipantInfo`...) - Bạn không cần import thêm bất kỳ module nào khác.
- **CocoaPods (`pod 'VBotPhoneSDK/Meet'`):** Các lớp Custom UI khả dụng trực tiếp qua `import VBotPhoneSDK`; điều kiện `#if canImport(VBotPhoneMeet)` sẽ tự động được bỏ qua an toàn mà không gây lỗi biên dịch.
- **Chỉ dùng thoại tổng đài (`VBotPhoneSDK` không kèm Meet):** Ứng dụng chỉ dùng `VBotPhone.sharedInstance` và `VBotPhoneDelegate`, không sử dụng `customUI`.

## 2. Phân tách API khi bật Custom UI

Khi bật Custom UI, SDK vẫn xử lý kết nối âm thanh/video, thông báo đẩy **VoIP Push** và **màn hình cuộc gọi hệ thống trên iOS**, nhưng **không tự hiển thị bất kỳ màn hình UI nào của thư viện**:

| Luồng nghiệp vụ | API điều khiển & quan sát chính | Hành vi khi bật Custom UI |
| --- | --- | --- |
| **Cuộc gọi tổng đài (Hotline)** | `VBotPhone.sharedInstance` + `VBotPhoneDelegate` (`didReceiveIncomingCall`, `callStateChanged`) | **Không tạo `CallSession`.** Ứng dụng nhận cuộc gọi đến (bao gồm VoIP Push và màn hình cuộc gọi hệ thống) và điều khiển hoàn toàn qua `VBotPhone.sharedInstance` (`answerCall`, `declineCall`, `endCall`, `setMuted`, `setSpeakerEnabled`, `sendDTMF`, `getDuration`, `callerName`). |
| **Gọi 1-1 / Cuộc gọi nhóm** | `VBotPhone.sharedInstance.customUI` → `CallSession` (và `MeetingRoom` khi chuyển sang Cuộc gọi nhóm) | Bỏ qua màn hình cuộc gọi mặc định của SDK, giữ nguyên thông báo đẩy VoIP Push / màn hình cuộc gọi hệ thống, và phát `CallSession` qua `onIncomingCallSession` / `onCallSessionChanged`. |
| **Phòng họp (Meeting)** | `VBotPhone.sharedInstance.customUI` → `MeetingRoom` | Bỏ qua màn hình chuẩn bị (PreJoin) và màn hình phòng họp mặc định. Nếu gọi `createMeeting` với `showPreJoin: true` khi đang tắt UI, SDK tự động bỏ qua PreJoin và trả `roomCode` ngay trong completion. |

::: tip Đồng bộ hai chiều giữa `VBotPhone.sharedInstance` và `CallSession` / `MeetingRoom`
Bạn vẫn có thể gọi các hàm điều khiển trên `VBotPhone.sharedInstance` (`answerCall`, `declineCall`, `endCall`, `setMuted`, `setSpeakerEnabled`, `leaveMeeting`, `endMeetingForAll`). SDK tự định tuyến xuống phiên đang hoạt động, cập nhật trạng thái lên `CallSession` / `MeetingRoom` và tiếp tục gọi delegate trên `VBotPhoneDelegate`.
:::

## 3. Kích hoạt chế độ Custom UI

### Bật toàn cục qua `VBotConfig`

Đặt `useCustomUI: true` khi cấu hình `VBotPhone.sharedInstance.setup(with:)`:

```swift
let config = VBotConfig(
    includesCallsInRecents: false,
    iconTemplateImageData: nil,
    environment: .staging,
    customBaseUrl: nil,
    enableMeet: true,
    useCustomUI: true
)
VBotPhone.sharedInstance.setup(with: config)
```

### Bật theo từng phiên gọi hoặc phòng họp (`presentUI: false`)

Nếu chỉ muốn tự dựng UI cho một vài màn hình riêng trong ứng dụng, hãy giữ `useCustomUI: false` trong `VBotConfig` và truyền `presentUI: false` vào `VBotCallOptions`, `VBotMeetingOptions` hoặc `VBotGuestOptions`:

```swift
// Gọi 1-1 không mở màn hình SDK
VBotPhone.sharedInstance.startCall(
    options: VBotCallOptions(
        externalUserId: "ext_user_02",
        callerName: "Nguyễn Văn A",
        video: true,
        presentUI: false
    )
) { error in
    if let error {
        // Xử lý lỗi
    }
}

// Tạo phòng họp và tham gia không mở PreJoin / UI mặc định của SDK
VBotPhone.sharedInstance.createMeeting(
    options: VBotMeetingOptions(
        title: "Họp dự án",
        showPreJoin: true, // Tự bỏ qua PreJoin khi presentUI = false
        presentUI: false
    )
) { roomCode, error in
    // roomCode trả về ngay
}
```

Với Objective-C, sử dụng thuộc tính `presentUIOverride: @NO` trên các lớp options tương ứng.

## 4. Đăng ký quan sát qua `VBotPhone.sharedInstance.customUI`

`VBotPhone.sharedInstance.customUI` trả về đối tượng `VBotPhoneCustomUI` (yêu cầu `@available(iOS 15.0, *)`):

| Thành phần (`VBotPhoneCustomUI`) | Kiểu dữ liệu | Mô tả |
| --- | --- | --- |
| `activeCallSession` | `CallSession?` | Phiên gọi 1-1 / Cuộc gọi nhóm đang hoạt động (thread-safe). |
| `activeMeetingRoom` | `MeetingRoom?` | Phiên **Phòng họp** độc lập đang hoạt động (thread-safe; chỉ áp dụng cho `createMeeting`, `joinMeeting`, `joinAsGuest`). Với **Cuộc gọi nhóm** sau khi nâng cấp từ gọi 1-1, hãy dùng `callSession.meetingRoom`. |
| `meetClient` | `VBotMeetClient?` | Client phiên gọi/phòng họp ở cấp phiên đăng nhập (trả về `nil` khi chưa kết nối). |
| `onCallSessionChanged` | `((CallSession?) -> Void)?` | Callback chạy trên **Main thread** khi có phiên gọi mới, thay đổi hoặc kết thúc (`nil`). |
| `onMeetingRoomChanged` | `((MeetingRoom?) -> Void)?` | Callback chạy trên **Main thread** khi vào, chuyển hoặc rời một **Phòng họp** độc lập (`nil` khi kết thúc; không kích hoạt cho **Cuộc gọi nhóm**). |
| `onIncomingCallSession` | `((CallSession) -> Void)?` | Callback chạy trên **Main thread** khi có cuộc gọi 1-1 hoặc lời mời Cuộc gọi nhóm đến ở trạng thái `.ringing`. |

::: info Vòng đời callback & `@MainActor`
1. **Bền vững qua các lần đăng nhập/ngắt kết nối:** Các closure gán cho `onCallSessionChanged`, `onMeetingRoomChanged` và `onIncomingCallSession` **được giữ nguyên qua các lần gọi `disconnect()` và `setup(with:)` tiếp theo** - Khi ngắt kết nối, SDK chỉ xóa tham chiếu phiên đang chạy (`activeCallSession`, `activeMeetingRoom`, `meetClient`). Bạn có thể gán các callback này một lần duy nhất lúc khởi động ứng dụng.
2. **Đánh dấu `@MainActor`:** Cả `CallSession` và `MeetingRoom` đều là `@MainActor final class ...: ObservableObject`. Hãy gắn `@available(iOS 15.0, *)` và `@MainActor` cho lớp coordinator quản lý Custom UI của ứng dụng.
:::

## 5. Tham chiếu `CallSession` (Gọi 1-1 & Cuộc gọi nhóm)

`CallSession` (`@available(iOS 15.0, *) @MainActor final class CallSession: ObservableObject, Identifiable`) cung cấp toàn bộ thuộc tính `@Published` để ràng buộc trực tiếp với SwiftUI hoặc Combine.

### Vòng đời trạng thái phiên gọi (`CallSessionState`)

```text
.idle ──▶ .calling (gọi đi) ──▶ .connecting ──▶ .connected ──▶ .ended
 │                                                ▲
 └──▶ .ringing (cuộc gọi đến) ────────────────────┘

  Khi mời thêm người trong cuộc gọi 1-1:
  .connected ──▶ .upgrading ("Đang chuyển sang cuộc gọi nhóm...") ──▶ .escalated ──▶ .ended
```

### Thuộc tính công khai & `@Published`

| Thành phần | Kiểu dữ liệu | Ý nghĩa |
| --- | --- | --- |
| `id` | `String` | Định danh ổn định (`Identifiable`), có thể đọc không cần actor isolation (`nonisolated`). |
| `direction` | `CallDirection` | Hướng cuộc gọi (`.incoming`, `.outgoing`). |
| `callId` | `@Published String` | Mã định danh cuộc gọi từ hệ thống. |
| `state` | `@Published CallSessionState` | Trạng thái phiên: `.idle`, `.calling`, `.ringing`, `.connecting`, `.connected`, `.upgrading`, `.escalated`, `.ended`. |
| `callerName` | `@Published String?` | Tên hiển thị của người gọi / đối phương. |
| `peerUserId` | `@Published String?` | ID thành viên VBot phía đối phương (nếu có). |
| `fromExternalUserId`, `toExternalUserId` | `@Published String?` | External ID hai đầu cuộc gọi. |
| `video` | `@Published Bool` | `true` nếu là cuộc gọi video. |
| `roomName`, `meetingId` | `@Published String?` | Mã/ID phiên Cuộc gọi nhóm sau khi nâng cấp (từ `.upgrading` trở đi). |
| `connectionQuality` | `@Published VBotConnectionQuality` | Chất lượng kết nối (`.excellent`, `.good`, `.poor`, `.lost`, `.unknown`). |
| `isMicEnabled` | `@Published Bool` | Trạng thái bật/tắt micro cục bộ. |
| `isCameraEnabled` | `@Published Bool` | Trạng thái bật/tắt camera cục bộ. |
| `isFrontCamera` | `@Published Bool` | `true` nếu đang dùng camera trước. |
| `isSpeakerEnabled` | `@Published Bool` | `true` nếu đang phát ra loa ngoài. |
| `isScreenShareEnabled` | `@Published Bool` | Trạng thái chia sẻ màn hình (chỉ khả dụng khi đã sang Cuộc gọi nhóm). |
| `shouldPresentGroupCallUi` | `@Published Bool` | Mặc định là `true` khi hiển thị giao diện Cuộc gọi nhóm (chỉ `false` khi vẫn ở chế độ gọi 1-1). Luôn kiểm tra đồng thời với `state == .escalated` (hoặc `meetingRoom != nil`) khi hiển thị giao diện **Cuộc gọi nhóm**, và với `state == .upgrading` khi hiển thị `"Đang chuyển sang cuộc gọi nhóm..."`. |
| `meetingRoom` | `@Published MeetingRoom?` | Khác `nil` khi đã chuyển sang Cuộc gọi nhóm để đọc `remoteParticipants` và thao tác nhóm. |
| `callStartedAt` | `@Published Date?` | Mốc thời gian bắt đầu kết nối để tính thời lượng. |
| `error` | `@Published VBotMeetError?` | Lỗi gần nhất của phiên gọi (nếu có). |

### Phương thức điều khiển

| Phương thức | Mô tả |
| --- | --- |
| `accept() async throws` | Chấp nhận cuộc gọi đến (hoặc lời mời tham gia Cuộc gọi nhóm). |
| `reject(reason: String? = nil) async` | Từ chối cuộc gọi đến. |
| `cancel()` | Hủy cuộc gọi đi trước khi đối phương nghe máy. |
| `hangup() async` | Rời hoặc kết thúc cuộc gọi hiện tại. |
| `endForAll() async` | Kết thúc cuộc gọi cho tất cả người tham gia. |
| `setMicrophoneEnabled(_ enabled: Bool? = nil) async -> Bool` | Bật/tắt micro (truyền `nil` để đảo trạng thái) và trả về trạng thái mới. |
| `setCameraEnabled(_ enabled: Bool? = nil) async -> Bool` | Bật/tắt camera (truyền `nil` để đảo trạng thái) và trả về trạng thái mới. |
| `switchCamera() async throws` | Chuyển camera trước/sau. |
| `setSpeakerEnabled(_ enabled: Bool? = nil) -> Bool` | Bật/tắt loa ngoài (truyền `nil` để đảo trạng thái). |
| `setScreenShareEnabled(_ enabled: Bool) async throws -> Bool` | Bật/tắt chia sẻ màn hình (chỉ áp dụng khi đã sang Cuộc gọi nhóm). |
| `inviteParticipant(userId: String? = nil, externalUserId: String? = nil) throws` | Mời thêm người vào cuộc gọi hiện tại (tự động chuyển sang **Cuộc gọi nhóm**). |
| `addObserver(_ handler: @escaping (CallSessionEvent) -> Void) -> UUID` / `removeObserver(_ id: UUID)` | Đăng ký và hủy lắng nghe sự kiện `CallSessionEvent`. |

::: info Xử lý khi mời thêm người vào cuộc gọi 1-1
Khi đang trong cuộc gọi 1-1 và thêm người bằng `inviteParticipant(...)`, `state` chuyển qua `.upgrading` → `.escalated`, `shouldPresentGroupCallUi` mang giá trị `true` và `meetingRoom` được gán giá trị. Giao diện tự dựng cần giữ thống nhất ngữ cảnh **Cuộc gọi nhóm** (`"Cuộc gọi nhóm"`, `"Đang chuyển sang cuộc gọi nhóm..."`, `"Trong cuộc gọi"`, `"Rời cuộc gọi"`, `"Kết thúc cuộc gọi"`), không sử dụng từ ngữ phòng họp trong luồng này.
:::

## 6. Tham chiếu `MeetingRoom` (Phòng họp & Thành viên nhóm)

`MeetingRoom` (`@available(iOS 15.0, *) @MainActor final class MeetingRoom: ObservableObject`) quản lý Phòng họp hoặc phiên sau khi cuộc gọi 1-1 đã chuyển sang **Cuộc gọi nhóm** (`callSession.meetingRoom`).

### Thuộc tính công khai & `@Published`

| Thành phần | Kiểu dữ liệu | Ý nghĩa |
| --- | --- | --- |
| `meetingId`, `roomName` | `@Published String`, `@Published String?` | Mã định danh và mã/tên phòng của cuộc họp. |
| `meeting` | `@Published Meeting?` | Thông tin chi tiết phiên họp hiện tại. |
| `identity`, `displayName` | `@Published String?` | Định danh và tên hiển thị của bản thân trong phiên. |
| `isConnected` | `@Published Bool` | Đã kết nối hoàn tất vào phiên hay chưa. |
| `isGuest`, `isHost` | `@Published Bool` | Phân biệt khách mời / chủ trì phiên họp. |
| `isChatMuted` | `@Published Bool` | Trạng thái khóa/mở nhắn tin trong phiên. |
| `waitingRoomStatus` | `@Published WaitingRoomStatus` | Trạng thái phòng chờ (`.idle`, `.knocking`, `.admitted`, `.rejected`, `.timeout`, `.cancelled`, `.error`). |
| `remoteParticipants` | `@Published [MeetingParticipantInfo]` | Danh sách thành viên từ xa (`id`, `identity`, `name`, `isLocal`, `isSpeaking`, `isMicEnabled`, `isCameraEnabled`, `isScreenShareEnabled`). |
| `activeSpeakers` | `@Published [MeetingParticipantInfo]` | Danh sách thành viên đang nói. |
| `localConnectionQuality` | `@Published VBotConnectionQuality` | Chất lượng kết nối cục bộ. |
| `isMicEnabled`, `isCameraEnabled`, `isScreenShareEnabled`, `isSpeakerEnabled` | `@Published Bool` | Trạng thái micro, camera, chia sẻ màn hình và loa ngoài cục bộ. |
| `captionLang`, `captionSegments` | `@Published String`, `@Published [RawCaptionSegment]` | Ngôn ngữ phụ đề đang chọn và các đoạn phụ đề thời gian thực. |
| `pendingKnocks` | `@Published [KnockRequest]` | Danh sách yêu cầu xin vào phòng chờ chủ trì duyệt. |
| `chat`, `captions` | `MeetingChatFacade`, `MeetingCaptionsFacade` | Bộ API tin nhắn và phụ đề của phiên. |

### Phương thức điều khiển

| Phương thức | Mô tả |
| --- | --- |
| `setMicrophoneEnabled(_ enabled: Bool) async throws` | Bật/tắt micro cục bộ. |
| `setCameraEnabled(_ enabled: Bool) async throws` | Bật/tắt camera cục bộ. |
| `switchCamera() async throws` | Chuyển camera trước/sau. |
| `setScreenShareEnabled(_ enabled: Bool) async throws` | Bật/tắt chia sẻ màn hình. |
| `availableAudioDevices() -> [MeetingAudioDevice]` / `selectedAudioDevice() -> MeetingAudioDevice?` | Lấy danh sách và thiết bị âm thanh đang phát. |
| `selectAudioDevice(_ device: MeetingAudioDevice)` / `setSpeakerEnabled(_ enabled: Bool)` | Chuyển thiết bị đầu ra âm thanh hoặc bật/tắt loa ngoài. |
| `muteParticipant(identity: String, trackSid: String? = nil, kind: MuteTrackKind? = nil) async throws -> MuteParticipantResponse` | Tắt micro/camera của thành viên khác (dành cho chủ trì). |
| `removeParticipant(identity: String, ban: Bool = false) async throws -> RemoveParticipantResponse` | Mời thành viên ra khỏi phiên (`ban: true` để chặn vào lại). |
| `listKnocks() async throws -> [KnockRequest]` / `admitKnock(_ knockId: String) async throws -> KnockActionResponse` / `rejectKnock(_ knockId: String) async throws -> KnockActionResponse` | Lấy danh sách, duyệt hoặc từ chối người đang đợi ở phòng chờ. |
| `watchHostKnocks(pollInterval: TimeInterval = 5.0) -> @Sendable () -> Void` | Tự động theo dõi phòng chờ (trả về closure dừng theo dõi). |
| `switchCaptionLanguage(_ lang: String) async` / `getVisibleCaptions(lang: String? = nil) -> [RawCaptionSegment]` | Chuyển ngôn ngữ phụ đề và lấy danh sách câu phụ đề đang hiển thị. |
| `disconnect() async` | Rời phiên hiện tại (hoặc dùng `VBotPhone.sharedInstance.leaveMeeting()`). |
| `endMeeting() async throws -> MessageResponse` | Kết thúc phiên cho tất cả mọi người (hoặc dùng `VBotPhone.sharedInstance.endMeetingForAll()`). |
| `addObserver(_ handler: @escaping (MeetingRoomEvent) -> Void) -> UUID` / `removeObserver(_ id: UUID)` | Đăng ký và hủy lắng nghe sự kiện `MeetingRoomEvent`. |

## 7. Ví dụ SwiftUI Coordinator (`@MainActor`)

```swift
import SwiftUI
import VBotPhoneSDK
#if canImport(VBotPhoneMeet)
import VBotPhoneMeet
#endif

@available(iOS 15.0, *)
@MainActor
final class VBotCustomUICoordinator: ObservableObject {
    @Published var callSession: CallSession?
    @Published var meetingRoom: MeetingRoom?
    @Published var ringingIncomingSession: CallSession?

    init() {
        let customUI = VBotPhone.sharedInstance.customUI
        self.callSession = customUI.activeCallSession
        self.meetingRoom = customUI.activeMeetingRoom

        // Các callback này giữ hiệu lực qua nhiều lần disconnect() và setup(with:)
        customUI.onCallSessionChanged = { [weak self] session in
            self?.callSession = session
            if session == nil || session?.state != .ringing {
                self?.ringingIncomingSession = nil
            }
        }

        customUI.onIncomingCallSession = { [weak self] session in
            self?.ringingIncomingSession = session
        }

        customUI.onMeetingRoomChanged = { [weak self] room in
            self?.meetingRoom = room
        }
    }
}

@available(iOS 15.0, *)
struct CustomCallView: View {
    @ObservedObject var session: CallSession

    var body: some View {
        VStack(spacing: 16) {
            Text(titleText)
                .font(.headline)

            if let groupRoom = session.meetingRoom, session.shouldPresentGroupCallUi {
                CustomGroupParticipantsLabel(groupRoom: groupRoom)
            }

            if session.state == .ringing {
                HStack(spacing: 16) {
                    Button("Trả lời") {
                        Task { try? await session.accept() }
                    }
                    Button("Từ chối", role: .destructive) {
                        Task { await session.reject() }
                    }
                }
            } else {
                HStack(spacing: 16) {
                    Button(session.isMicEnabled ? "Tắt mic" : "Bật mic") {
                        Task { _ = await session.setMicrophoneEnabled(!session.isMicEnabled) }
                    }
                    Button("Kết thúc cuộc gọi", role: .destructive) {
                        Task { await session.hangup() }
                    }
                }
            }
        }
        .padding()
    }

    private var titleText: String {
        if session.state == .upgrading && session.shouldPresentGroupCallUi {
            return "Đang chuyển sang cuộc gọi nhóm..."
        }
        if (session.state == .escalated || session.meetingRoom != nil) && session.shouldPresentGroupCallUi {
            return "Cuộc gọi nhóm"
        }
        return session.callerName ?? "Cuộc gọi"
    }
}

@available(iOS 15.0, *)
private struct CustomGroupParticipantsLabel: View {
    @ObservedObject var groupRoom: MeetingRoom

    var body: some View {
        Text("Đang tham gia: \(groupRoom.remoteParticipants.count) người khác")
            .font(.subheadline)
    }
}
```

## Tài liệu liên quan

- [Cài đặt SDK](/v2-beta/ios-sdk/cau-hinh-sdk) - Cài đặt `VBotPhoneMeetSDK` (SwiftPM) hoặc `VBotPhoneSDK/Meet` (CocoaPods)
- [Cuộc gọi](/v2-beta/ios-sdk/cuoc-goi) - API `VBotPhone.sharedInstance` & `VBotPhoneDelegate` cho cuộc gọi tổng đài, 1-1 và Cuộc gọi nhóm
- [Phòng họp trực tuyến](/v2-beta/ios-sdk/phong-hop) - API `createMeeting`, `joinMeeting` và `joinAsGuest`
- [Thông báo đẩy](/v2-beta/ios-sdk/push-notification) - Cấu hình VoIP Push và APNs cho cuộc gọi đến khi tắt UI mặc định
- [Mã lỗi & Enum](/v2-beta/ios-sdk/ma-loi) - Danh sách mã lỗi và trạng thái phiên gọi
