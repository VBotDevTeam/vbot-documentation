---
outline: deep
---

# Tham chiếu API & Components

> **Beta · Staging:** Áp dụng cho `@vbot-meet/core`, `@vbot-meet/ui` và CDN bundle `0.1.1` trên môi trường `environment: 'staging'`.

## 1. `VBotMeetClient` (`@vbot-meet/core`)

### Khởi tạo & Môi trường

| Cấu hình (`VBotMeetClientConfig`) | Kiểu | Mô tả |
| --- | --- | --- |
| `environment` | `'production' \| 'staging' \| { custom: string }` | Chọn `'staging'` (`https://meet-sandbox.vbot.vn`) cho Beta |
| `baseUrl` | `string?` | URL API tùy chỉnh thay thế `environment` |
| `tokenProvider` | `() => Promise<string \| SdkSession>` | Hàm trả về `accessToken` (và tùy chọn `expiresAt` / `expiredAt` dạng Unix ms) |
| `session` / `token` | `SdkSession \| string?` | Token khởi tạo ban đầu (tùy chọn nếu đã có `tokenProvider`) |
| `refreshBufferMs` | `number?` | Thời gian làm mới token trước khi hết hạn (mặc định `60000` ms) |

### Phương thức & Module gắn sẵn

| Thành phần | Mô tả |
| --- | --- |
| `bootstrap(options?)` | Tải cấu hình SDK theo tổ chức |
| `createAndJoin(createOptions?, joinOptions?, roomOptions?)` | Tạo phòng họp mới và vào thẳng phòng (tiêu đề trống mặc định `'Cuộc họp mới'`) |
| `join(meetingIdOrCode, options?, roomOptions?)` | Tham gia phòng họp bằng ID hoặc mã phòng |
| `joinAsGuest(meetingCode, options, roomOptions?)` | Tham gia phòng họp với tư cách khách (`{ displayName }`, không cần đăng nhập) |
| `createCallManager(options?)` | Tạo thêm instance `CallManager` độc lập nếu cần |
| `destroy()` | Đóng toàn bộ kết nối và giải phóng tài nguyên của client |
| Modules công khai | `auth`, `callManager`, `meetings`, `calls`, `guest`, `chat`, `waitingRoom`, `recordings`, `captions`, `breakout` |

## 2. `CallManager` & `CallSession` (Gọi 1-1 & Cuộc gọi nhóm)

### Phương thức trên `client.callManager`

| Phương thức | Mô tả |
| --- | --- |
| `connectSignaling({ waitForRegistered?: boolean })` | Kết nối kênh nhận và thực hiện cuộc gọi |
| `disconnectSignaling()` | Ngắt kết nối kênh cuộc gọi |
| `callUser({ userId?, externalUserId?, callerName?, video? })` | Thực hiện cuộc gọi 1-1 (`Promise<CallSession>`) |
| `takeover(callId)` | Nhận tiếp cuộc gọi đang diễn ra từ thiết bị khác |
| `getSession(callId)` | Lấy phiên `CallSession` theo `callId` |
| `registerPushSubscription(options?)` / `unregisterPushSubscription(options?)` | Đăng ký hoặc hủy Web Push cho cuộc gọi đến |
| `consumeLaunchCallAction(url?)` | Xử lý hành động trả lời/từ chối khi trang mở từ thông báo Web Push |
| `handlePushPayload(payload)` | Đưa payload thông báo đẩy vào `CallManager` xử lý |

Sự kiện trên `callManager.on(event, listener)`: `signalingStateChanged`, `registered`, `incomingCall`, `activeCallOnOtherDevice`, `sessionChanged`, `missedCall`, `callCancelled`, `inviteFailed`, `error`.

### Thuộc tính & Thao tác trên `CallSession`

- **Trạng thái (`session.state`):** `'idle'` · `'calling'` · `'ringing'` · `'connecting'` · `'connected'` · `'upgrading'` · `'escalated'` · `'ended'`
- **Nhận / Từ chối / Kết thúc:** `preaccept()`, `accept()`, `reject(reason?)`, `cancel()`, `hangup()`, `endForAll()`, `takeover()`
- **Mời vào Cuộc gọi nhóm:** `inviteParticipant(target)` (`{ userId?, externalUserId? }` hoặc chuỗi ID)
- **Điều khiển thiết bị:** `setMicrophoneEnabled(enabled?)`, `setCameraEnabled(enabled?)`, `setScreenShareEnabled(enabled?)`, `switchMic(deviceId)`, `switchCamera(deviceId)`, `switchAudioOutput(deviceId)`, `switchSpeaker(deviceId)`
- **Sự kiện (`session.on`):** `stateChanged`, `modeChanged`, `ended`, `localStreamChanged`, `remoteStreamChanged`, `connectionQualityChanged`, `mediaStateChanged`, `devicesChanged`, `escalating`, `escalated`, `presentationChanged`, `inviteFailed`, `error`

## 3. `MeetingRoom` (Phòng họp trực tuyến)

