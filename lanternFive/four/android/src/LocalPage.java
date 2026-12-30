package studio.lantern.letters;

import android.content.Context;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Map;

final class LocalPage extends WebViewClient {
    private final Context app;
    private final String home;
    LocalPage(Context context, String url) {
        app = context.getApplicationContext();
        home = url;
    }
    @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
        return !home.equals(request.getUrl().toString());
    }
    @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
        if (!request.isForMainFrame() || !"GET".equals(request.getMethod())
                || !home.equals(request.getUrl().toString())) return blocked();
        try {
            InputStream page = app.getAssets().open("index.html");
            Map<String, String> headers = new HashMap<>();
            headers.put("Cache-Control", "no-store");
            headers.put("Referrer-Policy", "no-referrer");
            headers.put("Content-Security-Policy", "default-src 'none'; script-src 'unsafe-inline'; "
                + "style-src 'unsafe-inline'; img-src data: blob:; media-src blob:; "
                + "connect-src ws: wss: blob: data:; base-uri 'none'; form-action 'none'; frame-src 'none'");
            return new WebResourceResponse("text/html", "utf-8", 200, "OK", headers, page);
        } catch (IOException missing) { return blocked(); }
    }
    private static WebResourceResponse blocked() {
        return new WebResourceResponse("text/plain", "utf-8", 403, "Unavailable", null,
            new ByteArrayInputStream(new byte[0]));
    }
}
