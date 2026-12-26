package ro.biserica2.cast;

import android.content.Context;
import android.content.SharedPreferences;
import com.google.android.gms.cast.framework.CastOptions;
import com.google.android.gms.cast.framework.OptionsProvider;
import com.google.android.gms.cast.framework.SessionProvider;
import java.util.List;

/**
 * The Cast SDK creates this by itself, also when it restarts the app to restore a session. The receiver's id is
 * stored for that case, because no web code has run yet.
 */
public class CastOptionsProvider implements OptionsProvider {

    private static final String APP_ID = "appId";

    static void setAppId(Context context, String appId) {
        preferences(context).edit().putString(APP_ID, appId).apply();
    }

    private static SharedPreferences preferences(Context context) {
        return context.getSharedPreferences("cast-plugin", Context.MODE_PRIVATE);
    }

    @Override
    public CastOptions getCastOptions(Context context) {
        return new CastOptions.Builder()
            .setReceiverApplicationId(preferences(context).getString(APP_ID, ""))
            // another phone may still be connected: the receiver closes itself after the last one
            .setStopReceiverApplicationWhenEndingSession(false)
            // CastPlugin does that
            .setResumeSavedSession(false)
            .build();
    }

    @Override
    public List<SessionProvider> getAdditionalSessionProviders(Context context) {
        return null;
    }
}
