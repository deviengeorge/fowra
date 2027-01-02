package app.vercel.fowra;

import android.app.AlarmManager;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** "Did the players change?", every so often while the same crew is on. Works offline and with the app closed. */
public class ReminderReceiver extends BroadcastReceiver {

    static final int REMINDER_ID = 2;

    /** Rings at the next whole interval after `since`, so calling it again does not push the reminder away. */
    static void schedule(Context context, Intent reminder) {
        long every = reminder.getLongExtra("every", 0);
        if (every <= 0) return;
        long now = System.currentTimeMillis();
        long at = now + every - Math.max(0, now - reminder.getLongExtra("since", now)) % every;
        // inexact, so it needs no alarm permission: Android may hold it a few minutes while the phone sleeps
        context.getSystemService(AlarmManager.class).setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pending(context, reminder));
    }

    static void cancel(Context context) {
        context.getSystemService(AlarmManager.class).cancel(pending(context, new Intent(context, ReminderReceiver.class)));
        TimerPlugin.manager(context).cancel(REMINDER_ID);
    }

    private static PendingIntent pending(Context context, Intent reminder) {
        return PendingIntent.getBroadcast(context, 0, reminder, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    @Override
    public void onReceive(Context context, Intent reminder) {
        TimerPlugin.manager(context).notify(
            REMINDER_ID,
            TimerPlugin.builder(context, "reminder", reminder.getStringExtra("channel"), NotificationManager.IMPORTANCE_HIGH)
                .setContentTitle(reminder.getStringExtra("title"))
                .setContentText(reminder.getStringExtra("body"))
                .setAutoCancel(true)
                .build()
        );
        schedule(context, reminder);
    }
}
