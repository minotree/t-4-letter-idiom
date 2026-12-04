package com.mnuappstudio.idiom;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override public void onCreate(android.os.Bundle savedInstanceState) {
        registerPlugin(AdsConfiguration.class);
        super.onCreate(savedInstanceState);
    }
    private void stopLearningAudio() {
        if (getBridge() != null && getBridge().getWebView() != null) {
            getBridge().getWebView().evaluateJavascript(
                "window.dispatchEvent(new Event('idioms-audio-interrupt'))", null);
        }
    }

    @Override public void onPause() {
        stopLearningAudio();
        super.onPause();
    }

    @Override public void onResume() {
        super.onResume();
        // A suspended WebView must never resume a stale audio request.
        stopLearningAudio();
    }
}
