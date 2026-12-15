package id.kawane9.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.widget.RemoteViews;

/**
 * Widget nomor darurat & bantuan Kawan E9 (2x3 tegak dan 2x2).
 * Setiap baris menelepon lewat ACTION_DIAL (pengguna tetap menekan tombol
 * panggil sendiri); ketuk judul/footer membuka aplikasi.
 * Nomor sama dengan yang tercantum di index.html.
 */
public abstract class EmergencyWidgetProvider extends AppWidgetProvider {

    protected abstract int layoutId();

    private static PendingIntent dial(Context context, String number, int requestCode) {
        Intent intent = new Intent(Intent.ACTION_DIAL, Uri.parse("tel:" + number));
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        return PendingIntent.getActivity(context, requestCode, intent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private static PendingIntent openApp(Context context, int requestCode) {
        Intent intent = new Intent(context, MainActivity.class);
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        return PendingIntent.getActivity(context, requestCode, intent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] appWidgetIds) {
        for (int id : appWidgetIds) {
            RemoteViews views = new RemoteViews(context.getPackageName(), layoutId());
            views.setOnClickPendingIntent(R.id.widget_row_polisi, dial(context, "112", id * 10 + 1));
            views.setOnClickPendingIntent(R.id.widget_row_damkar, dial(context, "119", id * 10 + 2));
            views.setOnClickPendingIntent(R.id.widget_row_konsultasi,
                    dial(context, "1577-0071", id * 10 + 3));
            views.setOnClickPendingIntent(R.id.widget_row_imigrasi, dial(context, "1345", id * 10 + 4));
            views.setOnClickPendingIntent(R.id.widget_row_danuri,
                    dial(context, "1577-1366", id * 10 + 5));
            views.setOnClickPendingIntent(R.id.widget_header, openApp(context, id * 10 + 6));
            views.setOnClickPendingIntent(R.id.widget_footer, openApp(context, id * 10 + 7));
            manager.updateAppWidget(id, views);
        }
    }
}
