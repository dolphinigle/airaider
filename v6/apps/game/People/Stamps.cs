using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Views;

namespace Misfits.Game.People;

/// <summary>What the red stamp says over whoever isn't to be had: the same on every card (D-1103 point 4736).</summary>
internal static class Stamps
{
    public static (string Word, string? Weeks) Of(KitTools kit, StampView stamp) => (kit.Book.Say(stamp.Kind switch
    {
        StampKind.OnQuest => Line.Of("people/stamp/quest"),
        StampKind.OnLoan => Line.Of("people/stamp/loan"),
        StampKind.Busy => Line.Of("people/stamp/busy"),
        StampKind.Sold => Line.Of("people/stamp/sold"),
        StampKind.Leaves => Line.Of("people/stamp/leaves"),
        StampKind.ToPens => Line.Of("people/stamp/to-pens"),
        StampKind.Retires => Line.Of("people/stamp/retires"),
        _ => Line.Of("people/stamp/away"),
    }), stamp.Weeks is { } many ? kit.Book.Say(Line.Of("people/stamp/weeks", ("weeks", Amount.Of(many)))) : null);

    /// <summary>The stamp alone, for a card that isn't printed in one go. It stays red where the card is grey.</summary>
    /// <param name="face">What it goes over.</param>
    public static Control Over(KitTools kit, StampView stamp, Rect2 face)
    {
        Printing print = new();
        (string word, string? weeks) = Of(kit, stamp);
        print.Stamp(word, weeks, face);
        return print;
    }
}
