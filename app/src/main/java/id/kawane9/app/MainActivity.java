package id.kawane9.app;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.Bundle;
import android.text.Editable;
import android.text.TextWatcher;
import android.view.View;
import android.view.ViewGroup;
import android.widget.BaseAdapter;
import android.widget.Button;
import android.widget.EditText;
import android.widget.HorizontalScrollView;
import android.widget.LinearLayout;
import android.widget.ListView;
import android.widget.TextView;
import android.widget.Toast;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * Kawan E9 v1.2 — layar utama NATIVE (Java), bukan WebView.
 *
 * Direktori 125 tempat (62 nodongbu, 18 shelter, 45 masjid) dirender
 * native dari data/places.json: salinan lokal di assets untuk offline,
 * disinkronkan online dari GitHub Pages (full online dengan cache
 * offline). Mode web lengkap (kalkulator, kamus, zonasi) tetap tersedia
 * lewat WebActivity.
 */
public class MainActivity extends Activity {

    private static final String DATA_URL =
            "https://kawan-e9.github.io/kawan-e9/data/places.json";
    private static final String CACHE_FILE = "places-cache.json";

    private static final int BG = Color.parseColor("#EAF0F6");
    private static final int INK = Color.parseColor("#0F172A");
    private static final int MUTED = Color.parseColor("#475569");
    private static final int ACCENT = Color.parseColor("#047857");

    static final class Place {
        String id, type, name, nameKr, region, addr, latin, phone, altPhone, note;
        String haystack() {
            return (name + " " + nameKr + " " + region + " " + addr + " " + latin
                    + " " + phone).toLowerCase(Locale.ROOT);
        }
        String typeLabel() {
            if ("nodongbu".equals(type)) return "Nodongbu";
            if ("shelter".equals(type)) return "Shelter";
            return "Masjid";
        }
    }

