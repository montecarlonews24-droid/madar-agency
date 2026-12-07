package com.montecarlo.madar

import android.Manifest
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.PeriodicWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.Worker
import androidx.work.WorkerParameters
import org.json.JSONArray
import java.time.LocalDate
import java.util.concurrent.TimeUnit

/** يفحص مرتين يومياً دفعات الشهر الحالي ويرسل إشعاراً واحداً في اليوم */
class ReminderWorker(ctx: Context, params: WorkerParameters) : Worker(ctx, params) {

    companion object {
        const val PREFS = "madar_reminders"
        private const val CHANNEL = "payments"

        fun schedule(ctx: Context) {
            val req = PeriodicWorkRequestBuilder<ReminderWorker>(12, TimeUnit.HOURS).build()
            WorkManager.getInstance(ctx)
                .enqueueUniquePeriodicWork("madar-reminders", ExistingPeriodicWorkPolicy.KEEP, req)
        }
    }

    override fun doWork(): Result {
        val ctx = applicationContext
        val prefs = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        val json = prefs.getString("items", null) ?: return Result.success()
        val today = LocalDate.now()
        if (prefs.getString("last", "") == today.toString()) return Result.success()

        val ym = "%d-%02d".format(today.year, today.monthValue)
        var due = 0
        var overdue = 0
        try {
            val arr = JSONArray(json)
            for (i in 0 until arr.length()) {
                val o = arr.getJSONObject(i)
                val bd = o.optInt("bd", 1).coerceIn(1, today.lengthOfMonth())
                val grace = o.optInt("g", 0).toLong()
                val inv = today.withDayOfMonth(bd)
                val dueDate = inv.plusDays(grace)
                val start = o.optString("start", "")
                if (start.isNotEmpty()) {
                    val s = runCatching { LocalDate.parse(start) }.getOrNull()
                    if (s != null && s.isAfter(inv)) continue
                }
                val paid = o.optJSONArray("paid")
                var isPaid = false
                if (paid != null) for (j in 0 until paid.length()) if (paid.optString(j) == ym) isPaid = true
                if (isPaid || today.isBefore(inv)) continue
                if (today.isAfter(dueDate)) overdue++ else due++
            }
        } catch (e: Exception) {
            return Result.success()
        }

        if (due + overdue > 0) notify(ctx, due, overdue)
        prefs.edit().putString("last", today.toString()).apply()
        return Result.success()
    }

    private fun notify(ctx: Context, due: Int, overdue: Int) {
        if (Build.VERSION.SDK_INT >= 33 &&
            ContextCompat.checkSelfPermission(ctx, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED
        ) return

        val nm = ctx.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        nm.createNotificationChannel(
            NotificationChannel(CHANNEL, "تذكيرات الدفعات", NotificationManager.IMPORTANCE_DEFAULT)
        )
        val open = PendingIntent.getActivity(
            ctx, 0, Intent(ctx, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP),
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
        )
        val text = buildString {
            append("${due + overdue} عميل لم يسددوا دفعة هذا الشهر")
            if (overdue > 0) append(" — منهم $overdue متأخر ⚠️")
        }
        val n = NotificationCompat.Builder(ctx, CHANNEL)
            .setSmallIcon(android.R.drawable.ic_dialog_info)
            .setContentTitle("تذكيرات الدفعات — مدار")
            .setContentText(text)
            .setStyle(NotificationCompat.BigTextStyle().bigText(text))
            .setContentIntent(open)
            .setAutoCancel(true)
            .build()
        try {
            NotificationManagerCompat.from(ctx).notify(1001, n)
        } catch (e: SecurityException) { }
    }
}
