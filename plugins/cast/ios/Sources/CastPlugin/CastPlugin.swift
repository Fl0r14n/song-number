import Capacitor
import GoogleCast
import UIKit

/// The Cast SDK owns the session, and this passes on what it reports. It suspends the session while the app is in the background
/// and resumes it afterwards on its own, so unlike on Android nothing has to be done for that here.
@objc(CastPlugin)
public class CastPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "CastPlugin"
    public let jsName = "Cast"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "initialize", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "requestSession", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "endSession", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "send", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "openSettings", returnType: CAPPluginReturnPromise)
    ]

    // a TV that is there needs a few seconds to show up
    private static let fairSearch: TimeInterval = 5
    private static let hasSearched = "cast-plugin-has-searched"

    private var channel: GCKGenericChannel?
    private var pickerObserver: NSObjectProtocol?

    @objc func initialize(_ call: CAPPluginCall) {
        let appId = call.getString("appId", "")
        let namespace = call.getString("namespace", "")
        DispatchQueue.main.async {
            if !GCKCastContext.isSharedInstanceInitialized() {
                let options = GCKCastOptions(discoveryCriteria: GCKDiscoveryCriteria(applicationID: appId))
                // iOS asks for access to the local network when a search starts, so the first one waits for a tap on connect
                options.disableDiscoveryAutostart = !UserDefaults.standard.bool(forKey: Self.hasSearched)
                options.startDiscoveryAfterFirstTapOnCastButton = false
                GCKCastContext.setSharedInstanceWith(options)
            }
            let channel = GCKGenericChannel(namespace: namespace)
            channel.delegate = self
            self.channel = channel
            let sessions = GCKCastContext.sharedInstance().sessionManager
            // the page can load again while the app keeps running
            sessions.remove(self)
            sessions.add(self)
            if let session = sessions.currentCastSession, sessions.hasConnectedCastSession() {
                self.attach(session)
            } else {
                self.setState(sessions.connectionState == .connecting ? "connecting" : "available")
            }
            call.resolve()
        }
    }

    @objc func requestSession(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            guard GCKCastContext.isSharedInstanceInitialized() else {
                call.reject("Casting is not available")
                return
            }
            UserDefaults.standard.set(true, forKey: Self.hasSearched)
            let context = GCKCastContext.sharedInstance()
            let startedAt = Date()
            self.stopObservingPicker()
            self.pickerObserver = NotificationCenter.default.addObserver(
                forName: Notification.Name(kGCKUICastDialogDidHideNotification), object: nil, queue: .main
            ) { [weak self] _ in
                self?.stopObservingPicker()
                let hadTime = Date().timeIntervalSince(startedAt) >= Self.fairSearch
                call.resolve(["nothingFound": hadTime && context.discoveryManager.deviceCount == 0])
            }
            context.discoveryManager.startDiscovery()
            // the Cast SDK starts the session when a device is chosen
            context.presentCastDialog()
        }
    }

    @objc func endSession(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            if GCKCastContext.isSharedInstanceInitialized() {
                GCKCastContext.sharedInstance().sessionManager.endSession()
            }
            call.resolve()
        }
    }

    @objc func send(_ call: CAPPluginCall) {
        let message = call.getString("message", "")
        DispatchQueue.main.async {
            guard let channel = self.channel, channel.isConnected else {
                call.reject("Not connected")
                return
            }
            var error: GCKError?
            if channel.sendTextMessage(message, error: &error) {
                call.resolve()
            } else {
                call.reject("Not delivered: \(error?.localizedDescription ?? "unknown")")
            }
        }
    }

    @objc func openSettings(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            if let url = URL(string: UIApplication.openSettingsURLString) {
                UIApplication.shared.open(url)
            }
            call.resolve()
        }
    }

    private func stopObservingPicker() {
        if let observer = pickerObserver { NotificationCenter.default.removeObserver(observer) }
        pickerObserver = nil
    }

    private func attach(_ session: GCKCastSession) {
        if let channel {
            session.remove(channel)
            session.add(channel)
        }
        setState("connected")
    }

    private func setState(_ state: String) {
        notifyListeners("state", data: ["state": state])
    }
}

extension CastPlugin: GCKSessionManagerListener {
    public func sessionManager(_ sessionManager: GCKSessionManager, willStart session: GCKCastSession) {
        setState("connecting")
    }

    public func sessionManager(_ sessionManager: GCKSessionManager, didStart session: GCKCastSession) {
        attach(session)
    }

    public func sessionManager(_ sessionManager: GCKSessionManager, didFailToStart session: GCKCastSession, withError error: Error) {
        setState("available")
    }

    public func sessionManager(_ sessionManager: GCKSessionManager, didSuspend session: GCKCastSession, with reason: GCKConnectionSuspendReason) {
        setState("suspended")
    }

    public func sessionManager(_ sessionManager: GCKSessionManager, willResumeCastSession session: GCKCastSession) {
        setState("connecting")
    }

    public func sessionManager(_ sessionManager: GCKSessionManager, didResumeCastSession session: GCKCastSession) {
        attach(session)
    }

    public func sessionManager(_ sessionManager: GCKSessionManager, didEnd session: GCKCastSession, withError error: Error?) {
        setState("available")
    }
}

extension CastPlugin: GCKGenericChannelDelegate {
    public func cast(_ channel: GCKGenericChannel, didReceiveTextMessage message: String, withNamespace protocolNamespace: String) {
        notifyListeners("message", data: ["message": message])
    }
}