    private final List<Place> all = new ArrayList<>();
    private final List<Place> shown = new ArrayList<>();
    private PlaceAdapter adapter;
    private TextView statusView;
    private String typeFilter = "semua";
    private String query = "";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(buildUi());
        loadLocalData();
        applyFilter();
        syncOnline(false);
    }

    private int dp(int v) {
        return Math.round(v * getResources().getDisplayMetrics().density);
    }

    private GradientDrawable rounded(int color, int radiusDp) {
        GradientDrawable d = new GradientDrawable();
        d.setColor(color);
        d.setCornerRadius(dp(radiusDp));
        return d;
    }

    private TextView text(String s, float sp, int color, boolean bold) {
        TextView t = new TextView(this);
        t.setText(s);
        t.setTextSize(sp);
        t.setTextColor(color);
        if (bold) t.setTypeface(Typeface.DEFAULT_BOLD);
        return t;
    }

    private Button chip(String label, boolean active, View.OnClickListener click) {
        Button b = new Button(this);
        b.setText(label);
        b.setAllCaps(false);
        b.setTextSize(13);
        b.setTextColor(active ? Color.WHITE : INK);
        b.setBackground(rounded(active ? INK : Color.WHITE, 18));
        b.setPadding(dp(14), dp(6), dp(14), dp(6));
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        lp.setMargins(0, 0, dp(8), 0);
        b.setLayoutParams(lp);
        b.setOnClickListener(click);
        return b;
    }

    private View buildUi() {
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(BG);
        root.setPadding(dp(16), dp(12), dp(16), dp(8));
        root.setOnApplyWindowInsetsListener((v, insets) -> {
            v.setPadding(dp(16), dp(12) + insets.getSystemWindowInsetTop(),
                    dp(16), dp(8) + insets.getSystemWindowInsetBottom());
            return insets;
        });

        root.addView(text("Kawan E9", 26, INK, true));
        root.addView(text("Solusi di Setiap Situasi · 고용 · 쉼터 · 모스크", 13, MUTED, false));

        statusView = text("Memuat data…", 12, MUTED, false);
        statusView.setPadding(0, dp(4), 0, dp(8));
        root.addView(statusView);

        LinearLayout emergency = new LinearLayout(this);
        emergency.setOrientation(LinearLayout.HORIZONTAL);
        emergency.addView(emergencyButton("112\nPolisi", "112"));
        emergency.addView(emergencyButton("119\nAmbulans", "119"));
        emergency.addView(emergencyButton("1577-0071\nKonsultasi", "1577-0071"));
        root.addView(emergency);

        EditText search = new EditText(this);
        search.setHint("Cari kota, kantor, masjid, alamat…");
        search.setSingleLine(true);
        search.setBackground(rounded(Color.WHITE, 18));
        search.setPadding(dp(14), dp(10), dp(14), dp(10));
        LinearLayout.LayoutParams slp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        slp.setMargins(0, dp(12), 0, dp(10));
        search.setLayoutParams(slp);
        search.addTextChangedListener(new TextWatcher() {
            public void beforeTextChanged(CharSequence s, int a, int b, int c) {}
            public void onTextChanged(CharSequence s, int a, int b, int c) {
                query = s.toString().trim().toLowerCase(Locale.ROOT);
                applyFilter();
            }
            public void afterTextChanged(Editable s) {}
        });
        root.addView(search);

        HorizontalScrollView chipsScroll = new HorizontalScrollView(this);
        chipsScroll.setHorizontalScrollBarEnabled(false);
        LinearLayout chips = new LinearLayout(this);
        chips.setOrientation(LinearLayout.HORIZONTAL);
        chipsScroll.addView(chips);
        root.addView(chipsScroll);
        rebuildChips(chips);

        ListView list = new ListView(this);
        list.setDivider(null);
        list.setDividerHeight(dp(8));
        list.setClipToPadding(false);
        list.setPadding(0, dp(10), 0, dp(10));
        adapter = new PlaceAdapter();
        list.setAdapter(adapter);
        list.setOnItemClickListener((parent, view, pos, id) -> showDetail(shown.get(pos)));
        root.addView(list, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f));

        LinearLayout bottom = new LinearLayout(this);
        bottom.setOrientation(LinearLayout.HORIZONTAL);
        bottom.addView(chip("↻ Sinkron data online", false, v -> syncOnline(true)));
        bottom.addView(chip("Mode Web Lengkap", false,
                v -> startActivity(new Intent(this, WebActivity.class))));
        root.addView(bottom);
        return root;
    }

    private Button emergencyButton(String label, String number) {
        Button b = new Button(this);
        b.setText(label);
        b.setAllCaps(false);
        b.setTextSize(13);
        b.setTypeface(Typeface.DEFAULT_BOLD);
        b.setTextColor(Color.WHITE);
        b.setBackground(rounded(Color.parseColor("#B91C1C"), 18));
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(0,
                ViewGroup.LayoutParams.WRAP_CONTENT, 1f);
        lp.setMargins(0, 0, dp(8), 0);
        b.setLayoutParams(lp);
        b.setOnClickListener(v -> dial(number));
        return b;
    }

    private void rebuildChips(LinearLayout chips) {
        chips.removeAllViews();
        String[][] defs = {{"semua", "Semua (125)"}, {"nodongbu", "Nodongbu (62)"},
                {"shelter", "Shelter (18)"}, {"masjid", "Masjid (45)"}};
        for (String[] d : defs) {
            chips.addView(chip(d[1], d[0].equals(typeFilter), v -> {
                typeFilter = d[0];
                rebuildChips(chips);
                applyFilter();
            }));
        }
    }

    private void loadLocalData() {
        String json = readCacheFile();
        String source = "cache online";
        if (json == null) {
            json = readAsset("places.json");
            source = "data bawaan aplikasi";
        }
        if (json != null && parsePlaces(json)) {
            statusView.setText(all.size() + " tempat · " + source + " · menyinkronkan…");
        } else {
            statusView.setText("Data tidak terbaca. Ketuk Sinkron data online.");
        }
    }

    private String readAsset(String name) {
        try (InputStream in = getAssets().open(name)) {
            return readAll(in);
        } catch (Exception e) {
            return null;
        }
    }

    private String readCacheFile() {
        File f = new File(getFilesDir(), CACHE_FILE);
        if (!f.exists()) return null;
        try (InputStream in = new FileInputStream(f)) {
            return readAll(in);
        } catch (Exception e) {
            return null;
        }
    }

    private static String readAll(InputStream in) throws Exception {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        byte[] buf = new byte[8192];
        int n;
        while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
        return out.toString(StandardCharsets.UTF_8.name());
    }

    private boolean parsePlaces(String json) {
        try {
            JSONArray arr = new JSONObject(json).getJSONArray("places");
            List<Place> parsed = new ArrayList<>();
            for (int i = 0; i < arr.length(); i++) {
                JSONObject o = arr.getJSONObject(i);
                Place p = new Place();
                p.id = o.optString("id");
                p.type = o.optString("type");
                p.name = o.optString("name");
                p.nameKr = o.optString("nameKr");
                p.region = o.optString("region");
                p.addr = o.optString("addr");
                p.latin = o.optString("latin");
                p.phone = o.optString("phone");
                p.altPhone = o.optString("altPhone");
                p.note = o.optString("note");
                if (!p.name.isEmpty()) parsed.add(p);
            }
            if (parsed.isEmpty()) return false;
            all.clear();
            all.addAll(parsed);
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    /** Full online: ambil places.json terbaru dari GitHub Pages, simpan cache. */
    private void syncOnline(boolean manual) {
        new Thread(() -> {
            String json = null;
            try {
                HttpURLConnection conn =
                        (HttpURLConnection) new URL(DATA_URL).openConnection();
                conn.setConnectTimeout(8000);
                conn.setReadTimeout(8000);
                conn.setRequestProperty("User-Agent", "KawanE9App/1.2");
                if (conn.getResponseCode() == 200) {
                    try (InputStream in = conn.getInputStream()) {
                        json = readAll(in);
                    }
                }
                conn.disconnect();
            } catch (Exception ignored) {
            }
            final String fetched = json;
            runOnUiThread(() -> {
                if (fetched != null && parsePlaces(fetched)) {
                    try (FileOutputStream out =
                                 new FileOutputStream(new File(getFilesDir(), CACHE_FILE))) {
                        out.write(fetched.getBytes(StandardCharsets.UTF_8));
                    } catch (Exception ignored) {
                    }
                    applyFilter();
                    statusView.setText(all.size()
                            + " tempat · data online terbaru (tersimpan untuk offline)");
                    if (manual) toast("Data diperbarui dari online");
                } else {
                    statusView.setText(all.size()
                            + " tempat · offline, memakai data tersimpan");
                    if (manual) toast("Tidak ada koneksi; data tersimpan tetap dipakai");
                }
            });
        }).start();
    }

    private void applyFilter() {
        shown.clear();
        for (Place p : all) {
            if (!"semua".equals(typeFilter) && !typeFilter.equals(p.type)) continue;
            if (!query.isEmpty() && !p.haystack().contains(query)) continue;
            shown.add(p);
        }
        if (adapter != null) adapter.notifyDataSetChanged();
    }

    private final class PlaceAdapter extends BaseAdapter {
        public int getCount() { return shown.size(); }
        public Object getItem(int pos) { return shown.get(pos); }
        public long getItemId(int pos) { return pos; }

        public View getView(int pos, View convert, ViewGroup parent) {
            LinearLayout card;
            TextView title, sub, addr;
            if (convert instanceof LinearLayout) {
                card = (LinearLayout) convert;
                title = (TextView) card.getChildAt(0);
                sub = (TextView) card.getChildAt(1);
                addr = (TextView) card.getChildAt(2);
            } else {
                card = new LinearLayout(MainActivity.this);
                card.setOrientation(LinearLayout.VERTICAL);
                card.setBackground(rounded(Color.WHITE, 18));
                card.setPadding(dp(14), dp(12), dp(14), dp(12));
                title = text("", 15, INK, true);
                sub = text("", 12, ACCENT, true);
                addr = text("", 13, MUTED, false);
                card.addView(title);
                card.addView(sub);
                card.addView(addr);
            }
            Place p = shown.get(pos);
            title.setText(p.name);
            sub.setText(p.typeLabel() + " · " + p.region
                    + (p.phone.isEmpty() ? "" : " · ☎ " + p.phone));
            addr.setText(p.addr);
            return card;
        }
    }

    private void showDetail(Place p) {
        StringBuilder msg = new StringBuilder();
        if (!p.nameKr.isEmpty()) msg.append(p.nameKr).append("\n\n");
        msg.append(p.addr);
        if (!p.latin.isEmpty()) msg.append("\n").append(p.latin);
        if (!p.phone.isEmpty()) msg.append("\n\n☎ ").append(p.phone);
        if (!p.altPhone.isEmpty()) msg.append("\n☎ ").append(p.altPhone);
        if (!p.note.isEmpty()) msg.append("\n\n").append(p.note);

        AlertDialog.Builder b = new AlertDialog.Builder(this)
                .setTitle(p.name)
                .setMessage(msg.toString())
                .setNegativeButton("Tutup", null)
                .setNeutralButton("KakaoMap", (d, w) -> openUrl(
                        "https://map.kakao.com/link/search/" + Uri.encode(p.addr)));
        if (!p.phone.isEmpty()) {
            b.setPositiveButton("Telepon " + p.phone, (d, w) -> dial(p.phone));
        } else {
            b.setPositiveButton("Salin Alamat", (d, w) -> copy(p.addr));
        }
        b.show();
    }

    private void dial(String number) {
        try {
            startActivity(new Intent(Intent.ACTION_DIAL,
                    Uri.parse("tel:" + number.replaceAll("[^0-9+]", ""))));
        } catch (Exception e) {
            toast("Tidak bisa membuka dialer");
        }
    }

    private void openUrl(String url) {
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
        } catch (Exception e) {
            toast("Tidak bisa membuka tautan");
        }
    }

    private void copy(String value) {
        ClipboardManager cm = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
        if (cm != null) {
            cm.setPrimaryClip(ClipData.newPlainText("Kawan E9", value));
            toast("Alamat disalin");
        }
    }

    private void toast(String msg) {
        Toast.makeText(this, msg, Toast.LENGTH_SHORT).show();
    }
}
