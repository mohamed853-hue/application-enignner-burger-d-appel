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
        _customer.CustomerName = (NameEntry.Text ?? string.Empty).Trim();
        _customer.ExcludeFromSms = ExcludeSwitch.IsToggled;
        await _db.UpdateCustomerAsync(_customer);
        await Navigation.PopModalAsync();
    }

    private async void OnDeleteClicked(object? sender, EventArgs e)
    {
        var confirm = await DisplayAlert("Engineer Burger", "Supprimer ce contact et son historique d'appels ?", "Supprimer", "Annuler");
        if (!confirm) return;
        await _db.DeleteCustomerAsync(_customer.PhoneNumber);
        await Navigation.PopModalAsync();
    }

    private async void OnCancelClicked(object? sender, EventArgs e)
    {
        await Navigation.PopModalAsync();
    }
}
