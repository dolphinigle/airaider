using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.People;

/// <summary>The buttons for what can become of somebody. One is called the same wherever it stands.</summary>
internal static class DeedButtons
{
    public static WordButton Of(KitTools kit, PersonDeed deed, PersonView who, Action does, ButtonSize size)
    {
        (Line says, string sign, Deed look) = deed.Kind switch
        {
            DeedKind.Retires => (Line.Of("people/retire"), "buttons/let-go", Deed.Plain),
            DeedKind.Joins => (Line.Of("people/hire"), "buttons/hire", Deed.Main),
            DeedKind.IsCaptured => (Line.Of("people/capture"), "buttons/capture", Deed.Main),
            DeedKind.IsAskedToWait => (Line.Of("people/undo"), "buttons/take-off", Deed.Plain),
            DeedKind.Stays => (Line.Of("people/stay"), "buttons/let-go", Deed.Main),
            DeedKind.Leaves => (Line.Of("people/dismiss"), "buttons/dismiss", Deed.Plain),
            DeedKind.IsTurnedAway when who.Standing != Units.Standing.Captive => (Line.Of("people/dismiss"), "buttons/dismiss", Deed.Plain),
            _ => (Line.Of("people/let-go"), "buttons/let-go", Deed.Plain),
        };
        return new(kit, says, does, look, size, sign) { WhyNot = deed.WhyNot is { } why ? [why] : [] };
    }
}
