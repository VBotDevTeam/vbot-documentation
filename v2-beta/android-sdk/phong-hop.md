---
outline: deep
---

# Phòng họp trực tuyến

> **Beta · Staging:** Áp dụng cho Android SDK `2.0.0` trên môi trường `VBotEnvironment.STAGING`. Yêu cầu sử dụng gói `VBotPhoneSDKAndroid-Meet:2.0.0` và `enableMeet = true`.

Các thao tác tạo phòng, tham gia phòng họp bằng mã, tham gia với tư cách khách và rời/đóng phòng được gọi trực tiếp trên `VBotClient`. Nếu ứng dụng chỉ cài `VBotPhoneSDKAndroid-Public` hoặc đặt `enableMeet = false`, mọi hàm phòng họp trả về lỗi `VBotEndCallReason.featureUnavailable` (`2045`).

Nếu đang có một cuộc gọi hoặc phòng họp khác hoạt động, SDK trả ngay lỗi `VBotEndCallReason.anotherCallInProgress` (`2011`).

## 1. Tạo, tham gia & kết thúc phòng họp

::: code-group

```kotlin [Kotlin (Coroutine)]
lifecycleScope.launch {
    try {
        // 1. Tạo phòng họp mới và nhận mã phòng roomCode
        val roomCode: String = client.createMeetingAwait(
            context = this@MainActivity,
            options = VBotMeetingOptions(
                title = "Họp định kỳ",
                waitingRoomEnabled = false,
                displayName = "Nguyễn Văn A",
                micEnabled = true,
                cameraEnabled = true,
                showPreJoin = false,
                presentUI = null
            )
        )

        // 2. Tham gia phòng họp bằng mã (hỗ trợ màn hình xem trước nếu showPreJoin = true)
        client.joinMeetingAwait(
            context = this@MainActivity,
            code = roomCode,
            options = VBotMeetingOptions(showPreJoin = true)
        )

        // 3. Tham gia tư cách khách không cần đăng nhập (hoạt động cả trước connect() hoặc sau disconnect())
        client.joinAsGuestAwait(
            context = this@MainActivity,
            code = roomCode,
            displayName = "Khách mời",
            options = VBotGuestOptions(
                micEnabled = true,
                cameraEnabled = true,
                showPreJoin = false,
                presentUI = null
            )
        )

        // 4. Rời phòng họp (chỉ riêng mình)
        client.leaveMeetingAwait()

        // 5. Hoặc kết thúc phòng cho tất cả mọi người (chỉ chủ phòng; trả lỗi 403 nếu không có quyền)
        // client.endMeetingForAllAwait()
    } catch (e: VBotException) {
        // e.error.code / e.error.message
    }
}
```

```java [Java]
VBotMeetingOptions meetingOpts = VBotMeetingOptions.builder()
        .title("Họp dự án")
        .waitingRoomEnabled(false)
        .displayName("Chủ phòng")
        .micEnabled(true)
        .cameraEnabled(true)
        .showPreJoin(true)
        .presentUI(true)
        .build();

client.createMeeting(this, meetingOpts, (roomCode, error) -> {
    if (error == null && roomCode != null) {
        // Đã tạo phòng thành công với mã roomCode
    }
});

client.joinMeeting(this, "ROOM-CODE", meetingOpts, (res, error) -> {
    if (error != null) {
        int code = error.getCode();
    }
});

VBotGuestOptions guestOpts = VBotGuestOptions.builder()
        .micEnabled(true)
        .cameraEnabled(true)
        .showPreJoin(false)
        .presentUI(true)
        .build();

client.joinAsGuest(this, "ROOM-CODE", "Khách mời", guestOpts, (res, error) -> { });

// Rời phòng (riêng mình) hoặc kết thúc phòng cho tất cả (chủ phòng)
client.leaveMeeting();
// client.endMeetingForAll((res, error) -> { /* 403 nếu không phải chủ phòng */ });
```

:::

> Trong khi phòng họp đang diễn ra, các hàm điều khiển âm thanh chung trên `VBotClient` như `setMuted(...)`, `isMuted()`, `setSpeakerEnabled(...)`, `isSpeakerOn()`, `hasActiveCall()` và `openActiveCallUI(activity)` đều hoạt động bình thường. Riêng `getDuration()` trả về `null` ở phòng họp.

## 2. Tham số `VBotMeetingOptions` & `VBotGuestOptions`

