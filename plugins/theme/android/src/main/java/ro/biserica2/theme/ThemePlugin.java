package ro.biserica2.theme;

import android.annotation.TargetApi;
import android.os.Build;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "Theme")
public class ThemePlugin extends Plugin {

    @PluginMethod
    public void getColors(PluginCall call) {
        call.resolve(Build.VERSION.SDK_INT >= Build.VERSION_CODES.S ? wallpaperColors() : new JSObject());
    }

    /** the shades Material 3 uses for its primary colour */
    @TargetApi(Build.VERSION_CODES.S)
    private JSObject wallpaperColors() {
        return new JSObject()
            .put(
                "light",
                accent(
                    android.R.color.system_accent1_600,
                    android.R.color.system_accent1_0,
                    android.R.color.system_accent1_700,
                    android.R.color.system_accent1_500
                )
            )
            .put(
                "dark",
                accent(
                    android.R.color.system_accent1_200,
                    android.R.color.system_accent1_800,
                    android.R.color.system_accent1_300,
                    android.R.color.system_accent1_100
                )
            );
    }

    private JSObject accent(int color, int contrast, int shade, int tint) {
        return new JSObject().put("color", hex(color)).put("contrast", hex(contrast)).put("shade", hex(shade)).put("tint", hex(tint));
    }

    private String hex(int color) {
        return String.format("#%06x", getContext().getColor(color) & 0xffffff);
    }
}
