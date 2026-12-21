using System.Text;
using EngineerBurgerSms.Models;
using SQLite;

namespace EngineerBurgerSms.Services;

public class DatabaseService
{
    private SQLiteAsyncConnection? _db;
    private readonly SemaphoreSlim _initializationLock = new(1, 1);
    private readonly string _dbPath =
        Path.Combine(FileSystem.AppDataDirectory, "engineer_burger.db3");

    public async Task InitializeAsync()
    {
        await _initializationLock.WaitAsync();
        try
        {
            if (_db is not null) return;

            var db = new SQLiteAsyncConnection(_dbPath);
            await db.CreateTableAsync<CustomerRecord>();
            await db.CreateTableAsync<CallEvent>();
            await db.CreateTableAsync<SmsLogEntry>();
            await db.CreateTableAsync<AppSettings>();

            // Seuls les paramètres par défaut (AutoSmsEnabled = false) sont créés.
            // Aucun contact ni appel fictif n'est inséré.
            var settings = await db.Table<AppSettings>().FirstOrDefaultAsync();
            if (settings is null)
            {
                await db.InsertAsync(new AppSettings { AutoSmsEnabled = false });
            }

            _db = db;
        }
        finally
        {
            _initializationLock.Release();
        }
    }

    public async Task<AppSettings> GetSettingsAsync()
    {
        await InitializeAsync();
        return await _db!.Table<AppSettings>().FirstOrDefaultAsync()
               ?? new AppSettings { AutoSmsEnabled = false };
    }

    public async Task SaveSettingsAsync(AppSettings settings)
    {
        await InitializeAsync();
        settings.Id = 1;
        await _db!.InsertOrReplaceAsync(settings);
    }

    public async Task<List<CustomerRecord>> GetCustomersAsync()
    {
        await InitializeAsync();
        return await _db!.Table<CustomerRecord>()
            .OrderByDescending(c => c.LastCallAt)
            .ToListAsync();
    }

    public async Task<List<CallEvent>> GetCallEventsAsync()
    {
        await InitializeAsync();
        return await _db!.Table<CallEvent>()
            .OrderByDescending(e => e.OccurredAt)
            .ToListAsync();
    }

    public async Task<List<SmsLogEntry>> GetSmsLogsAsync()
    {
        await InitializeAsync();
        return await _db!.Table<SmsLogEntry>()
            .OrderByDescending(l => l.SentAt)
            .ToListAsync();
    }

    public async Task LogCallAsync(string rawPhone, string direction, string simSlotLabel, DateTime? timestamp = null)
    {
        await InitializeAsync();
        var phone = NormalizePhone(rawPhone);
        if (string.IsNullOrWhiteSpace(phone)) return;

        var when = timestamp ?? DateTime.Now;
        var existing = await _db!.Table<CustomerRecord>()
            .FirstOrDefaultAsync(c => c.PhoneNumber == phone);

        if (existing is null)
        {
            await _db.InsertAsync(new CustomerRecord
            {
                PhoneNumber = phone,
                CallCount = 1,
                LastCallAt = when,
                LastCallDirection = direction,
                LastSimSlotLabel = simSlotLabel
            });
        }
        else
        {
            existing.CallCount += 1;
            existing.LastCallAt = when;
            existing.LastCallDirection = direction;
            existing.LastSimSlotLabel = simSlotLabel;
            await _db.UpdateAsync(existing);
        }

        await _db.InsertAsync(new CallEvent
        {
            PhoneNumber = phone,
            Direction = direction,
            SimSlotLabel = simSlotLabel,
            OccurredAt = when,
            HourOfDay = when.Hour
        });
    }

    public async Task<CustomerRecord?> GetCustomerByPhoneAsync(string rawPhone)
    {
        await InitializeAsync();
        var phone = NormalizePhone(rawPhone);
        return await _db!.Table<CustomerRecord>()
            .FirstOrDefaultAsync(c => c.PhoneNumber == phone);
    }