| Lớp | Tham số | Kiểu | Mặc định | Mô tả |
| --- | --- | --- | --- | --- |
| `VBotMeetingOptions` | `title` | `String?` | `null` | Tiêu đề phòng họp (khi tạo phòng) |
| | `waitingRoomEnabled` | `Boolean` | `false` | Bật phòng chờ duyệt trước khi vào phòng |
| | `displayName` | `String?` | `null` | Tên hiển thị trong phòng họp |
| | `micEnabled` | `Boolean` | `true` | Bật micro khi vào phòng |
| | `cameraEnabled` | `Boolean` | `true` | Bật camera khi vào phòng |
| | `showPreJoin` | `Boolean` | `false` | Hiển thị màn hình xem trước thiết bị trước khi vào phòng |
| | `presentUI` | `Boolean?` | `null` | `null`: dùng theo `!VBotConfig.useCustomUI`; `true`/`false`: ghi đè cho phiên này |
| `VBotGuestOptions` | `micEnabled` | `Boolean` | `true` | Bật micro khi vào phòng |
| | `cameraEnabled` | `Boolean` | `true` | Bật camera khi vào phòng |
| | `showPreJoin` | `Boolean` | `false` | Hiển thị màn hình xem trước thiết bị trước khi vào phòng |
| | `presentUI` | `Boolean?` | `null` | `null`: dùng theo `!VBotConfig.useCustomUI`; `true`/`false`: ghi đè cho phiên này |

::: tip Thời điểm hoàn tất khi `showPreJoin = true` và quyền `endMeetingForAll`
- **`createMeeting`**: SDK tạo phòng trên máy chủ và trả về `roomCode` ngay khi mở màn hình xem trước (hoặc ngay khi khởi tạo xong ở chế độ `useCustomUI = true` / `presentUI = false`) để người tạo có sẵn mã chia sẻ. Nếu người dùng bấm hủy trên màn hình xem trước, SDK đóng màn hình và phát `onMeetingLeft(roomCode, VBotEndCallReason.callerCanceled, null)`.
- **`joinMeeting` và `joinAsGuest`**: chỉ kích hoạt completion sau khi tham gia phòng thành công (hoặc trả lỗi `VBotEndCallReason.callerCanceled` / `487` nếu người dùng hủy trên màn hình xem trước).
- **`endMeetingForAll`**: nếu người gọi không phải chủ phòng hoặc máy chủ từ chối, SDK giữ nguyên phòng và trả lỗi `403` (`VBotEndCallReason.forbidden`).
:::

## 3. Lắng nghe sự kiện Phòng họp (`ClientListener`)

Các callback phòng họp trên `ClientListener` **chỉ** kích hoạt khi ứng dụng chủ động đi vào luồng Phòng họp (`createMeeting`, `joinMeeting`, `joinAsGuest`):

::: code-group

```kotlin [Kotlin]
private val meetingListener = object : ClientListener() {
    // Tham gia phòng họp thành công
    override fun onMeetingJoined(roomCode: String, isHost: Boolean) {}

    // Rời phòng họp (chỉ phát cho luồng Phòng họp)
    override fun onMeetingLeft(roomCode: String, reason: VBotEndCallReason, error: VBotError?) {}

    // Chủ phòng đã kết thúc phòng họp cho tất cả người tham gia
    override fun onMeetingEndedForAll(roomCode: String) {}

    // Người dùng thu nhỏ màn hình phòng họp mặc định
    override fun onActiveUiDismissed() {
        // Gọi client.openActiveCallUI(activity) để mở lại màn hình phòng họp
    }

    override fun onErrorCode(code: Int, message: String) {}
}

client.addListener(meetingListener)
```

```java [Java]
private final ClientListener meetingListener = new ClientListener() {
    @Override
    public void onMeetingJoined(@NonNull String roomCode, boolean isHost) {}

    @Override
    public void onMeetingLeft(@NonNull String roomCode, @NonNull VBotEndCallReason reason, @Nullable VBotError error) {}

    @Override
    public void onMeetingEndedForAll(@NonNull String roomCode) {}

    @Override
    public void onActiveUiDismissed() {}

    @Override
    public void onErrorCode(int code, @NonNull String message) {}
};

client.addListener(meetingListener);
```

:::

## Xem thêm

- [Cuộc gọi](/v2-beta/android-sdk/cuoc-goi) - Gọi thoại tổng đài, gọi thoại/video 1-1 & Cuộc gọi nhóm
- [Tùy biến giao diện](/v2-beta/android-sdk/custom-ui) - Tự dựng giao diện phòng họp với `MeetingRoom` (chat, phụ đề, duyệt phòng chờ)
- [Mã lỗi & Enum](/v2-beta/android-sdk/ma-loi) - Danh sách mã lỗi phòng họp (`2045`–`2052`)
