package studio.lantern.letters;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.widget.FrameLayout;

public final class Letters extends Activity {
    static final String ORIGIN = "http://letters-app.localhost:19645";
    private static final String HOME = ORIGIN + "/index.html";
    private WebView game;
    private Documents documents;
    private StageChrome chrome;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        FrameLayout safe = new FrameLayout(this);
        game = new WebView(this);
        game.setBackgroundColor(0xFF145854);
        safe.addView(game);
        setContentView(safe);
        protectEdges(safe);
        configure(game.getSettings());
        documents = new Documents(this);
        chrome = new StageChrome(this, documents);
        game.setWebChromeClient(chrome);
        game.setWebViewClient(new LocalPage(this, HOME));
        game.addJavascriptInterface(documents, "LanternFiles");
        game.loadUrl(HOME);
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(0, this::back);
        }
    }

    private static void configure(WebSettings settings) {
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setSupportMultipleWindows(false);
        settings.setSupportZoom(false);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setTextZoom(100);
    }

    private void protectEdges(FrameLayout safe) {
        if (Build.VERSION.SDK_INT < 30) return;
        getWindow().setDecorFitsSystemWindows(false);
        safe.setOnApplyWindowInsetsListener((v, insets) -> {
            int mask = WindowInsets.Type.displayCutout() | WindowInsets.Type.ime();
            android.graphics.Insets gap = insets.getInsets(mask);
            v.setPadding(gap.left, gap.top, gap.right, gap.bottom);
            return WindowInsets.CONSUMED;
        });
    }

    @Override public void onWindowFocusChanged(boolean focused) {
        super.onWindowFocusChanged(focused);
        if (!focused) return;
        if (Build.VERSION.SDK_INT < 30) {
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN
                | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
            return;
        }
        WindowInsetsController controller = getWindow().getInsetsController();
        if (controller == null) return;
        controller.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        controller.hide(WindowInsets.Type.systemBars());
    }

    private void back() {
        game.evaluateJavascript("window.letterBack ? window.letterBack() : false", value -> {
            if (!"true".equals(value)) moveTaskToBack(true);
        });
    }
    @Override public void onBackPressed() { back(); }

    @Override protected void onPause() {
        if (game != null) {
            game.evaluateJavascript("window.dispatchEvent(new Event('blur'))", null);
            game.onPause();
        }
        super.onPause();
    }
    @Override protected void onResume() {
        super.onResume();
        if (game != null) game.onResume();
    }
    @Override protected void onActivityResult(int code, int result, Intent data) {
        super.onActivityResult(code, result, data);
        Uri uri = result == RESULT_OK && data != null ? data.getData() : null;
        if (documents != null) documents.finish(code, uri);
    }
    @Override public void onRequestPermissionsResult(int code, String[] permissions, int[] results) {
        super.onRequestPermissionsResult(code, permissions, results);
        if (chrome != null) chrome.respond(code, results);
    }
    @Override protected void onDestroy() {
        if (chrome != null) chrome.shutdown();
        if (documents != null) documents.shutdown();
        if (game != null) {
            game.removeJavascriptInterface("LanternFiles");
            game.destroy();game = null;
        }
        super.onDestroy();
    }
}
