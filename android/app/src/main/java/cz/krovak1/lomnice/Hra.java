package cz.krovak1.lomnice;

import android.app.Activity;
import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import android.util.Log;
import android.view.View;
import android.view.WindowManager;
import android.webkit.ConsoleMessage;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import androidx.webkit.WebViewAssetLoader;
import java.io.ByteArrayInputStream;

/** Hra běží ve WebView, soubory jsou přímo v APK. Internet je potřeba jen na kontrolu a stažení nové verze. */
public class Hra extends Activity {
    private static final String DOMENA = "appassets.androidplatform.net";
    private WebView web;
    private boolean test, padlo;
    private Most most;

    @Override
    protected void onCreate(Bundle stav) {
        super.onCreate(stav);
        test = getIntent().getBooleanExtra("test", false);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams p = getWindow().getAttributes();
            p.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(p);
        }
        most = new Most(this);
        spust();
    }

    private void spust() {
        final WebViewAssetLoader soubory = new WebViewAssetLoader.Builder()
                .addPathHandler("/", new WebViewAssetLoader.AssetsPathHandler(this)).build();
        web = new WebView(this);
        web.setBackgroundColor(0xFF8FB0D4);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setSupportZoom(false);
        s.setTextZoom(100);
        most.web(web);
        web.addJavascriptInterface(most, "mostAndroid");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                // stránka smí jen k souborům v APK, ven na internet ne
                String s = r.getUrl().getScheme();
                if (DOMENA.equals(r.getUrl().getHost())) return soubory.shouldInterceptRequest(r.getUrl());
                return "http".equals(s) || "https".equals(s) ? new WebResourceResponse("text/plain", "utf-8", new ByteArrayInputStream(new byte[0])) : null;
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                return !DOMENA.equals(r.getUrl().getHost());
            }

            @Override
            public void onPageFinished(WebView v, String url) {
                if (test) zkouska(0);
            }

            // když systém kvůli paměti ukončí vykreslování, hra se načte znovu v úsporné grafice
            @Override
            public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
                Log.e("lomnice", "KONEC VYKRESLOVANI pad=" + d.didCrash());
                v.destroy();
                padlo = true;
                spust();
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onConsoleMessage(ConsoleMessage m) {
                Log.i("lomnice", m.message());
                return true;
            }
        });
        setContentView(web);
        celaObrazovka();
        web.loadUrl("https://" + DOMENA + "/index.html" + (test ? "?test&q=telefon" : padlo ? "?zachrana=1" : ""));
    }

    /** Kontrola sestaveného APK v emulátoru. */
    private void zkouska(final int n) {
        web.evaluateJavascript("window.__hotovo?(__t.zacni(),__t.pohled(-40,415,120,-.55,-.28),__t.krok(.05),__t.kresli(),'OK '+__t.ren.info.render.triangles):document.querySelector('#stav').textContent", v -> {
            boolean ok = v.contains("OK ");
            Log.i("lomnice", (ok ? "VYSLEDEK " : "ceka ") + v);
            if (!ok && n < 200) web.postDelayed(() -> zkouska(n + 1), 2000);
        });
    }

    @SuppressWarnings("deprecation")
    private void celaObrazovka() {
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN
                | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }

    @Override
    public void onWindowFocusChanged(boolean ma) {
        super.onWindowFocusChanged(ma);
        if (ma) celaObrazovka();
    }

    /** Zpět ve hře zavře okno nebo dá pauzu, hra skončí až z úvodního menu. */
    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        web.evaluateJavascript("!!(window.__zpet&&window.__zpet())", v -> { if (!"true".equals(v)) finish(); });
    }

    @Override
    protected void onPause() {
        super.onPause();
        web.evaluateJavascript("window.__zvukPauza&&__zvukPauza(true)", null);
        web.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
        web.evaluateJavascript("window.__zvukPauza&&__zvukPauza(false)", null);
    }

    @Override
    protected void onActivityResult(int co, int kod, Intent d) {
        super.onActivityResult(co, kod, d);
        most.vysledek(co, kod, d);
    }

    @Override
    protected void onDestroy() {
        most.konec();
        web.destroy();
        super.onDestroy();
    }
}
