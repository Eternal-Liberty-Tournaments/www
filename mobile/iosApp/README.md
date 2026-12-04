# iosApp

The Xcode project isn't checked in yet — Xcode project files are best generated, not hand-written.

## One-time setup (on a Mac)
1. Go to https://kmp.jetbrains.com, create a project with **Android + iOS (Compose Multiplatform shared UI)**, and download it.
2. Copy its `iosApp/` folder into `mobile/iosApp/` (replace this README, or keep it alongside).
3. In Xcode, open `mobile/iosApp/iosApp.xcodeproj` and check the build phase script: it must `cd` to the repo root
   and run `./gradlew :mobile:composeApp:embedAndSignAppleFrameworkForXcode` (the generated template uses `:composeApp`).
4. In `ContentView.swift`, make sure it calls our entry point:

```swift
import SwiftUI
import ComposeApp

struct ComposeView: UIViewControllerRepresentable {
    func makeUIViewController(context: Context) -> UIViewController {
        MainViewControllerKt.MainViewController()
    }
    func updateUIViewController(_ uiViewController: UIViewController, context: Context) {}
}

struct ContentView: View {
    var body: some View {
        ComposeView().ignoresSafeArea()
    }
}
```

5. Set the bundle ID to `com.eternalliberty.app` and your Apple team under Signing & Capabilities.
6. Add **Push Notifications** capability and `GoogleService-Info.plist` when you wire up FCM (don't commit the plist).
