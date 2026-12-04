package com.mnuappstudio.idiom;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "AdsConfiguration")
public class AdsConfiguration extends Plugin {
    @PluginMethod public void getConfig(PluginCall call) {
        JSObject config = new JSObject();
        config.put("testing", (getContext().getApplicationInfo().flags & android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE) != 0);
        config.put("banner", getContext().getString(R.string.admob_banner_id));
        config.put("interstitial", getContext().getString(R.string.admob_interstitial_id));
        JSArray devices = new JSArray();
        for (String device : getContext().getResources().getStringArray(R.array.admob_test_devices)) devices.put(device);
        config.put("testDevices", devices);
        call.resolve(config);
    }
}
