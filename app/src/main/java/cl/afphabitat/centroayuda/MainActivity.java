package cl.afphabitat.centroayuda;

import android.annotation.SuppressLint;
import androidx.activity.ComponentActivity;
import androidx.activity.OnBackPressedCallback;
import android.content.Context;
import android.content.Intent;
import android.hardware.usb.UsbDevice;
import android.hardware.usb.UsbManager;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.net.Uri;
import android.net.http.SslError;
import android.net.wifi.WifiManager;
import android.os.Bundle;
import android.provider.Settings;
import android.util.Log;
import android.view.ViewGroup;
import android.webkit.CookieManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.SslErrorHandler;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import androidx.webkit.WebViewAssetLoader;

import org.json.JSONException;
import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.util.Arrays;
import java.util.Collections;
import java.util.HashSet;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

public final class MainActivity extends ComponentActivity {

    private static final String TAG = "AyudaHabitat";
    private static final String APP_HOST = "appassets.androidplatform.net";
    private static final String ENTRY_URL =
            "https://appassets.androidplatform.net/assets/index.html?v=10001#/inicio";
    private static final String GLOBAL_PROTECT_PACKAGE =
            "com.paloaltonetworks.globalprotect";

    private static final Set<String> ALLOWED_EXTERNAL_HOSTS =
            Collections.unmodifiableSet(new HashSet<>(Arrays.asList(
                    "afphabitat-cl.atlassian.net",
                    "front.prod.afphabitat.cl",
                    "sgc.afphabitat.cl",
                    "webportal.afphabitat.cl",
                    "certfront.afphabitat.cl",
                    "portalglobaldesoluciones.prod.afphabitat.cl",
                    "afphabitat.sharepoint.com",
                    "autoatencion.afphabitat.cl",
                    "adselfservice.afphabitat.cl"
            )));

    private WebView webView;
    private OnBackPressedCallback webHistoryBackCallback;
    private WebViewAssetLoader assetLoader;

