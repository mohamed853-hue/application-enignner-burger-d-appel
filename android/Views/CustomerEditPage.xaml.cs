using EngineerBurgerSms.Models;
using EngineerBurgerSms.Services;

namespace EngineerBurgerSms.Views;

public partial class CustomerEditPage : ContentPage
{
    private readonly DatabaseService _db;
    private readonly CustomerRecord _customer;

    public CustomerEditPage(DatabaseService db, CustomerRecord customer)
    {
        InitializeComponent();
        _db = db;
        _customer = customer;
        PhoneLabel.Text = customer.PhoneNumber;
        NameEntry.Text = customer.CustomerName;
        ExcludeSwitch.IsToggled = customer.ExcludeFromSms;
    }

    private async void OnSaveClicked(object? sender, EventArgs e)
    {
        try
        {
            _customer.CustomerName = (NameEntry.Text ?? string.Empty).Trim();
            _customer.ExcludeFromSms = ExcludeSwitch.IsToggled;
            await _db.UpdateCustomerAsync(_customer);
            await Navigation.PopModalAsync();
        }
        catch (Exception ex)
        {
            await UiErrorHandler.ShowAsync(this, "enregistrer le client", ex);
        }
    }

    private async void OnDeleteClicked(object? sender, EventArgs e)
    {
        try
        {
            var confirm = await DisplayAlert("Engineer Burger", "Supprimer ce contact et son historique d'appels ?", "Supprimer", "Annuler");
            if (!confirm) return;
            await _db.DeleteCustomerAsync(_customer.PhoneNumber);
            await Navigation.PopModalAsync();
        }
        catch (Exception ex)
        {
            await UiErrorHandler.ShowAsync(this, "supprimer le client", ex);
        }
    }

    private async void OnCancelClicked(object? sender, EventArgs e)
    {
        try
        {
            await Navigation.PopModalAsync();
        }
        catch (Exception ex)
        {
            await UiErrorHandler.ShowAsync(this, "fermer la fiche du client", ex);
        }
    }
}
