package cz.krovak1.lomnice;

import android.app.Activity;
import android.app.PendingIntent;
import android.content.Intent;
import android.content.pm.PackageInstaller;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.json.JSONArray;
import org.json.JSONObject;

/** Co smí hra chtít po telefonu: zjistit a nainstalovat novou verzi, uložit a otevřít soubor s hrou. Adresy určuje jen tahle třída. */
public class Most {
    static final int ULOZ = 41, OTEVRI = 42;
    private static final String API = "https://api.github.com/repos/krovak1/lomnice/releases/latest";
    private static final String ODKUD = "https://github.com/krovak1/lomnice/releases/download/";
    private static final int NEJVIC = 5_000_000;
    private static Most posledni;
    private final Activity a;
    private final ExecutorService prace = Executors.newSingleThreadExecutor();
    private volatile WebView web;
    private String url, otisk, text;
    private long velikost;
    private int cekaUloz, cekaOtevri;

    Most(Activity a) { this.a = a; posledni = this; }

    void web(WebView w) { web = w; }

    void konec() { prace.shutdownNow(); web = null; if (posledni == this) posledni = null; }

    private interface Ukol { Object udelej() throws Exception; }

    private void js(String s) { a.runOnUiThread(() -> { WebView w = web; if (w != null) w.evaluateJavascript(s, null); }); }

    private void odpoved(int id, Object o) { js("window.__most&&__most(" + id + ",null," + (o == null ? "null" : o instanceof String ? JSONObject.quote((String) o) : o.toString()) + ")"); }

    private void chyba(int id, String t) { js("window.__most&&__most(" + id + "," + JSONObject.quote(t == null ? "Neznámá chyba" : t) + ",null)"); }

    private void spust(int id, Ukol u) { prace.execute(() -> { try { odpoved(id, u.udelej()); } catch (Exception e) { chyba(id, e.getMessage()); } }); }

    private String verze() throws Exception { return a.getPackageManager().getPackageInfo(a.getPackageName(), 0).versionName; }

    private File soubor() { return new File(a.getCacheDir(), "nova.apk"); }

    @JavascriptInterface
    public void verze(int id) { spust(id, this::verze); }

    @JavascriptInterface
    public void zjisti(int id) { spust(id, this::zjistiNovou); }

    private Object zjistiNovou() throws Exception {
        HttpURLConnection c = spoj(API);
        String t;
        try (InputStream i = c.getInputStream()) { t = new String(precti(i, NEJVIC), StandardCharsets.UTF_8); } finally { c.disconnect(); }
        JSONObject j = new JSONObject(t);
        String ted = verze(), znacka = j.getString("tag_name");
        url = null;
        if (znacka.matches("v?\\d+\\.\\d+\\.\\d+") && novejsi(znacka, ted)) {
            JSONArray s = j.getJSONArray("assets");
            for (int k = 0; k < s.length(); k++) {
                JSONObject q = s.getJSONObject(k);
                String u = q.getString("browser_download_url"), d = q.optString("digest", "");
                if (!q.getString("name").endsWith(".apk") || !u.startsWith(ODKUD)) continue;
                url = u; velikost = q.getLong("size"); otisk = d.matches("sha256:[0-9a-f]{64}") ? d.substring(7) : null;
            }
        }
        JSONObject o = new JSONObject().put("ted", ted).put("nova", JSONObject.NULL);
        return url == null ? o : o.put("nova", znacka.replaceFirst("^v", "")).put("mb", Math.round(velikost / 1048576.0));
    }

    static boolean novejsi(String x, String y) {
        String[] p = x.replaceFirst("^v", "").split("\\."), q = y.replaceFirst("^v", "").split("\\.");
        for (int i = 0; i < 3; i++) {
            int m = i < p.length ? Integer.parseInt(p[i]) : 0, n = i < q.length ? Integer.parseInt(q[i]) : 0;
            if (m != n) return m > n;
        }
        return false;
    }