    @Override
    @SuppressLint("SetJavaScriptEnabled")
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);

        WebView.setWebContentsDebuggingEnabled(false);

        webView = findViewById(R.id.webView);

        assetLoader = new WebViewAssetLoader.Builder()
                .addPathHandler(
                        "/assets/",
                        new WebViewAssetLoader.AssetsPathHandler(this)
                )
                .build();

        configureWebView();
        webView.loadUrl(ENTRY_URL);
    }

    @SuppressLint("SetJavaScriptEnabled")
    private void configureWebView() {
        WebSettings settings = webView.getSettings();

        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(false);
        settings.setDatabaseEnabled(false);
        settings.setGeolocationEnabled(false);
        settings.setMediaPlaybackRequiresUserGesture(true);
        settings.setSupportMultipleWindows(false);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setAllowFileAccessFromFileURLs(false);
        settings.setAllowUniversalAccessFromFileURLs(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setSafeBrowsingEnabled(true);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);
        settings.setDefaultTextEncodingName("UTF-8");

        CookieManager cookieManager = CookieManager.getInstance();
        cookieManager.setAcceptCookie(false);
        cookieManager.setAcceptThirdPartyCookies(webView, false);

        webView.addJavascriptInterface(
                new DeviceStatusBridge(getApplicationContext()),
                "AndroidDeviceStatus"
        );

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(
                    WebView view,
                    WebResourceRequest request
            ) {
                return interceptRequest(request.getUrl());
            }

            @Override
            @SuppressWarnings("deprecation")
            public WebResourceResponse shouldInterceptRequest(
                    WebView view,
                    String url
            ) {
                return interceptRequest(Uri.parse(url));
            }

            @Override
            public boolean shouldOverrideUrlLoading(
                    WebView view,
                    WebResourceRequest request
            ) {
                return handleNavigation(request.getUrl());
            }

            @Override
            @SuppressWarnings("deprecation")
            public boolean shouldOverrideUrlLoading(WebView view, String url) {
                return handleNavigation(Uri.parse(url));
            }


            @Override
            public void doUpdateVisitedHistory(
                    WebView view,
                    String url,
                    boolean isReload
            ) {
                super.doUpdateVisitedHistory(view, url, isReload);
                updateBackNavigationState();
            }
            @Override
            public void onPageFinished(WebView view, String url) {
                super.onPageFinished(view, url);

                if (isTrustedLocalUrl(Uri.parse(url))) {
                    view.evaluateJavascript(
                            "window.refreshNativeDeviceStatus && " +
                                    "window.refreshNativeDeviceStatus();",
                            null
                    );
                }
            }

            @Override
            public void onReceivedSslError(
                    WebView view,
                    SslErrorHandler handler,
                    SslError error
            ) {
                handler.cancel();
            }

            @Override
            public boolean onRenderProcessGone(
                    WebView view,
                    RenderProcessGoneDetail detail
            ) {
                ViewGroup parent = (ViewGroup) view.getParent();

                if (parent != null) {
                    parent.removeView(view);
                }

                view.destroy();
                webView = null;
                recreate();
                return true;
            }
        });
    }

    private WebResourceResponse interceptRequest(Uri uri) {
        if (!isTrustedLocalUrl(uri)) {
            return blockedResponse();
        }

        WebResourceResponse response =
                assetLoader.shouldInterceptRequest(uri);

        return response != null ? response : blockedResponse();
    }

    private WebResourceResponse blockedResponse() {
        return new WebResourceResponse(
                "text/plain",
                "UTF-8",
                403,
                "Blocked",
                Collections.emptyMap(),
                new ByteArrayInputStream(new byte[0])
        );
    }

    private boolean handleNavigation(Uri uri) {
        if (isTrustedLocalUrl(uri)) {
            return false;
        }

        if (uri == null || uri.getScheme() == null) {
            return true;
        }

        String scheme = uri.getScheme().toLowerCase(Locale.ROOT);

        if ("mailto".equals(scheme)) {
            launchExternal(uri);
            return true;
        }

        if (("https".equals(scheme) || "http".equals(scheme))
                && isAllowedExternalHost(uri)) {
            launchExternal(uri);
            return true;
        }

        Log.w(
                TAG,
                "Enlace bloqueado. scheme=" + scheme
                        + " host=" + uri.getHost()
        );
        Toast.makeText(
                this,
                "Este enlace no está autorizado.",
                Toast.LENGTH_SHORT
        ).show();

        return true;
    }

    private boolean isAllowedExternalHost(Uri uri) {
        String host = uri.getHost();

        if (host == null) {
            return false;
        }

        return ALLOWED_EXTERNAL_HOSTS.contains(
                host.toLowerCase(Locale.ROOT)
        );
    }

    private void launchExternal(Uri uri) {
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, uri));
        }
        catch (Exception error) {
            Log.w(TAG, "No fue posible abrir el enlace externo.", error);
            Toast.makeText(
                    this,
                    "No fue posible abrir este enlace.",
                    Toast.LENGTH_SHORT
            ).show();
        }
    }

    private boolean isTrustedLocalUrl(Uri uri) {
        return uri != null
                && "https".equalsIgnoreCase(uri.getScheme())
                && APP_HOST.equalsIgnoreCase(uri.getHost())
                && uri.getPath() != null
                && uri.getPath().startsWith("/assets/");
    }


    private void configureBackNavigation() {
        webHistoryBackCallback = new OnBackPressedCallback(false) {
            @Override
            public void handleOnBackPressed() {
                if (webView != null && webView.canGoBack()) {
                    webView.goBack();
                    return;
                }

                setEnabled(false);
                getOnBackPressedDispatcher().onBackPressed();
            }
        };

        getOnBackPressedDispatcher().addCallback(
                this,
                webHistoryBackCallback
        );

        updateBackNavigationState();
    }

    private void updateBackNavigationState() {
        if (webHistoryBackCallback == null) {
            return;
        }

        webHistoryBackCallback.setEnabled(
                webView != null && webView.canGoBack()
        );
    }
    @Override
    protected void onDestroy() {
        if (webHistoryBackCallback != null) {
            webHistoryBackCallback.remove();
            webHistoryBackCallback = null;
        }

        if (webView != null) {
            webView.removeJavascriptInterface("AndroidDeviceStatus");
            webView.stopLoading();
            webView.destroy();
            webView = null;
        }

        super.onDestroy();
    }

    private static final class DeviceStatusBridge {

        private static final Set<String> KNOWN_FINGERPRINT_USB_IDS =
                Collections.emptySet();

        private static final String[] FINGERPRINT_KEYWORDS = {
                "fingerprint",
                "finger",
                "biometric",
                "futronic",
                "secugen",
                "morpho",
                "suprema",
                "digitalpersona",
                "u.are.u",
                "nitgen",
                "startek",
                "authentec",
                "crossmatch",
                "zkteco"
        };

        private final Context context;

        DeviceStatusBridge(Context context) {
            this.context = context;
        }

        @JavascriptInterface
        public synchronized String getDeviceStatusJson() {
            JSONObject result = new JSONObject();

            boolean wifiEnabled = false;
            boolean wifiConnected = false;
            boolean vpnActive = false;

            WifiManager wifiManager =
                    (WifiManager) context.getSystemService(
                            Context.WIFI_SERVICE
                    );

            if (wifiManager != null) {
                wifiEnabled = wifiManager.isWifiEnabled();
            }

            ConnectivityManager connectivityManager =
                    (ConnectivityManager) context.getSystemService(
                            Context.CONNECTIVITY_SERVICE
                    );

            if (connectivityManager != null) {
                Network[] networks = connectivityManager.getAllNetworks();

                for (Network network : networks) {
                    NetworkCapabilities capabilities =
                            connectivityManager.getNetworkCapabilities(network);

                    if (capabilities == null) {
                        continue;
                    }

                    if (capabilities.hasTransport(
                            NetworkCapabilities.TRANSPORT_WIFI
                    )) {
                        wifiConnected = true;
                    }

                    if (capabilities.hasTransport(
                            NetworkCapabilities.TRANSPORT_VPN
                    )) {
                        vpnActive = true;
                    }
                }
            }

            UsbManager usbManager =
                    (UsbManager) context.getSystemService(
                            Context.USB_SERVICE
                    );

            int usbDeviceCount = 0;
            boolean fingerprintReaderDetected = false;

            if (usbManager != null) {
                Map<String, UsbDevice> devices =
                        usbManager.getDeviceList();

                usbDeviceCount = devices.size();

                for (UsbDevice device : devices.values()) {
                    String usbId = String.format(
                            Locale.US,
                            "%04X:%04X",
                            device.getVendorId(),
                            device.getProductId()
                    );

                    String manufacturer = safeManufacturer(device);
                    String product = safeProduct(device);

                    boolean fingerprintMatch =
                            KNOWN_FINGERPRINT_USB_IDS.contains(usbId)
                                    || containsFingerprintKeyword(
                                            manufacturer + " " + product
                                    );

                    if (fingerprintMatch) {
                        fingerprintReaderDetected = true;
                    }

                }
            }


            try {
                result.put("wifiEnabled", wifiEnabled);
                result.put("wifiConnected", wifiConnected);
                result.put("vpnActive", vpnActive);
                result.put("usbDeviceCount", usbDeviceCount);
                result.put(
                        "fingerprintReaderDetected",
                        fingerprintReaderDetected
                );
            }
            catch (JSONException error) {
                Log.e(TAG, "No fue posible construir el estado.", error);
            }

            return result.toString();
        }

        @JavascriptInterface
        public boolean openWifiSettings() {
            Intent intent = new Intent(Settings.ACTION_WIFI_SETTINGS);
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);

            return launchFixedIntent(
                    intent,
                    "No fue posible abrir la configuración Wi-Fi."
            );
        }

        @JavascriptInterface
        public boolean openGlobalProtect() {
            Intent intent = context
                    .getPackageManager()
                    .getLaunchIntentForPackage(GLOBAL_PROTECT_PACKAGE);

            if (intent == null) {
                showMessage("GlobalProtect no está disponible en la tablet.");
                return false;
            }

            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);

            return launchFixedIntent(
                    intent,
                    "No fue posible abrir GlobalProtect."
            );
        }

        private boolean launchFixedIntent(
                Intent intent,
                String errorMessage
        ) {
            try {
                context.startActivity(intent);
                return true;
            }
            catch (Exception error) {
                Log.w(TAG, errorMessage, error);
                showMessage(errorMessage);
                return false;
            }
        }

        private void showMessage(String message) {
            new android.os.Handler(
                    context.getMainLooper()
            ).post(() -> Toast.makeText(
                    context,
                    message,
                    Toast.LENGTH_SHORT
            ).show());
        }

        private static boolean containsFingerprintKeyword(String value) {
            String normalized = value == null
                    ? ""
                    : value.toLowerCase(Locale.ROOT);

            for (String keyword : FINGERPRINT_KEYWORDS) {
                if (normalized.contains(keyword)) {
                    return true;
                }
            }

            return false;
        }

        private static String safeManufacturer(UsbDevice device) {
            try {
                String value = device.getManufacturerName();
                return value == null ? "" : value;
            }
            catch (SecurityException error) {
                return "";
            }
        }

        private static String safeProduct(UsbDevice device) {
            try {
                String value = device.getProductName();
                return value == null ? "" : value;
            }
            catch (SecurityException error) {
                return "";
            }
        }
    }
}

/* BY NICOLAS CORTEZ */
