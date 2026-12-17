---
outline: deep
---

# iOS SDK Installation

Guide to adding the **VBot iOS SDK (`1.x` Production)** to your iOS project via CocoaPods and preparing a member authentication token.

> If you need to integrate 1-on-1 voice/video calls, Group Calls, or online meetings (Beta on Staging), see [SDK v2.0 Beta](/en/v2-beta/overview).

## 1. Install via CocoaPods

Add `VBotPhoneSDKiOS-Public` to your project's `Podfile` (requires iOS `13.5+`):

```ruby
platform :ios, '13.5'

target 'Runner' do
  use_frameworks! :linkage => :static

  pod 'VBotPhoneSDKiOS-Public', :git => 'https://github.com/VBotDevTeam/VBotPhoneSDKiOS-Public.git', :tag => '1.1.11'

  target 'RunnerTests' do
    inherit! :search_paths
    # Pods for testing
  end
end

post_install do |installer|
  installer.pods_project.targets.each do |target|
    target.build_configurations.each do |config|
      # Required for the SDK to remain compatible with newer Swift versions
      config.build_settings['BUILD_LIBRARY_FOR_DISTRIBUTION'] = 'YES'
    end
  end
end
```

Then run the installation command:

```bash
pod install
```

> **Note:** Setting `config.build_settings['BUILD_LIBRARY_FOR_DISTRIBUTION'] = 'YES'` is **required** for `VBotPhoneSDK` to work reliably with newer Swift versions.

## 2. Obtain an SDK Member Token

When calling `connect(...)`, your app must pass the member's authentication token. Depending on your integration stage, obtain the token in one of two ways:

- **Production partner integration:** Your backend calls the VBot server API to automatically provision tokens for each agent as described in [Backend Provisioning Guide](/en/web/backend-provisioning).
- **Quick testing from the admin portal:** Open the VBot admin portal → **Group Settings** → **Members** → **Get SDK Token** and copy a test token string.

![sdk2](/iOSSDK/sdk2.png)

![sdk3](/iOSSDK/sdk3.png)

---

**Next steps:**
- [Initialization & Connection](/en/ios-sdk/initialization) - Configure Xcode, `Info.plist`, `VBotConfig`, `connect`, and VoIP Push
- [Push Notifications](/en/ios-sdk/push-notification) - Create a VoIP certificate in Apple Developer and upload it to VBot.vn