    private static HttpURLConnection spoj(String u) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(u).openConnection();
        c.setConnectTimeout(15000); c.setReadTimeout(30000);
        c.setRequestProperty("User-Agent", "lomnice-3d");
        int k = c.getResponseCode();
        if (k != 200) { c.disconnect(); throw new IOException("GitHub odpověděl " + k); }
        return c;
    }

    private static byte[] precti(InputStream i, int max) throws IOException {
        ByteArrayOutputStream o = new ByteArrayOutputStream();
        byte[] b = new byte[16384];
        for (int n; (n = i.read(b)) > 0; ) { o.write(b, 0, n); if (o.size() > max) throw new IOException("Soubor je moc velký"); }
        return o.toByteArray();
    }

    @JavascriptInterface
    public void stahni(int id) {
        spust(id, () -> {
            if (url == null) zjistiNovou();
            if (url == null) throw new IOException("Žádná novější verze není");
            File cast = new File(a.getCacheDir(), "nova.cast");
            MessageDigest h = MessageDigest.getInstance("SHA-256");
            HttpURLConnection c = spoj(url);
            long n = 0; int p0 = -1;
            try (InputStream i = c.getInputStream(); OutputStream o = new FileOutputStream(cast)) {
                byte[] b = new byte[65536];
                for (int k; (k = i.read(b)) > 0; ) {
                    o.write(b, 0, k); h.update(b, 0, k); n += k;
                    int p = (int) Math.min(100, n * 100 / Math.max(1, velikost));
                    if (p != p0) { p0 = p; js("window.__mostP&&__mostP(" + p + ")"); }
                }
            } finally { c.disconnect(); }
            StringBuilder s = new StringBuilder();
            for (byte x : h.digest()) s.append(String.format("%02x", x));
            if (n != velikost || otisk != null && !otisk.contentEquals(s)) { cast.delete(); throw new IOException("Soubor se nestáhl celý, zkus to znovu"); }
            soubor().delete();
            if (!cast.renameTo(soubor())) throw new IOException("Soubor se nepodařilo uložit");
            return new JSONObject();
        });
    }

    /** Instaluje systém a sám ověří podpis; uživatel instalaci potvrzuje v jeho okně. */
    @JavascriptInterface
    public void instaluj(int id) {
        spust(id, () -> {
            File f = soubor();
            if (!f.exists()) throw new IOException("Nejdřív je potřeba verzi stáhnout");
            if (!a.getPackageManager().canRequestPackageInstalls()) {
                a.startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + a.getPackageName())));
                return new JSONObject().put("povolit", true);
            }
            PackageInstaller pi = a.getPackageManager().getPackageInstaller();
            PackageInstaller.SessionParams sp = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
            sp.setAppPackageName(a.getPackageName());
            int cislo = pi.createSession(sp);
            try (PackageInstaller.Session s = pi.openSession(cislo)) {
                try (InputStream i = new FileInputStream(f); OutputStream o = s.openWrite("hra", 0, f.length())) {
                    byte[] b = new byte[65536];
                    for (int k; (k = i.read(b)) > 0; ) o.write(b, 0, k);
                    s.fsync(o);
                }
                int priznaky = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0);
                s.commit(PendingIntent.getBroadcast(a, cislo, new Intent(a, Instalace.class), priznaky).getIntentSender());
            }
            return new JSONObject();
        });
    }

    /** Výsledek instalace od systému. */
    static void stav(int k, String zprava) {
        Most m = posledni;
        if (m == null || k == PackageInstaller.STATUS_FAILURE_ABORTED) return;
        boolean podpis = k == PackageInstaller.STATUS_FAILURE_CONFLICT || zprava != null && zprava.contains("INSTALL_FAILED_UPDATE_INCOMPATIBLE");
        m.js("window.__mostI&&__mostI(" + JSONObject.quote(podpis ? "Tahle verze má jiný podpis. Exportuj si hru, odinstaluj ji a nainstaluj novou z GitHubu." : "Instalace se nepovedla.") + ")");
    }

    @JavascriptInterface
    public void uloz(int id, String jmeno, String t) {
        a.runOnUiThread(() -> {
            if (cekaUloz != 0) odpoved(cekaUloz, Boolean.FALSE);
            cekaUloz = id; text = t;
            try { a.startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/json").putExtra(Intent.EXTRA_TITLE, jmeno), ULOZ); }
            catch (Exception e) { cekaUloz = 0; text = null; chyba(id, "V telefonu není aplikace na soubory"); }
        });
    }

    @JavascriptInterface
    public void otevri(int id) {
        a.runOnUiThread(() -> {
            if (cekaOtevri != 0) odpoved(cekaOtevri, null);
            cekaOtevri = id;
            try { a.startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"), OTEVRI); }
            catch (Exception e) { cekaOtevri = 0; chyba(id, "V telefonu není aplikace na soubory"); }
        });
    }

    void vysledek(int co, int kod, Intent d) {
        Uri u = kod == Activity.RESULT_OK && d != null ? d.getData() : null;
        if (co == ULOZ && cekaUloz != 0) {
            int id = cekaUloz; String t = text; cekaUloz = 0; text = null;
            if (u == null) { odpoved(id, Boolean.FALSE); return; }
            spust(id, () -> {
                try (OutputStream o = a.getContentResolver().openOutputStream(u, "wt")) { if (o == null) throw new IOException("Soubor nejde zapsat"); o.write(t.getBytes(StandardCharsets.UTF_8)); }
                return Boolean.TRUE;
            });
        }
        if (co == OTEVRI && cekaOtevri != 0) {
            int id = cekaOtevri; cekaOtevri = 0;
            if (u == null) { odpoved(id, null); return; }
            spust(id, () -> { try (InputStream i = a.getContentResolver().openInputStream(u)) { if (i == null) throw new IOException("Soubor nejde otevřít"); return new String(precti(i, NEJVIC), StandardCharsets.UTF_8); } });
        }
    }
}
