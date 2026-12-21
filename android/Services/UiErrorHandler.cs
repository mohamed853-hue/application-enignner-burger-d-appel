namespace EngineerBurgerSms.Services;

public static class UiErrorHandler
{
    public static Task ShowAsync(Page page, string action, Exception exception)
    {
        System.Diagnostics.Debug.WriteLine(exception);
        return page.DisplayAlert(
            "Engineer Burger",
            $"Impossible de {action}.\n{exception.Message}",
            "OK");
    }
}
