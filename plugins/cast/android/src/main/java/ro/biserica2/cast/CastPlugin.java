package ro.biserica2.cast;

import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.provider.Settings;
import androidx.mediarouter.app.MediaRouteChooserDialog;
import androidx.mediarouter.media.MediaRouteSelector;
import androidx.mediarouter.media.MediaRouter;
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
import com.google.android.gms.cast.framework.CastReasonCodes;
import com.google.android.gms.cast.framework.CastSession;
import com.google.android.gms.cast.framework.SessionManager;
import com.google.android.gms.cast.framework.SessionManagerListener;

/**
 * The Cast SDK owns the session, and this passes on what it reports. Rejoining is the exception: the SDK ends the session for good
 * when the Wi-Fi drops, and does not find the TV again after the app was killed. So the plugin remembers the TV's route, and
 * selects it once it is there and still runs our receiver.
 */
@CapacitorPlugin(
    name = "Cast",
    permissions = @Permission(alias = CastPlugin.LOCAL_NETWORK, strings = "android.permission.ACCESS_LOCAL_NETWORK")
)
public class CastPlugin extends Plugin {

    static final String LOCAL_NETWORK = "localNetwork";
    private static final long REJOIN_MILLIS = 60_000;
    // the Wi-Fi of a phone that was locked needs about 10 s
    private static final long REJOIN_ON_OPEN_MILLIS = 20_000;
    // a TV that is there needs a few seconds to show up
    private static final long FAIR_SEARCH_MILLIS = 5_000;
    private static final String ROUTE_ID = "routeId";

    private CastContext castContext;
    private String appId;
    private String namespace;
    private String receiverName;
    private MediaRouter router;
    private String routeId;
    private boolean waiting;
    private boolean resumed = true;

    private final Handler main = new Handler(Looper.getMainLooper());
    private final Runnable giveUp = () -> {
        stopWaiting();
        // behind the lock screen there is no Wi-Fi to find the TV with, so the next look at the app tries again
        if (resumed) forgetRoute();
        setState("available");
    };
    private final MediaRouter.Callback rejoin = new MediaRouter.Callback() {
        @Override
        public void onRouteAdded(MediaRouter router, MediaRouter.RouteInfo route) {
            rejoinIfRunning(route);
        }

        @Override
        public void onRouteChanged(MediaRouter router, MediaRouter.RouteInfo route) {
            rejoinIfRunning(route);
        }
    };

    private final SessionManagerListener<CastSession> listener = new SessionManagerListener<>() {
        @Override
        public void onSessionStarting(CastSession session) {
            stopWaiting();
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
            boolean isClosedOnTv = castContext.getCastReasonCodeForCastStatusCode(error) == CastReasonCodes.RECEIVER_APP_NOT_RUNNING;
            if (routeId != null && !isClosedOnTv) {
                waitForRoute(REJOIN_MILLIS);
                return;
            }
            forgetRoute();
            setState("available");
        }
    };

    @PluginMethod
    public void initialize(PluginCall call) {
        appId = call.getString("appId", "");
        namespace = call.getString("namespace", "");
        receiverName = call.getString("receiverName", "");
        CastOptionsProvider.setAppId(getContext(), appId);
        onMainThread(call, () ->
            CastContext.getSharedInstance(getContext().getApplicationContext(), Runnable::run)
                .addOnSuccessListener(cast -> onMainThread(call, () -> start(cast, call)))
                .addOnFailureListener(err -> call.reject(err.getMessage(), err))
        );
    }

    private void start(CastContext cast, PluginCall call) {
        castContext = cast;
        router = MediaRouter.getInstance(getContext());
        SessionManager sessions = cast.getSessionManager();
        // the page can load again while the app keeps running
        sessions.removeSessionManagerListener(listener, CastSession.class);
        sessions.addSessionManagerListener(listener, CastSession.class);
        CastSession session = sessions.getCurrentCastSession();
        if (waiting) setState("suspended");
        else if (session == null) rejoinAfterRestart();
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
            picker.setRouteSelector(selector());
            picker.setCanceledOnTouchOutside(true);
            DeviceSearch search = new DeviceSearch();
            picker.setOnDismissListener(dialog -> call.resolve(new JSObject().put("nothingFound", search.stop())));
            picker.show();
        });
    }

    @PluginMethod
    public void endSession(PluginCall call) {
        onMainThread(call, () -> {
            forgetRoute();
            if (waiting) giveUp.run();
            else if (castContext != null) castContext.getSessionManager().endCurrentSession(false);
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
    protected void handleOnResume() {
        resumed = true;
        if (routeId == null || castContext == null) return;
        if (waiting || castContext.getSessionManager().getCurrentCastSession() == null) waitForRoute(REJOIN_ON_OPEN_MILLIS);
    }

    @Override
    protected void handleOnPause() {
        resumed = false;
    }

    @Override
    protected void handleOnDestroy() {
        stopWaiting();
        if (castContext != null) castContext.getSessionManager().removeSessionManagerListener(listener, CastSession.class);
    }

    /** Watches along with the picker, which doesn't tell what it listed */
    private class DeviceSearch extends MediaRouter.Callback {

        private final long startedAt = SystemClock.elapsedRealtime();
        private boolean found;

        DeviceSearch() {
            MediaRouteSelector selector = selector();
            found = router.getRoutes().stream().anyMatch(route -> route.matchesSelector(selector));
            router.addCallback(selector, this);
        }

        @Override
        public void onRouteAdded(MediaRouter router, MediaRouter.RouteInfo route) {
            found = true;
        }

        // a TV can be added before it is known to run our receiver, and is then listed only after this change
        @Override
        public void onRouteChanged(MediaRouter router, MediaRouter.RouteInfo route) {
            found = true;
        }

        /** whether nothing turned up although there was time for it */
        boolean stop() {
            router.removeCallback(this);
            return !found && SystemClock.elapsedRealtime() - startedAt >= FAIR_SEARCH_MILLIS;
        }
    }

    private MediaRouteSelector selector() {
        return new MediaRouteSelector.Builder().addControlCategory(CastMediaControlIntent.categoryForCast(appId)).build();
    }

    private void rejoinAfterRestart() {
        routeId = preferences().getString(ROUTE_ID, null);
        if (routeId == null) setState("available");
        else waitForRoute(REJOIN_ON_OPEN_MILLIS);
    }

    /** A TV's route is described by the app it runs. Selecting it at any other time would start the receiver again */
    private void rejoinIfRunning(MediaRouter.RouteInfo route) {
        if (!waiting || !route.getId().equals(routeId) || !receiverName.equals(route.getDescription())) return;
        stopWaiting();
        route.select();
    }

    private void forgetRoute() {
        routeId = null;
        preferences().edit().remove(ROUTE_ID).apply();
    }

    private SharedPreferences preferences() {
        return getContext().getSharedPreferences("cast-plugin", Context.MODE_PRIVATE);
    }

    private void waitForRoute(long millis) {
        stopWaiting();
        waiting = true;
        setState("suspended");
        router.addCallback(selector(), rejoin, MediaRouter.CALLBACK_FLAG_REQUEST_DISCOVERY);
        main.postDelayed(giveUp, millis);
        router.getRoutes().forEach(this::rejoinIfRunning);
    }

    private void stopWaiting() {
        if (!waiting) return;
        waiting = false;
        router.removeCallback(rejoin);
        main.removeCallbacks(giveUp);
    }

    private void attach(CastSession session) {
        routeId = router.getSelectedRoute().getId();
        preferences().edit().putString(ROUTE_ID, routeId).apply();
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
