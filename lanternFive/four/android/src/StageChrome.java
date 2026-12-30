package studio.lantern.letters;

import android.Manifest;
import android.app.Activity;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebView;

final class StageChrome extends WebChromeClient {
    private static final int MICROPHONE = 74;
    private static final String AUDIO = PermissionRequest.RESOURCE_AUDIO_CAPTURE;
    private final Activity activity;
    private final Documents documents;
    private PermissionRequest pending;

    StageChrome(Activity context, Documents storage) {
        activity = context;
        documents = storage;
    }
    @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
        return documents.choose(callback);
    }
    @Override public void onPermissionRequest(PermissionRequest request) {
        String[] resources = request.getResources();
        String origin = request.getOrigin().toString();
        boolean local = Letters.ORIGIN.equals(origin) || (Letters.ORIGIN + "/").equals(origin);
        if (!local || pending != null || resources.length != 1 || !AUDIO.equals(resources[0])) {
            request.deny();return;
        }
        if (activity.checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) {
            request.grant(new String[]{AUDIO});return;
        }
        pending = request;
        activity.requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, MICROPHONE);
    }
    @Override public void onPermissionRequestCanceled(PermissionRequest request) {
        if (pending == request) pending = null;
    }
    void respond(int code, int[] results) {
        if (code != MICROPHONE || pending == null) return;
        PermissionRequest request = pending;
        pending = null;
        if (results.length == 1 && results[0] == PackageManager.PERMISSION_GRANTED) request.grant(new String[]{AUDIO});
        else request.deny();
    }
    void shutdown() {
        if (pending != null) pending.deny();
        pending = null;
    }
}
