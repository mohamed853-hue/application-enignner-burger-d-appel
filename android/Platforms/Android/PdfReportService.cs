using Android.Graphics;
using Android.Graphics.Pdf;
using EngineerBurgerSms.Models;
using EngineerBurgerSms.Services;
using Paint = Android.Graphics.Paint;
using Color = Android.Graphics.Color;
using RectF = Android.Graphics.RectF;

namespace EngineerBurgerSms.Platforms.Android;

public class PdfReportService : IPdfExportService
{
    public Task<string> ExportReportPdfAsync(
        IReadOnlyList<CustomerRecord> customers,
        IReadOnlyList<CallEvent> callEvents,
        IReadOnlyList<SmsLogEntry> smsLogs,
        SimCardInfo? activeSim)
    {
        var doc = new PdfDocument();
        var page = doc.StartPage(new PdfDocument.PageInfo.Builder(595, 842, 1).Create());
        var canvas = page.Canvas!;

        // Fond crème mat et bandeau doré Engineer Burger
        canvas.DrawRect(0, 0, 595, 842, new Paint { Color = Color.ParseColor("#F9F6F0") });
        canvas.DrawRect(0, 0, 595, 96, new Paint { Color = Color.ParseColor("#FFB800") });

        // Mascotte officielle Engineer Burger dans l'en-tête PDF (si disponible)
        try
        {
            var logoBitmap = BitmapFactory.DecodeResource(Platform.AppContext.Resources, Resource.Drawable.logo_engineer_burger);
            if (logoBitmap is not null)
            {
                canvas.DrawBitmap(logoBitmap, null, new RectF(24, 16, 88, 80), null);
                logoBitmap.Recycle();
            }
        }
        catch { }

        var titlePaint = new Paint { Color = Color.ParseColor("#1E1B18"), TextSize = 20, FakeBoldText = true, AntiAlias = true };
        var sectionPaint = new Paint { Color = Color.ParseColor("#8C5E00"), TextSize = 14, FakeBoldText = true, AntiAlias = true };
        var bodyPaint = new Paint { Color = Color.ParseColor("#1E1B18"), TextSize = 11, AntiAlias = true };

        canvas.DrawText("Engineer Burger  |  المهندس برغر", 104, 44, titlePaint);
        canvas.DrawText($"Rapport généré le {DateTime.Now:dd/MM/yyyy HH:mm}  ·  SIM : {activeSim?.DisplayLabel ?? "Aucune"}", 104, 68, bodyPaint);

        int y = 132;
        canvas.DrawText($"Total appels : {callEvents.Count}   |   SMS envoyés : {smsLogs.Count(l => l.Status == "Sent")}   |   Clients : {customers.Count}", 32, y, titlePaint);
        y += 34;

        canvas.DrawText("Top Clients :", 32, y, sectionPaint);
        y += 22;
        var ranked = customers.Where(x => !x.ExcludeFromSms).OrderByDescending(x => x.CallCount).Take(14).ToList();
        if (ranked.Count == 0)
        {
            canvas.DrawText("Aucun appel enregistré pour le moment.", 32, y, bodyPaint);
            y += 20;
        }
        else
        {
            foreach (var c in ranked)
            {
                var name = string.IsNullOrWhiteSpace(c.CustomerName) ? "Sans nom" : c.CustomerName;
                canvas.DrawText($"{c.PhoneNumber}  -  {name}  ({c.CallCount} appels / {c.SmsSentCount} SMS)", 32, y, bodyPaint);
                y += 18;
            }
        }

        y += 18;
        canvas.DrawText("Heures de pointe :", 32, y, sectionPaint);
        y += 20;
        var peaks = callEvents.GroupBy(e => e.HourOfDay).OrderByDescending(g => g.Count()).Take(6).ToList();
        if (peaks.Count == 0)
        {
            canvas.DrawText("Aucune donnée horaire disponible.", 32, y, bodyPaint);
        }
        else
        {
            foreach (var p in peaks)
            {
                canvas.DrawText($"{p.Key:00}h00  :  {p.Count()} appel(s)", 32, y, bodyPaint);
                y += 16;
            }
        }

        doc.FinishPage(page);
        var path = System.IO.Path.Combine(FileSystem.CacheDirectory, $"EngineerBurger_Rapport_{DateTime.Now:yyyyMMdd_HHmm}.pdf");
        using (var fs = new FileStream(path, FileMode.Create, FileAccess.Write))
            doc.WriteTo(fs);
        doc.Close();
        return Task.FromResult(path);
    }
}
