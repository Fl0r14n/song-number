package ro.biserica2.cast;

import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import androidx.mediarouter.app.MediaRouteChooserDialog;
import androidx.mediarouter.media.MediaRouteSelector;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import com.google.android.gms.cast.CastMediaControlIntent;
import com.google.android.gms.cast.framework.CastContext;
import com.google.android.gms.cast.framework.CastSession;
import com.google.android.gms.cast.framework.SessionManager;
import com.google.android.gms.cast.framework.SessionManagerListener;

/** The Cast SDK owns the session. This only passes on what it reports. */
@CapacitorPlugin(
    name = "Cast",
    permissions = @Permission(alias = CastPlugin.LOCAL_NETWORK, strings = "android.permission.ACCESS_LOCAL_NETWORK")
)
public class CastPlugin extends Plugin {

    static final String LOCAL_NETWORK = "localNetwork";

    private CastContext castContext;
    private String appId;
    private String namespace;

    private final SessionManagerListener<CastSession> listener = new SessionManagerListener<>() {
        @Override
        public void onSessionStarting(CastSession session) {
            setState("connecting");
        }

        @Override
        public void onSessionStarted(CastSession session, String sessionId) {
            attach(session);
        }

        @Override
        public void onSessionStartFailed(CastSession session, int error) {
            setState("available");
        }

        @Override
        public void onSessionSuspended(CastSession session, int reason) {
            setState("suspended");
        }

        @Override
        public void onSessionResuming(CastSession session, String sessionId) {
            setState("connecting");
        }

        @Override
        public void onSessionResumed(CastSession session, boolean wasSuspended) {
            attach(session);
        }

        @Override
        public void onSessionResumeFailed(CastSession session, int error) {
            setState("available");
        }

        @Override
        public void onSessionEnding(CastSession session) {}

        @Override
        public void onSessionEnded(CastSession session, int error) {
            setState("available");
        }
    };

    @PluginMethod
    public void initialize(PluginCall call) {
        appId = call.getString("appId", "");
        namespace = call.getString("namespace", "");
        CastOptionsProvider.setAppId(getContext(), appId);
        onMainThread(call, () ->
            CastContext.getSharedInstance(getContext().getApplicationContext(), Runnable::run)
                .addOnSuccessListener(cast -> onMainThread(call, () -> start(cast, call)))
                .addOnFailureListener(err -> call.reject(err.getMessage(), err))
        );
    }

    private void start(CastContext cast, PluginCall call) {
        castContext = cast;
        SessionManager sessions = cast.getSessionManager();
        // the page can load again while the app keeps running
        sessions.removeSessionManagerListener(listener, CastSession.class);
        sessions.addSessionManagerListener(listener, CastSession.class);
        CastSession session = sessions.getCurrentCastSession();
        if (session == null) setState("available");
        else if (session.isConnected()) attach(session);
        else if (session.isConnecting() || session.isResuming()) setState("connecting");
        else if (session.isSuspended()) setState("suspended");
        else setState("available");
        call.resolve();
    }

    @PluginMethod
    public void requestSession(PluginCall call) {
        if (needsPermission()) requestPermissionForAlias(LOCAL_NETWORK, call, "onLocalNetworkPermission");
        else showPicker(call);
    }

    @PermissionCallback
    private void onLocalNetworkPermission(PluginCall call) {
        if (needsPermission()) call.reject("Local network access was refused", "PERMISSION_DENIED");
        else showPicker(call);
    }

    /** Android asks only for apps that target 37 or later, and older versions don't know the permission */
    private boolean needsPermission() {
        return (
            Build.VERSION.SDK_INT >= 37 &&
            getContext().getApplicationInfo().targetSdkVersion >= 37 &&
            getPermissionState(LOCAL_NETWORK) != PermissionState.GRANTED
        );
    }

    private void showPicker(PluginCall call) {
        onMainThread(call, () -> {
            if (castContext == null) {
                call.reject("Casting is not available");
                return;
            }
            // the Cast SDK starts the session when a device is chosen
            MediaRouteChooserDialog picker = new MediaRouteChooserDialog(
                getActivity(),
                androidx.appcompat.R.style.Theme_AppCompat_DayNight_Dialog
            );
            picker.setRouteSelector(
                new MediaRouteSelector.Builder().addControlCategory(CastMediaControlIntent.categoryForCast(appId)).build()
            );
            picker.setCanceledOnTouchOutside(true);
            picker.show();
            call.resolve();
        });
    }

    @PluginMethod
    public void endSession(PluginCall call) {
        onMainThread(call, () -> {
            if (castContext != null) castContext.getSessionManager().endCurrentSession(true);
            call.resolve();
        });
    }

    @PluginMethod
    public void send(PluginCall call) {
        onMainThread(call, () -> {
            CastSession session = castContext == null ? null : castContext.getSessionManager().getCurrentCastSession();
            var result = session == null || !session.isConnected()
                ? null
                : session.sendMessage(namespace, call.getString("message", ""));
            if (result == null) {
                call.reject("Not connected");
                return;
            }
            result.setResultCallback(status -> {
                if (status.isSuccess()) call.resolve();
                else call.reject("Not delivered: " + status.getStatusMessage(), String.valueOf(status.getStatusCode()));
            });
        });
    }

    @PluginMethod
    public void openSettings(PluginCall call) {
        Uri app = Uri.fromParts("package", getContext().getPackageName(), null);
        getActivity().startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, app));
        call.resolve();
    }

    @Override
    protected void handleOnDestroy() {
        if (castContext != null) castContext.getSessionManager().removeSessionManagerListener(listener, CastSession.class);
    }

    private void attach(CastSession session) {
        try {
            session.setMessageReceivedCallbacks(namespace, (device, ns, message) ->
                notifyListeners("message", new JSObject().put("message", message))
            );
            setState("connected");
        } catch (Exception err) {
            // the connection went away in between: the SDK reports that next
            setState("suspended");
        }
    }

    private void setState(String state) {
        notifyListeners("state", new JSObject().put("state", state));
    }

    /** the Cast SDK accepts calls only there */
    private void onMainThread(PluginCall call, Runnable block) {
        getActivity().runOnUiThread(() -> {
            try {
                block.run();
            } catch (Exception err) {
                call.reject(err.getMessage(), err);
            }
        });
    }
}
