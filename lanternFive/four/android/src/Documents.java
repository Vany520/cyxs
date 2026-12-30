package studio.lantern.letters;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.widget.Toast;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

final class Documents {
    private static final int OPEN = 72, CREATE = 73, MAX_JSON = 2400000, MAX_PHOTO = 156000;
    private static final String JSON = "application/json", PHOTO = "image/webp";
    private final Activity activity;
    private final ExecutorService writer = Executors.newSingleThreadExecutor();
    private ValueCallback<Uri[]> reader;
    private byte[] pending;

    Documents(Activity context) { activity = context; }
    private void notice(String text) {
        activity.runOnUiThread(() -> Toast.makeText(activity, text, Toast.LENGTH_SHORT).show());
    }
    private boolean launch(Intent intent, int code) {
        if (activity.isFinishing() || activity.isDestroyed()) return false;
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        try {
            activity.startActivityForResult(intent, code);
            return true;
        } catch (RuntimeException unavailable) {
            notice("无法打开系统文件选择器");return false;
        }
    }
    boolean choose(ValueCallback<Uri[]> callback) {
        if (reader != null || pending != null) return false;
        Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT).setType("*/*");
        intent.putExtra(Intent.EXTRA_MIME_TYPES, new String[]{JSON, "text/plain", "application/octet-stream"});
        if (!launch(intent, OPEN)) return false;
        reader = callback;return true;
    }
    @JavascriptInterface public void exportFile(String name, String payload) {
        if (name == null || payload == null || name.length() > 100 || !name.startsWith("成影相随")) return;
        if (name.contains("/") || name.contains("\\") || name.contains("..")) return;
        boolean photo = name.endsWith(".webp");
        if (!photo && !name.endsWith(".json")) return;
        if (payload.length() > (photo ? MAX_PHOTO : MAX_JSON)) return;
        try {
            byte[] data = photo ? Base64.decode(payload, Base64.DEFAULT) : payload.getBytes(StandardCharsets.UTF_8);
            activity.runOnUiThread(() -> create(name, photo, data));
        } catch (IllegalArgumentException invalid) { notice("相片格式不正确"); }
    }
    private void create(String name, boolean photo, byte[] data) {
        if (pending != null || reader != null) return;
        Intent request = new Intent(Intent.ACTION_CREATE_DOCUMENT).setType(photo ? PHOTO : JSON);
        request.putExtra(Intent.EXTRA_TITLE, name);
        if (launch(request, CREATE)) pending = data;
    }
    private void save(Uri uri, byte[] bytes) {
        try (OutputStream stream = activity.getContentResolver().openOutputStream(uri, "wt")) {
            if (stream == null) throw new IOException();
            stream.write(bytes);stream.flush();
        } catch (IOException | RuntimeException failure) {
            notice("保存失败，请重新选择文件夹");return;
        }
        notice("已保存到所选位置");
    }
    void finish(int code, Uri uri) {
        boolean valid = uri != null && "content".equals(uri.getScheme());
        if (code == OPEN && reader != null) {
            ValueCallback<Uri[]> callback = reader;
            reader = null;
            callback.onReceiveValue(valid ? new Uri[]{uri} : null);
        } else if (code == CREATE && pending != null) {
            byte[] bytes = pending;pending = null;
            if (valid) writer.execute(() -> save(uri, bytes));
        }
    }
    void shutdown() {
        finish(OPEN, null);pending = null;writer.shutdown();
    }
}
