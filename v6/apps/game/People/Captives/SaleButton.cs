using Misfits.Core;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.People.Captives;

/// <summary>What the button with a captive's price says: it is the same in a row and beside the list (point 3459).</summary>
internal static class SaleButton
{
    /// <param name="sign">Large before its words. None: it stands in a row.</param>
    public static DeedButton.Says Of(ObeyingView captive, string? sign)
    {
        SaleView sale = captive.Sale;
        Line deed = sale switch
        {
            { IsSet: true } when captive.SoldNow => Line.Of("people/leaves-now"),
            { IsSet: true } when captive.Weeks is { } weeks => Line.Of("people/sells-in", ("weeks", Amount.Of(weeks))),
            { IsSet: true } => Line.Of("people/sells-later"),
            _ when captive.IsTrained => Line.Of("people/sell"),
            _ => Line.Of("people/sell-when-trained"),
        };
        return new(deed, sign, sale.IsForBuyer ? "buttons/hand-over-a-captive" : Signs.Numbers + "gold", Line.Of("people/gold", ("gold", sale.Gold)), captive.IsTrained ? Deed.Main : Deed.Plain, sale.IsSet);
    }
}
