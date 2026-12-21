using SQLite;

namespace EngineerBurgerSms.Models;

[Table("Customers")]
public class CustomerRecord
{
    [PrimaryKey, AutoIncrement]
    public int Id { get; set; }

    [Indexed(Unique = true)]
    public string PhoneNumber { get; set; } = string.Empty;

    public string CustomerName { get; set; } = string.Empty;
    public int CallCount { get; set; }
    public int SmsSentCount { get; set; }
    public DateTime LastCallAt { get; set; }
    public string LastCallDirection { get; set; } = "incoming"; // incoming | outgoing | missed
    public string LastSimSlotLabel { get; set; } = "SIM 1";
    public DateTime? LastSmsAt { get; set; }
    public bool ExcludeFromSms { get; set; }
}

[Table("CallEvents")]
public class CallEvent
{
    [PrimaryKey, AutoIncrement]
    public int Id { get; set; }

    [Indexed]
    public string PhoneNumber { get; set; } = string.Empty;
    public string Direction { get; set; } = "incoming";
    public string SimSlotLabel { get; set; } = "SIM 1";
    public DateTime OccurredAt { get; set; }
    public int HourOfDay { get; set; }
}

[Table("SmsLogs")]
public class SmsLogEntry
{
    [PrimaryKey, AutoIncrement]
    public int Id { get; set; }

    [Indexed]
    public string PhoneNumber { get; set; } = string.Empty;
    public string CustomerName { get; set; } = string.Empty;
    public string MessageText { get; set; } = string.Empty;
    public string SimSlotLabel { get; set; } = "SIM 1";
    public string SimCarrier { get; set; } = string.Empty;
    public DateTime SentAt { get; set; }
    public string Status { get; set; } = "Pending"; // Pending | Sent | Failed
    public string ErrorDetail { get; set; } = string.Empty;
}

[Table("AppSettings")]
public class AppSettings
{
    [PrimaryKey]
    public int Id { get; set; } = 1;

    public int SelectedSubscriptionId { get; set; } = -1;

    // CRITIQUE : STRICTEMENT FALSE / OFF PAR DÉFAUT
    public bool AutoSmsEnabled { get; set; } = false;

    public string MessageTemplate { get; set; } =
        "Merci pour votre commande chez Engineer Burger ! À bientôt. / شكراً لطلبكم من المهندس برغر ! نراكم قريباً.";

    public bool AppendNameEnabled { get; set; } = true;
    public int DelayHours { get; set; } = 24;
    public int BatchLimit { get; set; } = 20;
    public int CooldownDays { get; set; } = 7;
}

public class SimCardInfo
{
    public int SubscriptionId { get; set; }
    public int SlotIndex { get; set; }
    public string SlotLabel => $"SIM {SlotIndex + 1}";
    public string CarrierName { get; set; } = "Opérateur";
    public string DisplayLabel => $"{SlotLabel} - {CarrierName}";
}
