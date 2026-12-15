package id.kawane9.app;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.text.Editable;
import android.text.InputType;
import android.text.TextWatcher;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ArrayAdapter;
import android.widget.BaseAdapter;
import android.widget.Button;
import android.widget.CheckBox;
import android.widget.EditText;
import android.widget.FrameLayout;
import android.widget.HorizontalScrollView;
import android.widget.LinearLayout;
import android.widget.ListView;
import android.widget.ScrollView;
import android.widget.Spinner;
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
import java.text.NumberFormat;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * Kawan E9 v1.3 — SATU pengalaman native, WebView pensiun.
 *
 * Satu navigasi bawah: Tempat (125 direktori + status loket/libur +
 * darurat), Gaji (pesangon, lembur, kurs KRW→IDR), Kamus (frasa Korea
 * + suara), Zona (zonasi 5 wilayah + kuota pindah), Dokumen (checklist
 * tersimpan). Fitur yang dulu di "Mode Web Lengkap" kini native semua;
 * situs GitHub Pages tetap ada untuk web (TypeScript/JavaScript modular).
 * Data tempat full online dari GitHub Pages dengan cache offline.
 */
public class MainActivity extends Activity {

    private static final String DATA_URL =
            "https://kawan-e9.github.io/kawan-e9/data/places.json";
    private static final String CACHE_FILE = "places-cache.json";
    private static final ZoneId SEOUL = ZoneId.of("Asia/Seoul");

    private static final int BG = Color.parseColor("#EAF0F6");
    private static final int INK = Color.parseColor("#0F172A");
    private static final int MUTED = Color.parseColor("#475569");
    private static final int ACCENT = Color.parseColor("#047857");
    private static final int RED = Color.parseColor("#B91C1C");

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
    private TextView loketView;
    private String typeFilter = "semua";
    private String query = "";

