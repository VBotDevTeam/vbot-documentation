---
outline: deep
---

# Online Meetings

> **Beta · Staging:** Applies to Android SDK `2.0.0` on the `VBotEnvironment.STAGING` environment. Requires `VBotPhoneSDKAndroid-Meet:2.0.0` and `enableMeet = true`.

Creating a meeting room, joining by code, joining as a guest, and leaving or ending a meeting are called directly on `VBotClient`. If the app only installs `VBotPhoneSDKAndroid-Public` or sets `enableMeet = false`, all meeting methods return `VBotEndCallReason.featureUnavailable` (`2045`).

If another call or meeting is already active, the SDK immediately returns `VBotEndCallReason.anotherCallInProgress` (`2011`).

## 1. Create, Join & End a Meeting

::: code-group

```kotlin [Kotlin (Coroutine)]
lifecycleScope.launch {
    try {
        // 1. Create a new meeting room and receive roomCode
        val roomCode: String = client.createMeetingAwait(
            context = this@MainActivity,
            options = VBotMeetingOptions(
                title = "Weekly Sync",
                waitingRoomEnabled = false,
                displayName = "Alex Nguyen",
                micEnabled = true,
                cameraEnabled = true,
                showPreJoin = false,
                presentUI = null
            )
        )

        // 2. Join a meeting room by code (supports pre-join preview screen if showPreJoin = true)
        client.joinMeetingAwait(
            context = this@MainActivity,
            code = roomCode,
            options = VBotMeetingOptions(showPreJoin = true)
        )

        // 3. Join as a guest without signing in (works even before connect() or after disconnect())
        client.joinAsGuestAwait(
            context = this@MainActivity,
            code = roomCode,
            displayName = "Guest User",
            options = VBotGuestOptions(
                micEnabled = true,
                cameraEnabled = true,
                showPreJoin = false,
                presentUI = null
            )
        )

        // 4. Leave the meeting room (for yourself only)
        client.leaveMeetingAwait()

        // 5. Or end the meeting for all participants (host only; returns 403 if unauthorized)
        // client.endMeetingForAllAwait()
    } catch (e: VBotException) {
        // e.error.code / e.error.message
    }
}
```

```java [Java]
VBotMeetingOptions meetingOpts = VBotMeetingOptions.builder()
        .title("Project Sync")
        .waitingRoomEnabled(false)
        .displayName("Meeting Host")
        .micEnabled(true)
        .cameraEnabled(true)
        .showPreJoin(true)
        .presentUI(true)
        .build();

client.createMeeting(this, meetingOpts, (roomCode, error) -> {
    if (error == null && roomCode != null) {
        // Room created successfully with roomCode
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

client.joinAsGuest(this, "ROOM-CODE", "Guest User", guestOpts, (res, error) -> { });

// Leave the meeting (yourself only) or end for everyone (host only)
client.leaveMeeting();
// client.endMeetingForAll((res, error) -> { /* 403 if not host */ });
```

:::

> While a meeting is in progress, shared audio and session controls on `VBotClient` (such as `setMuted(...)`, `isMuted()`, `setSpeakerEnabled(...)`, `isSpeakerOn()`, `hasActiveCall()`, and `openActiveCallUI(activity)`) work normally. `getDuration()` returns `null` during meetings.

## 2. `VBotMeetingOptions` & `VBotGuestOptions` Parameters

| Class | Parameter | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `VBotMeetingOptions` | `title` | `String?` | `null` | Meeting room title (when creating a room) |
| | `waitingRoomEnabled` | `Boolean` | `false` | Enables the waiting room for host approval before entry |
| | `displayName` | `String?` | `null` | Display name shown in the meeting room |
| | `micEnabled` | `Boolean` | `true` | Enables microphone upon joining |
| | `cameraEnabled` | `Boolean` | `true` | Enables camera upon joining |
| | `showPreJoin` | `Boolean` | `false` | Shows the device preview screen before joining the room |
| | `presentUI` | `Boolean?` | `null` | `null`: follows `!VBotConfig.useCustomUI`; `true`/`false`: overrides for this session |
| `VBotGuestOptions` | `micEnabled` | `Boolean` | `true` | Enables microphone upon joining |
| | `cameraEnabled` | `Boolean` | `true` | Enables camera upon joining |
| | `showPreJoin` | `Boolean` | `false` | Shows the device preview screen before joining the room |
| | `presentUI` | `Boolean?` | `null` | `null`: follows `!VBotConfig.useCustomUI`; `true`/`false`: overrides for this session |

::: tip Completion Timing with `showPreJoin = true` and `endMeetingForAll` Permissions
- **`createMeeting`**: The SDK creates the room on the server and returns `roomCode` as soon as the pre-join screen opens (or immediately upon initialization when `useCustomUI = true` / `presentUI = false`) so the creator has the code ready to share. If the user taps cancel on the pre-join screen, the SDK closes the screen and emits `onMeetingLeft(roomCode, VBotEndCallReason.callerCanceled, null)`.
- **`joinMeeting` and `joinAsGuest`**: trigger completion only after successfully joining the room (or return `VBotEndCallReason.callerCanceled` / `487` if the user cancels on the pre-join screen).
- **`endMeetingForAll`**: if the caller is not the host or the server rejects the request, the SDK keeps the room open and returns `403` (`VBotEndCallReason.forbidden`).
:::

## 3. Listening for Meeting Events (`ClientListener`)

The meeting callbacks on `ClientListener` **only** fire when the app explicitly enters an Online Meeting flow (`createMeeting`, `joinMeeting`, `joinAsGuest`):

::: code-group

```kotlin [Kotlin]
private val meetingListener = object : ClientListener() {
    // Successfully joined the meeting room
    override fun onMeetingJoined(roomCode: String, isHost: Boolean) {}

    // Left the meeting room (only emitted for Online Meeting flows)
    override fun onMeetingLeft(roomCode: String, reason: VBotEndCallReason, error: VBotError?) {}

    // The host ended the meeting room for all participants
    override fun onMeetingEndedForAll(roomCode: String) {}

    // User minimized the built-in meeting screen
    override fun onActiveUiDismissed() {
        // Call client.openActiveCallUI(activity) to reopen the meeting screen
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

## See Also

- [Calls](/en/v2-beta/android-sdk/calls) - Contact center voice calls, 1-on-1 voice/video calls & Group Calls
- [Custom UI](/en/v2-beta/android-sdk/custom-ui) - Build a custom meeting screen with `MeetingRoom` (chat, captions, waiting room approval)
- [Error Codes & Enums](/en/v2-beta/android-sdk/error-codes) - Meeting error codes (`2045`–`2052`)
