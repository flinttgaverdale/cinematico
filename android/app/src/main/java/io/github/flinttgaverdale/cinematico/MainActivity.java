package io.github.flinttgaverdale.cinematico;

import android.app.Activity;
import android.content.pm.ApplicationInfo;
import android.content.Intent;
import android.graphics.Insets;
import android.util.Log;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.WindowInsets;
import android.view.Gravity;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.WebViewRenderProcess;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;
import androidx.webkit.WebViewAssetLoader;

/**
 * SendaHarmonic for Android. All composition logic is shipped inside
 * the APK; no Chrome tab, server, account, or network access is required.
 */
public final class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final String APP_URL = "https://" + HOST + "/assets/index.html";
    private static final String TAG = "SendaHarmonic";
    private static final int BACKGROUND = 0xFF151D18;
    private FrameLayout viewport;
    private WebView webView;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        viewport = new FrameLayout(this);
        viewport.setBackgroundColor(BACKGROUND);

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            getWindow().setDecorFitsSystemWindows(false);
            // Fit the actual WebView bounds. The web shell adds its own visual gutter.
            viewport.setOnApplyWindowInsetsListener((view, insets) -> {
                Insets edge = insets.getInsets(WindowInsets.Type.systemBars()
                        | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                view.setPadding(edge.left, edge.top, edge.right, edge.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        setContentView(viewport);
        openStudio();
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        // CI fault injection only: release builds never honor this intent extra.
        if ((getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) == 0
                || Build.VERSION.SDK_INT < Build.VERSION_CODES.Q || webView == null
                || !intent.getBooleanExtra("senda_test_terminate_renderer", false)) return;
        WebViewRenderProcess renderer = webView.getWebViewRenderProcess();
        if (renderer != null) {
            Log.i(TAG, "Debug renderer termination requested: " + renderer.terminate());
        }
    }

    private void openStudio() {
        viewport.removeAllViews();
        try {
            if ((getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0) {
                WebView.setWebContentsDebuggingEnabled(true);
            }
            webView = new WebView(this);
        } catch (RuntimeException error) {
            Log.e(TAG, "Could not initialize Android WebView", error);
            showStartupError(R.string.webview_unavailable);
            return;
        }
        webView.setBackgroundColor(BACKGROUND);
        viewport.addView(webView, new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
        final WebSettings settings = webView.getSettings();
        settings.setUseWideViewPort(true);
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setAllowFileAccessFromFileURLs(false);
        settings.setAllowUniversalAccessFromFileURLs(false);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setMediaPlaybackRequiresUserGesture(true);
        settings.setSafeBrowsingEnabled(true);

        final WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
                .build();

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
                // A terminated renderer invalidates this WebView. Returning true after
                // destroying it prevents Android from killing the whole activity.
                Log.w(TAG, "WebView renderer ended. Crash: " + detail.didCrash());
                if (view == webView) {
                    showStartupError(R.string.webview_interrupted);
                }
                return true;
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (view == webView && request.isForMainFrame()) {
                    Log.w(TAG, "Could not open the bundled studio: " + error.getErrorCode());
                    showStartupError(R.string.webview_interrupted);
                }
            }

            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                final Uri uri = request.getUrl();
                if (HOST.equals(uri.getHost()) && "https".equals(uri.getScheme())) {
                    return loader.shouldInterceptRequest(uri);
                }
                return super.shouldInterceptRequest(view, request);
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                // No external navigation in the self-contained beta.
                Uri url = request.getUrl();
                return !("https".equals(url.getScheme())
                        && HOST.equals(url.getHost())
                        && url.getPath() != null
                        && url.getPath().startsWith("/assets/"));
            }
        });
        webView.setWebChromeClient(new WebChromeClient());
        webView.loadUrl(APP_URL);
    }

    private void showStartupError(int messageId) {
        closeWebView();
        LinearLayout panel = new LinearLayout(this);
        panel.setOrientation(LinearLayout.VERTICAL);
        panel.setGravity(Gravity.CENTER);
        int padding = Math.round(24 * getResources().getDisplayMetrics().density);
        panel.setPadding(padding, padding, padding, padding);

        TextView message = new TextView(this);
        message.setText(messageId);
        message.setTextColor(0xFFF1F2EC);
        message.setGravity(Gravity.CENTER);
        message.setTextSize(16);
        panel.addView(message);

        Button retry = new Button(this);
        retry.setText(R.string.webview_retry);
        retry.setOnClickListener(view -> openStudio());
        panel.addView(retry);
        viewport.addView(panel, new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
    }

    private void closeWebView() {
        if (webView != null) {
            WebView closing = webView;
            webView = null;
            viewport.removeView(closing);
            closing.destroy();
        }
    }

    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) {
            webView.goBack();
        } else {
            super.onBackPressed();
        }
    }

    @Override
    protected void onDestroy() {
        closeWebView();
        super.onDestroy();
    }
}
