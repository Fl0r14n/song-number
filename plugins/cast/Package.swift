// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "CastPlugin",
    platforms: [.iOS(.v16)],
    products: [
        .library(
            name: "CastPlugin",
            targets: ["CastPlugin"])
    ],
    dependencies: [
        .package(url: "https://github.com/ionic-team/capacitor.git", from: "9.0.0"),
        .package(url: "https://github.com/googlecast/google-cast-ios-sdk", from: "4.8.6")
    ],
    targets: [
        .target(
            name: "CastPlugin",
            dependencies: [
                .product(name: "Capacitor", package: "capacitor"),
                // the static one comes without the resources of the device picker
                .product(name: "GoogleCastDynamic", package: "google-cast-ios-sdk")
            ],
            path: "ios/Sources/CastPlugin")
    ]
)