- **Thuộc tính chính:** `meeting`, `meetingId`, `roomName`, `identity`, `isGuest`, `isHost`, `isConnecting`, `isConnected`, `connectionState`, `localConnectionQuality`, `waitingRoomStatus`, `remoteParticipants`, `activeSpeakers`, `isMicEnabled`, `isCameraEnabled`, `isScreenSharing`, `captionLang`, `captionSegments`, `chatMessages`, `pendingKnocks`
- **Thao tác chính:** `setMicrophoneEnabled(enabled, opts?)`, `setCameraEnabled(enabled, opts?)`, `switchCamera(deviceId?)`, `setScreenShareEnabled(enabled)`, `listDevices()`, `switchAudioInput(deviceId)`, `switchAudioOutput(deviceId)`, `muteParticipant(...)`, `removeParticipant(identity, ban?)`, `endMeeting()`, `listKnocks()`, `disconnect()`
- **Sự kiện (`room.on`):** `connectionStateChanged`, `connectionQualityChanged`, `connected`, `disconnected`, `waitingRoomStateChanged`, `participantConnected`, `participantDisconnected`, `participantsChanged`, `activeSpeakersChanged`, `chatMessage`, `captionSegment`, `captionsChanged`, `knockReceived`, `knocksChanged`, `mediaError`, `error`

## 4. Web Components (`@vbot-meet/ui`) & React (`@vbot-meet/ui/react`)

| Custom Element | React Wrapper | Thuộc tính / Props chính | Sự kiện DOM (`addEventListener`) |
| --- | --- | --- | --- |
| `<vbot-call-overlay>` | `VBotCallOverlay` | `.client`, `.manager`, `.session`, `.labels`, `speaker-device-id`, `show-invite-control`, `show-chat`, `show-captions`, `show-participants`, `show-waiting-room`, `is-host` | `vbot-accept`, `vbot-reject`, `vbot-hangup`, `vbot-escalated`, `vbot-invite`, `vbot-speaker-change`, `vbot-error` |
| `<vbot-prejoin>` | `VBotPreJoin` | `meeting-title`, `meeting-code`, `display-name`, `is-guest`, `allow-guest-toggle`, `mic-enabled`, `camera-enabled`, `waiting-room-state`, `is-joining`, `error-message`, `.labels` | `vbot-join`, `vbot-cancel-wait`, `vbot-error` |
| `<vbot-meet-room>` | `VBotMeetRoom` | `.room`, `.client`, `.labels`, `meeting-title`, `meeting-code`, `meeting-id`, `display-name`, `is-guest`, `auto-join`, `is-host`, `presentation`, `started-at`, `show-invite`, `show-pre-join`, `show-chat`, `show-captions`, `show-participants`, `show-waiting-room` | `vbot-leave`, `vbot-end`, `vbot-open-invite`, `vbot-speaker-change`, `vbot-participant-mute`, `vbot-participant-remove`, `vbot-knock-admit`, `vbot-knock-reject`, `vbot-chat-send`, `vbot-error` |
| `<vbot-video-tile>` | `VBotVideoTile` | `.videoTrack`, `.audioTrack`, `.stream`, `participant-name`, `identity`, `is-local`, `is-screen`, `is-muted`, `is-camera-off`, `is-speaking`, `suppress-audio`, `is-host`, `compact`, `speaker-device-id` | `vbot-speaker-change` |

## 5. Mã lỗi (`VBotMeetError`)

Mọi lỗi phát sinh từ `@vbot-meet/core` là instance của `VBotMeetError` với các thuộc tính `code`, `message`, `status?`, `waitingRoom?`, `requiresAuth?`:

| Nhóm | Mã lỗi (`error.code`) | Ý nghĩa |
| --- | --- | --- |
| **Xác thực & Quyền** | `AUTH_REQUIRED`, `TOKEN_EXPIRED`, `TOKEN_REFRESH_FAILED`, `UNAUTHORIZED`, `FORBIDDEN`, `SECRET_KEY_FORBIDDEN`, `DIRECTORY_DISABLED` | Thiếu hoặc hết hạn `accessToken`, không có quyền thực hiện thao tác, hoặc nhúng nhầm key không hợp lệ |
| **Phòng chờ** | `WAITING_ROOM_REQUIRED`, `WAITING_ROOM_REJECTED`, `WAITING_ROOM_TIMEOUT` | Cần chủ phòng duyệt, bị từ chối hoặc hết thời gian chờ duyệt |
| **Thiết bị & Kết nối** | `MEDIA_ERROR`, `NETWORK_ERROR`, `SIGNALING_ERROR` | Không truy cập được micro/camera hoặc gián đoạn mạng/kết nối |
| **Nghiệp vụ & Dữ liệu** | `BAD_REQUEST`, `NOT_FOUND`, `CONFLICT`, `RATE_LIMITED`, `INVALID_STATE`, `ABORTED`, `SERVER_ERROR`, `DECODING_ERROR`, `UNKNOWN_ERROR` | Tham số không hợp lệ, không tìm thấy phòng/người dùng, xung đột phiên, thao tác bị hủy hoặc lỗi hệ thống |
