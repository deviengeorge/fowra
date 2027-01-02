package app.vercel.fowra;

import android.Manifest;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import androidx.core.app.NotificationCompat;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

/** The ongoing notification that counts up while someone is playing. */
@CapacitorPlugin(name = "Timer", permissions = @Permission(alias = "notify", strings = Manifest.permission.POST_NOTIFICATIONS))
public class TimerPlugin extends Plugin {

    static final int TIMER_ID = 1;

    @PluginMethod
    public void show(PluginCall call) {
        if (Build.VERSION.SDK_INT >= 33 && getPermissionState("notify") != PermissionState.GRANTED) {
            requestPermissionForAlias("notify", call, "answered");
        } else {
            post(call);
        }
    }

    @PermissionCallback
    private void answered(PluginCall call) {
        if (getPermissionState("notify") == PermissionState.GRANTED) post(call);
        else call.resolve();
    }

    private void post(PluginCall call) {
        Context context = getContext();
        Notification notification = builder(context, "timer", call.getString("channel"), NotificationManager.IMPORTANCE_LOW)
            .setContentTitle(call.getString("title"))
            .setContentText(call.getString("body"))
            .setWhen(call.getData().optLong("since"))
            .setShowWhen(true)
            .setUsesChronometer(true)
            .setOngoing(true)
            .setOnlyAlertOnce(true)
            .setCategory(NotificationCompat.CATEGORY_STOPWATCH)
            .build();
        manager(context).notify(TIMER_ID, notification);
        ReminderReceiver.cancel(context);
        ReminderReceiver.schedule(
            context,
            new Intent(context, ReminderReceiver.class)
                .putExtra("since", call.getData().optLong("since"))
                .putExtra("every", call.getData().optLong("every"))
                .putExtra("channel", call.getString("remindChannel"))
                .putExtra("title", call.getString("remindTitle"))
                .putExtra("body", call.getString("remindBody"))
        );
        call.resolve();
    }

    @PluginMethod
    public void hide(PluginCall call) {
        manager(getContext()).cancel(TIMER_ID);
        ReminderReceiver.cancel(getContext());
        call.resolve();
    }

    static NotificationManager manager(Context context) {
        return context.getSystemService(NotificationManager.class);
    }

    /** What every notification of ours shares; a tap brings the app back. */
    static NotificationCompat.Builder builder(Context context, String channel, String name, int importance) {
        if (Build.VERSION.SDK_INT >= 26) {
            manager(context).createNotificationChannel(new NotificationChannel(channel, name, importance));
        }
        Intent open = new Intent(context, MainActivity.class).setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP);
        return new NotificationCompat.Builder(context, channel)
            .setSmallIcon(R.drawable.ic_timer)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setContentIntent(PendingIntent.getActivity(context, 0, open, PendingIntent.FLAG_IMMUTABLE));
    }
}