    private FrameLayout content;
    private LinearLayout navBar;
    private int currentTab = 0;
    private static final String[] TAB_LABELS =
            {"Tempat", "Gaji", "Kamus", "Zona", "Dokumen"};
    private TextToSpeech tts;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(buildUi());
        loadLocalData();
        applyFilter();
        syncOnline(false);
        tts = new TextToSpeech(this, status -> {
            if (status == TextToSpeech.SUCCESS && tts != null) {
                tts.setLanguage(Locale.KOREAN);
            }
        });
    }

    @Override
    protected void onDestroy() {
        if (tts != null) { tts.stop(); tts.shutdown(); }
        super.onDestroy();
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

    private LinearLayout card() {
        LinearLayout c = new LinearLayout(this);
        c.setOrientation(LinearLayout.VERTICAL);
        c.setBackground(rounded(Color.WHITE, 18));
        c.setPadding(dp(14), dp(12), dp(14), dp(12));
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        lp.setMargins(0, 0, 0, dp(10));
        c.setLayoutParams(lp);
        return c;
    }

    private EditText numberInput(String hint, String preset) {
        EditText e = new EditText(this);
        e.setHint(hint);
        e.setText(preset);
        e.setSingleLine(true);
        e.setInputType(InputType.TYPE_CLASS_NUMBER | InputType.TYPE_NUMBER_FLAG_DECIMAL);
        e.setBackground(rounded(Color.parseColor("#F1F5F9"), 12));
        e.setPadding(dp(12), dp(10), dp(12), dp(10));
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        lp.setMargins(0, dp(4), 0, dp(8));
        e.setLayoutParams(lp);
        return e;
    }

    private static double num(EditText e) {
        try {
            return Math.max(0, Double.parseDouble(e.getText().toString().trim()));
        } catch (Exception ex) {
            return 0;
        }
    }

    private static String won(double v) {
        return NumberFormat.getInstance(new Locale("id", "ID"))
                .format(Math.round(v)) + " KRW";
    }

    // ---------------------------------------------------------------- UI

    private View buildUi() {
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(BG);
        root.setOnApplyWindowInsetsListener((v, insets) -> {
            v.setPadding(0, insets.getSystemWindowInsetTop(), 0,
                    insets.getSystemWindowInsetBottom());
            return insets;
        });

        LinearLayout header = new LinearLayout(this);
        header.setOrientation(LinearLayout.VERTICAL);
        header.setPadding(dp(16), dp(12), dp(16), dp(4));
        header.addView(text("Kawan E9", 26, INK, true));
        header.addView(text("Solusi di Setiap Situasi · 고용 · 쉼터 · 모스크",
                13, MUTED, false));
        root.addView(header);

        content = new FrameLayout(this);
        root.addView(content, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f));

        navBar = new LinearLayout(this);
        navBar.setOrientation(LinearLayout.HORIZONTAL);
        navBar.setBackgroundColor(Color.WHITE);
        navBar.setPadding(dp(8), dp(6), dp(8), dp(8));
        root.addView(navBar);
        rebuildNav();
        showTab(0);
        return root;
    }

    private void rebuildNav() {
        navBar.removeAllViews();
        for (int i = 0; i < TAB_LABELS.length; i++) {
            final int tab = i;
            Button b = new Button(this);
            b.setText(TAB_LABELS[i]);
            b.setAllCaps(false);
            b.setTextSize(13);
            b.setTypeface(tab == currentTab
                    ? Typeface.DEFAULT_BOLD : Typeface.DEFAULT);
            b.setTextColor(tab == currentTab ? Color.WHITE : MUTED);
            b.setBackground(rounded(tab == currentTab ? INK : Color.WHITE, 16));
            b.setPadding(dp(4), dp(8), dp(4), dp(8));
            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(0,
                    ViewGroup.LayoutParams.WRAP_CONTENT, 1f);
            lp.setMargins(dp(2), 0, dp(2), 0);
            b.setLayoutParams(lp);
            b.setOnClickListener(v -> showTab(tab));
            navBar.addView(b);
        }
    }

    private void showTab(int tab) {
        currentTab = tab;
        rebuildNav();
        content.removeAllViews();
        View page;
        switch (tab) {
            case 1: page = buildGajiTab(); break;
            case 2: page = buildKamusTab(); break;
            case 3: page = buildZonaTab(); break;
            case 4: page = buildDokumenTab(); break;
            default: page = buildTempatTab(); break;
        }
        content.addView(page, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT));
        if (tab == 0) { applyFilter(); refreshLoket(); }
    }

    private ScrollView scrollPage(LinearLayout inner) {
        inner.setOrientation(LinearLayout.VERTICAL);
        inner.setPadding(dp(16), dp(8), dp(16), dp(16));
        ScrollView sv = new ScrollView(this);
        sv.addView(inner);
        return sv;
    }

    // ------------------------------------------------------------ Tempat

    private View buildTempatTab() {
        LinearLayout page = new LinearLayout(this);
        page.setOrientation(LinearLayout.VERTICAL);
        page.setPadding(dp(16), dp(4), dp(16), dp(8));

        loketView = text("", 13, INK, true);
        loketView.setBackground(rounded(Color.WHITE, 14));
        loketView.setPadding(dp(12), dp(10), dp(12), dp(10));
        page.addView(loketView);
        refreshLoket();

        statusView = text(all.isEmpty() ? "Memuat data…"
                : all.size() + " tempat", 12, MUTED, false);
        statusView.setPadding(0, dp(6), 0, dp(8));
        page.addView(statusView);

        LinearLayout emergency = new LinearLayout(this);
        emergency.setOrientation(LinearLayout.HORIZONTAL);
        emergency.addView(emergencyButton("112\nPolisi", "112"));
        emergency.addView(emergencyButton("119\nAmbulans", "119"));
        emergency.addView(emergencyButton("1577-0071\nKonsultasi", "1577-0071"));
        page.addView(emergency);

        EditText search = new EditText(this);
        search.setHint("Cari kota, kantor, masjid, alamat…");
        search.setText(query);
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
        page.addView(search);

        HorizontalScrollView chipsScroll = new HorizontalScrollView(this);
        chipsScroll.setHorizontalScrollBarEnabled(false);
        LinearLayout chips = new LinearLayout(this);
        chips.setOrientation(LinearLayout.HORIZONTAL);
        chipsScroll.addView(chips);
        page.addView(chipsScroll);
        rebuildChips(chips);

        ListView list = new ListView(this);
        list.setDivider(null);
        list.setDividerHeight(dp(8));
        list.setClipToPadding(false);
        list.setPadding(0, dp(10), 0, dp(10));
        adapter = new PlaceAdapter();
        list.setAdapter(adapter);
        list.setOnItemClickListener((parent, view, pos, id) -> showDetail(shown.get(pos)));
        page.addView(list, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f));

        LinearLayout bottom = new LinearLayout(this);
        bottom.setOrientation(LinearLayout.HORIZONTAL);
        bottom.addView(chip("↻ Sinkron data online", false, v -> syncOnline(true)));
        page.addView(bottom);
        return page;
    }

    /** Status loket nodongbu + libur terdekat (dulu di Mode Web). */
    private void refreshLoket() {
        if (loketView == null) return;
        ZonedDateTime now = ZonedDateTime.now(SEOUL);
        LocalDate today = now.toLocalDate();
        int mins = now.getHour() * 60 + now.getMinute();
        int dow = today.getDayOfWeek().getValue(); // 1=Senin .. 7=Minggu
        boolean weekend = dow >= 6;
        String todayHol = null;
        String nextHol = null;
        for (String[] h : NativeData.HOLIDAYS) {
            if (h[0].equals(today.toString())) todayHol = h[1];
            if (nextHol == null && h[0].compareTo(today.toString()) >= 0) {
                nextHol = h[0] + " (" + h[1].split(" \\(")[0] + ")";
            }
        }
        String status;
        if (todayHol != null) status = "🔴 Libur Nasional · Loket Tutup";
        else if (weekend) status = "🔴 Akhir Pekan · Loket Tutup";
        else if (mins >= 720 && mins < 780) status = "🟠 Istirahat Siang (12.00–13.00)";
        else if (mins >= 540 && mins < 1080) status = "🟢 Loket Nodongbu BUKA";
        else status = "⚪ Di Luar Jam Loket";
        String clock = String.format(Locale.ROOT, "%02d:%02d KST",
                now.getHour(), now.getMinute());
        loketView.setText(status + " · " + clock
                + "\nJam loket Sen–Jum 09.00–18.00 (istirahat 12.00–13.00)"
                + (nextHol != null ? "\nLibur terdekat: " + nextHol
                        : "\nData libur perlu diperbarui"));
    }

    private Button emergencyButton(String label, String number) {
        Button b = new Button(this);
        b.setText(label);
        b.setAllCaps(false);
        b.setTextSize(13);
        b.setTypeface(Typeface.DEFAULT_BOLD);
        b.setTextColor(Color.WHITE);
        b.setBackground(rounded(RED, 18));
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

    // -------------------------------------------------------------- Gaji

    private View buildGajiTab() {
        LinearLayout page = new LinearLayout(this);

        // Pesangon (퇴직금): gaji rata-rata × masa kerja (tahun)
        LinearLayout pes = card();
        pes.addView(text("Simulasi Pesangon (퇴직금)", 16, INK, true));
        pes.addView(text("Gaji rata-rata per bulan (KRW)", 12, MUTED, false));
        EditText wage = numberInput("mis. 2.500.000", "");
        pes.addView(wage);
        LinearLayout row = new LinearLayout(this);
        row.setOrientation(LinearLayout.HORIZONTAL);
        EditText years = numberInput("Tahun", "");
        EditText months = numberInput("Bulan", "");
        row.addView(years, new LinearLayout.LayoutParams(0,
                ViewGroup.LayoutParams.WRAP_CONTENT, 1f));
        row.addView(months, new LinearLayout.LayoutParams(0,
                ViewGroup.LayoutParams.WRAP_CONTENT, 1f));
        pes.addView(text("Masa kerja di tempat yang sama", 12, MUTED, false));
        pes.addView(row);
        TextView pesResult = text("", 14, ACCENT, true);
        pes.addView(chip("Hitung Pesangon", true, v -> {
            double w = num(wage);
            int totalMonths = (int) Math.min(50, num(years)) * 12
                    + (int) Math.min(11, num(months));
            if (!(w > 0)) {
                pesResult.setText("Isi gaji rata-rata per bulan terlebih dahulu.");
            } else if (totalMonths < 12) {
                pesResult.setText("Belum memenuhi syarat minimal 12 bulan "
                        + "(1 tahun penuh) di tempat kerja yang sama.");
            } else {
                pesResult.setText("Perkiraan Pesangon: "
                        + won(w * (totalMonths / 12.0))
                        + "\nEstimasi kasar; hitungan resmi mengikuti rata-rata "
                        + "gaji 3 bulan terakhir.");
            }
        }));
        pes.addView(pesResult);
        page.addView(pes);

        // Lembur: pokok 209 jam + 1,5× lembur/libur + 0,5× malam
        LinearLayout ot = card();
        ot.addView(text("Simulasi Gaji & Lembur", 16, INK, true));
        ot.addView(text("Patokan UMR 2026: 10.320 KRW/jam", 12, MUTED, false));
        ot.addView(text("Upah per jam (KRW)", 12, MUTED, false));
        EditText hourly = numberInput("10320", "10320");
        ot.addView(hourly);
        ot.addView(text("Jam lembur (1,5×)", 12, MUTED, false));
        EditText otHours = numberInput("40", "40");
        ot.addView(otHours);
        ot.addView(text("Jam kerja hari libur (1,5×)", 12, MUTED, false));
        EditText holHours = numberInput("16", "16");
        ot.addView(holHours);
        ot.addView(text("Jam malam 22.00–06.00 (tambahan 0,5×)", 12, MUTED, false));
        EditText nightHours = numberInput("0", "0");
        ot.addView(nightHours);
        TextView otResult = text("", 14, ACCENT, true);
        ot.addView(chip("Hitung Gaji", true, v -> {
            double hr = num(hourly);
            if (!(hr > 0)) {
                otResult.setText("Isi upah per jam (KRW) terlebih dahulu.");
                return;
            }
            double base = hr * 209;
            double extra = hr * 1.5 * (num(otHours) + num(holHours))
                    + hr * 0.5 * num(nightHours);
            otResult.setText("Total Gaji Kotor: " + won(base + extra)
                    + "\nPokok (209 jam): " + won(base)
                    + " + tunjangan lembur/libur/malam: " + won(extra));
        }));
        ot.addView(otResult);
        page.addView(ot);

        // Kurs KRW -> IDR (online, cache, manual)
        LinearLayout fx = card();
        fx.addView(text("Konverter Won ke Rupiah", 16, INK, true));
        fx.addView(text("Jumlah (KRW)", 12, MUTED, false));
        EditText fxWon = numberInput("2500000", "2500000");
        fx.addView(fxWon);
        fx.addView(text("Kurs 1 KRW (IDR)", 12, MUTED, false));
        SharedPreferences prefs = getSharedPreferences("kawan", MODE_PRIVATE);
        EditText fxRate = numberInput("11.30",
                String.valueOf(prefs.getFloat("fx_rate", 11.30f)));
        fx.addView(fxRate);
        TextView fxResult = text("", 15, ACCENT, true);
        TextView fxMeta = text("", 11, MUTED, false);
        Runnable fxCalc = () -> {
            double rate = num(fxRate);
            fxResult.setText(rate > 0
                    ? won(num(fxWon)) + " ≈ Rp " + NumberFormat
                            .getInstance(new Locale("id", "ID"))
                            .format(Math.round(num(fxWon) * rate))
                    : "Isi kurs 1 KRW (IDR) untuk melihat hasil konversi.");
        };
        TextWatcher fxWatch = new TextWatcher() {
            public void beforeTextChanged(CharSequence s, int a, int b, int c) {}
            public void onTextChanged(CharSequence s, int a, int b, int c) {
                fxCalc.run();
            }
            public void afterTextChanged(Editable s) {}
        };
        fxWon.addTextChangedListener(fxWatch);
        fxRate.addTextChangedListener(fxWatch);
        fxCalc.run();
        fx.addView(fxResult);
        fx.addView(chip("↻ Update Kurs Online", false,
                v -> fetchFxRate(fxRate, fxMeta, fxCalc)));
        fx.addView(fxMeta);
        page.addView(fx);
        fetchFxRate(fxRate, fxMeta, fxCalc);

        return scrollPage(page);
    }

    private void fetchFxRate(EditText fxRate, TextView fxMeta, Runnable fxCalc) {
        new Thread(() -> {
            double rate = 0;
            try {
                HttpURLConnection conn = (HttpURLConnection) new URL(
                        "https://open.er-api.com/v6/latest/KRW").openConnection();
                conn.setConnectTimeout(6000);
                conn.setReadTimeout(6000);
                if (conn.getResponseCode() == 200) {
                    String json;
                    try (InputStream in = conn.getInputStream()) {
                        json = readAll(in);
                    }
                    rate = new JSONObject(json).getJSONObject("rates")
                            .optDouble("IDR", 0);
                }
                conn.disconnect();
            } catch (Exception ignored) {
            }
            final double fetched = rate;
            runOnUiThread(() -> {
                if (fetched > 1) {
                    double clean = Math.round(fetched * 100) / 100.0;
                    getSharedPreferences("kawan", MODE_PRIVATE).edit()
                            .putFloat("fx_rate", (float) clean).apply();
                    fxRate.setText(String.valueOf(clean));
                    fxCalc.run();
                    ZonedDateTime now = ZonedDateTime.now(SEOUL);
                    fxMeta.setText("Kurs online: 1 KRW = Rp " + clean + " · "
                            + now.toLocalDate() + " "
                            + String.format(Locale.ROOT, "%02d:%02d KST",
                                    now.getHour(), now.getMinute())
                            + " (bisa beda tipis dari bank/remitansi)");
                } else {
                    fxMeta.setText("Mode offline · kurs tersimpan/manual dipakai");
                }
            });
        }).start();
    }

    // ------------------------------------------------------------- Kamus

    private String kamusCat = "ALL";
    private String kamusQuery = "";

    private View buildKamusTab() {
        LinearLayout page = new LinearLayout(this);
        page.setOrientation(LinearLayout.VERTICAL);
        page.setPadding(dp(16), dp(4), dp(16), dp(8));

        page.addView(text("Kamus Bahasa Korea Praktis", 17, INK, true));
        page.addView(text("Ketuk kartu untuk menyalin kalimat Korea, "
                + "tombol Suara untuk mendengar pelafalannya.", 12, MUTED, false));

        EditText search = new EditText(this);
        search.setHint("Cari frasa: mesin, lembur, gaji, terluka…");
        search.setSingleLine(true);
        search.setBackground(rounded(Color.WHITE, 18));
        search.setPadding(dp(14), dp(10), dp(14), dp(10));
        LinearLayout.LayoutParams slp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        slp.setMargins(0, dp(10), 0, dp(10));
        search.setLayoutParams(slp);
        page.addView(search);

        HorizontalScrollView chipsScroll = new HorizontalScrollView(this);
        chipsScroll.setHorizontalScrollBarEnabled(false);
        LinearLayout chips = new LinearLayout(this);
        chips.setOrientation(LinearLayout.HORIZONTAL);
        chipsScroll.addView(chips);
        page.addView(chipsScroll);

        ListView list = new ListView(this);
        list.setDivider(null);
        list.setDividerHeight(dp(8));
        list.setClipToPadding(false);
        list.setPadding(0, dp(10), 0, dp(10));
        page.addView(list, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f));

        final List<String[]> shownKamus = new ArrayList<>();
        BaseAdapter kamusAdapter = new BaseAdapter() {
            public int getCount() { return shownKamus.size(); }
            public Object getItem(int pos) { return shownKamus.get(pos); }
            public long getItemId(int pos) { return pos; }
            public View getView(int pos, View convert, ViewGroup parent) {
                LinearLayout c = card();
                c.setLayoutParams(new LinearLayout.LayoutParams(
                        ViewGroup.LayoutParams.MATCH_PARENT,
                        ViewGroup.LayoutParams.WRAP_CONTENT));
                String[] k = shownKamus.get(pos);
                c.addView(text(k[0], 10, ACCENT, true));
                c.addView(text(k[1], 16, INK, true));
                c.addView(text(k[2], 12, Color.parseColor("#1E40AF"), false));
                c.addView(text(k[3], 13, MUTED, false));
                LinearLayout actions = new LinearLayout(MainActivity.this);
                actions.setOrientation(LinearLayout.HORIZONTAL);
                actions.addView(chip("🔊 Suara", false, v -> speak(k[1])));
                actions.addView(chip("Salin", false, v -> copy(k[1])));
                c.addView(actions);
                return c;
            }
        };
        list.setAdapter(kamusAdapter);
        list.setOnItemClickListener((p, v, pos, id) -> copy(shownKamus.get(pos)[1]));

        Runnable applyKamus = () -> {
            shownKamus.clear();
            for (String[] k : NativeData.KAMUS) {
                if (!"ALL".equals(kamusCat) && !kamusCat.equals(k[0])) continue;
                String hay = (k[0] + " " + k[1] + " " + k[2] + " " + k[3])
                        .toLowerCase(Locale.ROOT);
                boolean ok = true;
                for (String token : kamusQuery.split("\\s+")) {
                    if (!token.isEmpty() && !hay.contains(token)) ok = false;
                }
                if (ok) shownKamus.add(k);
            }
            kamusAdapter.notifyDataSetChanged();
        };

        String[][] cats = {{"ALL", "Semua"}, {"NODONGBU", "Nodongbu"},
                {"PABRIK", "Pabrik"}, {"MEDIS", "Medis / Sanjae"},
                {"HARIAN", "Harian"}};
        Runnable[] rebuild = new Runnable[1];
        rebuild[0] = () -> {
            chips.removeAllViews();
            for (String[] c : cats) {
                chips.addView(chip(c[1], c[0].equals(kamusCat), v -> {
                    kamusCat = c[0];
                    rebuild[0].run();
                    applyKamus.run();
                }));
            }
        };
        rebuild[0].run();
        search.addTextChangedListener(new TextWatcher() {
            public void beforeTextChanged(CharSequence s, int a, int b, int c) {}
            public void onTextChanged(CharSequence s, int a, int b, int c) {
                kamusQuery = s.toString().trim().toLowerCase(Locale.ROOT);
                applyKamus.run();
            }
            public void afterTextChanged(Editable s) {}
        });
        applyKamus.run();
        return page;
    }

    private void speak(String korean) {
        if (tts != null) {
            tts.speak(korean, TextToSpeech.QUEUE_FLUSH, null, "kamus");
        } else {
            toast("Suara belum siap");
        }
    }

    // -------------------------------------------------------------- Zona

    private Spinner spinner(String[] items) {
        Spinner sp = new Spinner(this);
        ArrayAdapter<String> ad = new ArrayAdapter<>(this,
                android.R.layout.simple_spinner_dropdown_item, items);
        sp.setAdapter(ad);
        sp.setBackground(rounded(Color.parseColor("#F1F5F9"), 12));
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        lp.setMargins(0, dp(4), 0, dp(8));
        sp.setLayoutParams(lp);
        return sp;
    }

    private View buildZonaTab() {
        LinearLayout page = new LinearLayout(this);
        String[] zones = {
                "Zona 1 — 수도권 (Seoul, Gyeonggi, Incheon)",
                "Zona 2 — 충청권 (Daejeon, Sejong, Chungnam, Chungbuk)",
                "Zona 3 — 전라·제주권 (Gwangju, Jeonnam, Jeonbuk, Jeju)",
                "Zona 4 — 경북·강원권 (Daegu, Gyeongbuk, Gangwon)",
                "Zona 5 — 경남권 (Busan, Ulsan, Gyeongnam)"};

        LinearLayout zoneCard = card();
        zoneCard.addView(text("Aturan Zonasi 5 Wilayah", 16, INK, true));
        zoneCard.addView(text("Kebijakan zonasi 19 Oktober 2023 "
                + "(권역 내 사업장 변경): pindah tempat kerja umumnya "
                + "di dalam zona yang sama.", 12, MUTED, false));
        for (String z : zones) {
            int count = 0;
            for (Place p : all) {
                if ("nodongbu".equals(p.type)
                        && p.region.startsWith(z.substring(0, 6))) count++;
            }
            TextView row = text("• " + z + " — " + count + " nodongbu",
                    13, INK, false);
            row.setPadding(0, dp(3), 0, dp(3));
            zoneCard.addView(row);
        }
        zoneCard.addView(text("Periode izin kerja awal", 12, MUTED, false));
        Spinner period = spinner(new String[]{
                "Mulai 19 Okt 2023 ke atas", "Sebelum 19 Okt 2023"});
        zoneCard.addView(period);
        zoneCard.addView(text("Zona awal", 12, MUTED, false));
        Spinner from = spinner(zones);
        zoneCard.addView(from);
        zoneCard.addView(text("Zona tujuan", 12, MUTED, false));
        Spinner to = spinner(zones);
        zoneCard.addView(to);
        TextView zoneResult = text("", 14, INK, false);
        zoneCard.addView(chip("Cek Zonasi", true, v -> {
            String fromLabel = "Zona " + (from.getSelectedItemPosition() + 1);
            String toLabel = "Zona " + (to.getSelectedItemPosition() + 1);
            if (period.getSelectedItemPosition() == 1) {
                zoneResult.setText("✅ DIIZINKAN (izin awal sebelum 19 Okt 2023)\n"
                        + "Pindah ke " + toLabel + " umumnya tidak dibatasi "
                        + "zonasi ketat selama kuota & syarat kerja sesuai.");
            } else if (from.getSelectedItemPosition()
                    == to.getSelectedItemPosition()) {
                zoneResult.setText("✅ SESUAI ATURAN ZONASI ("
                        + fromLabel + " → " + toLabel + ")\n"
                        + "Pindah di dalam zona yang sama sesuai aturan "
                        + "zonasi mulai 19 Oktober 2023.");
            } else {
                zoneResult.setText("⚠️ BEDA ZONA (" + fromLabel + " → "
                        + toLabel + ") — PERLU CEK KETENTUAN\n"
                        + "Untuk izin awal mulai 19 Okt 2023 pindah umumnya "
                        + "dibatasi di dalam " + fromLabel + ". Tanyakan ke "
                        + "loket nodongbu atau hubungi 1350 sebelum mengambil "
                        + "penempatan di luar zona.");
            }
        }));
        zoneCard.addView(zoneResult);
        page.addView(zoneCard);

        LinearLayout quota = card();
        quota.addView(text("Cek Kuota Pindah Pabrik", 16, INK, true));
        quota.addView(text("Alasan keluar", 12, MUTED, false));
        Spinner reason = spinner(new String[]{
                "Kesepakatan bersama / kontrak habis",
                "Kesalahan perusahaan / kecelakaan kerja"});
        quota.addView(reason);
        quota.addView(text("Tahap kontrak", 12, MUTED, false));
        Spinner stage = spinner(new String[]{
                "Awal 3 tahun (maks. 3×)", "Perpanjangan (maks. 2×)"});
        quota.addView(stage);
        quota.addView(text("Kuota yang sudah terpakai", 12, MUTED, false));
        Spinner used = spinner(new String[]{"0", "1", "2", "3"});
        quota.addView(used);
        TextView quotaResult = text("", 14, INK, false);
        quota.addView(chip("Cek Kuota", true, v -> {
            if (reason.getSelectedItemPosition() == 1) {
                quotaResult.setText("✅ TIDAK MEMOTONG KUOTA PINDAH PABRIK\n"
                        + "Keluar akibat kesalahan perusahaan (gaji macet, "
                        + "pabrik tutup, kekerasan, pelanggaran mess) atau "
                        + "kecelakaan kerja/sakit tidak mengurangi kuota normal.");
            } else {
                int max = stage.getSelectedItemPosition() == 0 ? 3 : 2;
                int rem = Math.max(0, max - used.getSelectedItemPosition());
                quotaResult.setText("Sisa Kuota Normal: " + rem + " dari "
                        + max + " kali\n" + (rem > 0
                        ? "Masih ada jatah pindah reguler dengan laporan "
                                + "pelepasan kerja."
                        : "Kuota normal habis. Pindah berikutnya hanya bila "
                                + "kesalahan perusahaan/alasan sah."));
            }
        }));
        quota.addView(quotaResult);
        page.addView(quota);

        return scrollPage(page);
    }

    // ----------------------------------------------------------- Dokumen

    private View buildDokumenTab() {
        LinearLayout page = new LinearLayout(this);
        SharedPreferences prefs = getSharedPreferences("kawan", MODE_PRIVATE);

        LinearLayout check = card();
        check.addView(text("Checklist Dokumen", 16, INK, true));
        check.addView(text("Centang tersimpan di perangkat ini.", 12, MUTED, false));
        CheckBox[] boxes = new CheckBox[NativeData.DOC_CHECKLIST.length];
        for (int i = 0; i < NativeData.DOC_CHECKLIST.length; i++) {
            final int idx = i;
            CheckBox cb = new CheckBox(this);
            cb.setText(NativeData.DOC_CHECKLIST[i]);
            cb.setTextSize(14);
            cb.setTextColor(INK);
            cb.setChecked(prefs.getBoolean("doc_" + idx, false));
            cb.setPadding(dp(4), dp(8), dp(4), dp(8));
            cb.setOnCheckedChangeListener((btn, isChecked) ->
                    prefs.edit().putBoolean("doc_" + idx, isChecked).apply());
            boxes[i] = cb;
            check.addView(cb);
        }
        check.addView(chip("Salin Checklist", false, v -> {
            StringBuilder sb = new StringBuilder();
            for (int i = 0; i < boxes.length; i++) {
                sb.append(boxes[i].isChecked() ? "[x] " : "[ ] ")
                        .append(NativeData.DOC_CHECKLIST[i]).append("\n");
            }
            copy(sb.toString().trim());
        }));
        page.addView(check);

        LinearLayout move = card();
        move.addView(text("Batas Lapor Pindah Alamat (14 hari)", 16, INK, true));
        move.addView(text("Tanggal pindah (YYYY-MM-DD)", 12, MUTED, false));
        EditText moveDate = new EditText(this);
        moveDate.setText(LocalDate.now(SEOUL).toString());
        moveDate.setSingleLine(true);
        moveDate.setBackground(rounded(Color.parseColor("#F1F5F9"), 12));
        moveDate.setPadding(dp(12), dp(10), dp(12), dp(10));
        move.addView(moveDate);
        TextView moveResult = text("", 14, INK, false);
        move.addView(chip("Hitung Batas 14 Hari", true, v -> {
            try {
                LocalDate moved = LocalDate.parse(moveDate.getText().toString().trim());
                LocalDate limit = moved.plusDays(14);
                long diff = limit.toEpochDay() - LocalDate.now(SEOUL).toEpochDay();
                String status = diff > 0
                        ? "(sisa " + diff + " hari kalender dari hari ini KST)"
                        : diff == 0 ? "(batas terakhir hari ini KST)"
                        : "(sudah lewat " + Math.abs(diff) + " hari)";
                moveResult.setText("Perkiraan batas lapor: " + limit + " "
                        + status + "\nCek aturan resmi di 주민센터 / HiKorea.");
            } catch (Exception e) {
                moveResult.setText("Format tanggal: YYYY-MM-DD, mis. 2026-12-15");
            }
        }));
        move.addView(moveResult);
        page.addView(move);

        LinearLayout help = card();
        help.addView(text("Nomor Bantuan", 16, INK, true));
        String[][] numbers = {
                {"112", "Polisi"}, {"119", "Damkar / Ambulans"},
                {"1577-0071", "Konsultasi pekerja asing"},
                {"1345", "Imigrasi"}, {"1350", "Ketenagakerjaan"},
                {"1577-1366", "Danuri 24 jam"}, {"1339", "Bantuan medis"}};
        for (String[] n : numbers) {
            Button b = chip("☎ " + n[0] + " · " + n[1], false, v -> dial(n[0]));
            b.setGravity(Gravity.START | Gravity.CENTER_VERTICAL);
            help.addView(b);
        }
        page.addView(help);

        return scrollPage(page);
    }

    // -------------------------------------------------------------- Data

    private void loadLocalData() {
        String json = readCacheFile();
        String source = "cache online";
        if (json == null) {
            json = readAsset("places.json");
            source = "data bawaan aplikasi";
        }
        if (json != null && parsePlaces(json)) {
            if (statusView != null) {
                statusView.setText(all.size() + " tempat · " + source
                        + " · menyinkronkan…");
            }
        } else if (statusView != null) {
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
                conn.setRequestProperty("User-Agent", "KawanE9App/1.3");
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
                    if (statusView != null) {
                        statusView.setText(all.size()
                                + " tempat · data online terbaru (tersimpan untuk offline)");
                    }
                    if (manual) toast("Data diperbarui dari online");
                } else {
                    if (statusView != null) {
                        statusView.setText(all.size()
                                + " tempat · offline, memakai data tersimpan");
                    }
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
            toast("Disalin");
        }
    }

    private void toast(String msg) {
        Toast.makeText(this, msg, Toast.LENGTH_SHORT).show();
    }
}