    public async Task UpdateCustomerAsync(CustomerRecord customer)
    {
        await InitializeAsync();
        customer.CustomerName = (customer.CustomerName ?? string.Empty).Trim();
        await _db!.UpdateAsync(customer);
    }

    public async Task DeleteCustomerAsync(string phoneNumber)
    {
        await InitializeAsync();
        await _db!.ExecuteAsync("DELETE FROM Customers WHERE PhoneNumber = ?", phoneNumber);
        await _db!.ExecuteAsync("DELETE FROM CallEvents WHERE PhoneNumber = ?", phoneNumber);
    }

    public async Task AddSmsLogAsync(SmsLogEntry log)
    {
        await InitializeAsync();
        await _db!.InsertAsync(log);

        if (log.Status == "Sent")
        {
            var customer = await _db.Table<CustomerRecord>()
                .FirstOrDefaultAsync(c => c.PhoneNumber == log.PhoneNumber);
            if (customer is not null)
            {
                customer.SmsSentCount += 1;
                customer.LastSmsAt = log.SentAt;
                await _db.UpdateAsync(customer);
            }
        }
    }

    public static string BuildMessageText(AppSettings settings, string? customerName)
    {
        var template = (settings.MessageTemplate ?? string.Empty).Trim();
        var cleanName = (customerName ?? string.Empty).Trim();
        if (string.IsNullOrEmpty(template)) return string.Empty;

        if (template.Contains("{nom}"))
        {
            return settings.AppendNameEnabled && !string.IsNullOrEmpty(cleanName)
                ? template.Replace("{nom}", cleanName)
                : template.Replace(" {nom}", "").Replace("{nom}", "").Trim();
        }

        return settings.AppendNameEnabled && !string.IsNullOrEmpty(cleanName)
            ? $"{template} {cleanName}"
            : template;
    }

    public async Task<string> ExportCsvAsync()
    {
        var customers = await GetCustomersAsync();
        var calls = await GetCallEventsAsync();
        var logs = await GetSmsLogsAsync();

        var sb = new StringBuilder();
        sb.AppendLine("Type,Telephone,Nom,Appels,SmsEnvoyes,DernierAppel,DernierSms,Exclu");
        foreach (var c in customers)
        {
            sb.AppendLine($"CLIENT,\"{c.PhoneNumber}\",\"{c.CustomerName}\",{c.CallCount},{c.SmsSentCount},{c.LastCallAt:O},{c.LastSmsAt:O},{(c.ExcludeFromSms ? "OUI" : "NON")}");
        }
        sb.AppendLine();
        sb.AppendLine("Type,Telephone,Direction,SIM,Date");
        foreach (var ev in calls)
        {
            sb.AppendLine($"APPEL,\"{ev.PhoneNumber}\",{ev.Direction},{ev.SimSlotLabel},{ev.OccurredAt:O}");
        }
        sb.AppendLine();
        sb.AppendLine("Type,Telephone,Nom,SIM,Operateur,Statut,Date,Message");
        foreach (var l in logs)
        {
            var msg = l.MessageText.Replace("\"", "'").Replace("\n", " | ");
            sb.AppendLine($"SMS,\"{l.PhoneNumber}\",\"{l.CustomerName}\",{l.SimSlotLabel},{l.SimCarrier},{l.Status},{l.SentAt:O},\"{msg}\"");
        }

        var path = Path.Combine(FileSystem.CacheDirectory, $"EngineerBurger_Backup_{DateTime.Now:yyyyMMdd_HHmm}.csv");
        await File.WriteAllTextAsync(path, sb.ToString(), new UTF8Encoding(true));
        return path;
    }

    private static string NormalizePhone(string raw)
    {
        var trimmed = raw.Trim();
        var plus = trimmed.StartsWith('+');
        var digits = new string(trimmed.Where(char.IsDigit).ToArray());
        return plus ? $"+{digits}" : digits;
    }
}
