---
outline: deep
---

# Push Notifications

Guide to setting up VoIP Push Notifications to wake your app and receive incoming calls on the VBot iOS SDK (`1.x`).

## Overview of Steps

1. Enable VoIP and Push Notifications in Xcode (for PushKit handling code, see [Initialization & Connection](/en/ios-sdk/initialization)).
2. Create a VoIP certificate in Apple Developer and export `cert.pem` / `key.pem`.
3. Upload the certificate to the VBot.vn admin portal.

## 1. Enable VoIP in Your Xcode Project

1. Select <span class="highlight-text">Xcode Project</span> → <span class="highlight-text">Signing & Capabilities</span>.
2. Add <span class="highlight-text">Background Modes</span> and <span class="highlight-text">Push Notifications</span>.
3. Under **Background Modes**, check **Audio, AirPlay, and Picture in Picture** | **Voice over IP** | **Background Fetch** | **Remote Notifications**.

![ios1](/iOSSDK/ios1.png)

4. Open `Info.plist` and add the microphone permission key:

```xml
<key>NSMicrophoneUsageDescription</key>
<string>Microphone access is necessary to be able to make calls.</string>
```

## 2. Create a VoIP Certificate

### Step A: Generate a CSR File

1. Open the <span class="highlight-text">Keychain Access</span> app on macOS.
2. From the menu bar, choose <span class="highlight-text">Keychain Access</span> → <span class="highlight-text">Certificate Assistant</span> → <span class="highlight-text">Request a Certificate From a Certificate Authority</span>.

![ios2](/iOSSDK/ios2.png)

3. Enter a filename (for example, `demo_sdk.certSigningRequest`) → select <span class="highlight-text">Saved to disk</span> → <span class="highlight-text">Save</span>.

### Step B: Create and Export Certificate Files (`.pem`)

1. Go to <span class="highlight-text">Certificates, Identifiers & Profiles - Apple Developer</span> → <span class="highlight-text">Create a New Certificate</span> → select <span class="highlight-text">VoIP Services Certificate</span> → <span class="highlight-text">Continue</span>.

![ios3](/iOSSDK/ios3.png)

2. Select the <span class="highlight-text">App ID</span> of your Xcode project → <span class="highlight-text">Continue</span>.

![ios4](/iOSSDK/ios4.png)

3. Upload the **CSR** file you created from Keychain → select <span class="highlight-text">Continue</span>.

![ios5](/iOSSDK/ios5.png)

4. Click <span class="highlight-text">Download</span>.

![ios6](/iOSSDK/ios6.png)

5. Open the downloaded `.cer` file to add it to your Keychain, then export the certificate in <span class="highlight-text">.p12</span> format from **Keychain Access**.

![ios7](/iOSSDK/ios7.png)

6. Open **Terminal** in the folder containing the `.p12` file (for example, `cred.p12`) and run the following two commands to extract `cert.pem` and `key.pem`:

```bash
# Export the certificate key file (cert.pem)
openssl pkcs12 -in cred.p12 -nokeys -out cert.pem -nodes

# Export the private key file (key.pem)
openssl pkcs12 -in cred.p12 -nocerts -out key.pem -nodes
```

7. Open `cert.pem` and `key.pem` in a text editor and remove any metadata lines outside the `-----BEGIN CERTIFICATE----- ... -----END CERTIFICATE-----` and `-----BEGIN RSA PRIVATE KEY----- ... -----END RSA PRIVATE KEY-----` blocks:

**cert.pem**

```text
-----BEGIN CERTIFICATE-----
ZXJ0aWZpY2F0aW9uIEF1dGhvcmrlgLb1tsHGn6pzNzANBgkqhkiG9w0BAQsFADB1
...
vo+A0PVuYKzbkqF6QK6mMqeIptAn8HM28R8ImNyBID=
-----END CERTIFICATE-----
```

**key.pem**

```text
-----BEGIN RSA PRIVATE KEY-----
ZXJ0aWZpY2F0aW9uIEF1dGhvcmrlgLb1tsHGn6pzNzANBgkqhkiG9w0BAQsFADB1
...
vo+A0PVuYKzbkqF6QK6mMqeIptAn8HM28R8ImNyBID=
-----END RSA PRIVATE KEY-----
```

## 3. Configure the Certificate on VBot.vn

1. Sign in to the VBot.vn admin portal.
2. Select <span class="highlight-text">Group Settings</span> → <span class="highlight-text">SDK Mobile Push</span> → <span class="highlight-text">Add New</span>.
3. Choose the `APN Push Credential (iOS)` type, enter your Bundle ID, paste the contents of `cert.pem` and `key.pem` as shown below, and click <span class="highlight-text">Save</span>.

![ios8](/iOSSDK/ios8.png)

---

**See also:**
- [Initialization & Connection](/en/ios-sdk/initialization) - Configure `PKPushRegistry` and pass `pushkitToken` in `connect`
- [Calls](/en/ios-sdk/calls) - Make outgoing calls and listen to `VBotPhoneDelegate` events
