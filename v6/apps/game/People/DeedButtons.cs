using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.People;

/// <summary>The buttons for what can become of somebody. One is called the same wherever it stands.</summary>
internal static class DeedButtons
{
    public static WordButton Of(KitTools kit, PersonDeed deed, PersonView who, Action does, ButtonSize size)
    {
        (Line says, string sign, Deed look) = LookOf(deed, who);
        return new(kit, says, does, look, size, sign) { WhyNot = WhyNot(deed) };
    }

    /// <summary>Its sign alone, as on somebody's own page (concept-art.md): it says its name under the pointer.</summary>
    public static SignButton Round(KitTools kit, PersonDeed deed, PersonView who, Action does, float size)
    {
        (Line says, string sign, _) = LookOf(deed, who);
        SignButton button = SignButton.WithIcon(kit, sign, says, does, size);
        button.WhyNot = WhyNot(deed);
        return button;
    }

    /// <summary>What can't be taken back is asked first. Null: it can, or it asks itself.</summary>
    public static Question? AsksFirst(PersonDeed deed, PersonView who)
    {
        (Line Title, Line Says)? asks = deed.Kind switch
        {
            DeedKind.Leaves => (Line.Of("people/asks/dismiss", ("name", who.Name)), Line.Of("people/asks/leaves-for-good")),
            DeedKind.Retires => (Line.Of("people/asks/retire", ("name", who.Name)), Line.Of("people/asks/leaves-for-good")),
            DeedKind.GoesFree => (Line.Of("people/asks/let-go", ("name", who.Name)), Line.Of("people/asks/leaves-for-good")),
            _ => null,
        };
        return asks is { } asked ? new(asked.Title, asked.Says, LookOf(deed, who).Says) { Stays = Line.Of("people/asks/keep"), Mood = Mood.Loss, About = About.PersonOrName } : null;
    }

    private static Seq<Line> WhyNot(PersonDeed deed) => deed.WhyNot is { } why ? [why] : [];

    private static (Line Says, string Sign, Deed Look) LookOf(PersonDeed deed, PersonView who) => deed.Kind switch
    {
        DeedKind.GoesToPens => (Line.Of("people/to-pens"), "buttons/back-to-the-pens", Deed.Plain),
        DeedKind.Retires => (Line.Of("people/retire"), "buttons/let-go", Deed.Plain),
        DeedKind.Joins => (Line.Of("people/hire"), "buttons/hire", Deed.Main),
        DeedKind.IsCaptured => (Line.Of("people/capture"), "buttons/capture", Deed.Main),
        DeedKind.IsAskedToWait => (Line.Of("people/undo"), "buttons/take-off", Deed.Plain),
        DeedKind.Stays => (Line.Of("people/stay"), "buttons/let-go", Deed.Main),
        DeedKind.IsCourted => (Line.Of("people/court"), "bonds/lovers", Deed.Plain),
        DeedKind.IsProposedTo => (Line.Of("people/propose"), "bonds/lovers", Deed.Main),
        DeedKind.IsCourtedNoMore => (Line.Of("people/court-no-more"), "bonds/broke-up", Deed.Plain),
        DeedKind.TriesForAChild => (Line.Of("people/try-for-a-child"), "bonds/family", Deed.Main),
        DeedKind.TriesNoMore => (Line.Of("people/try-no-more"), "bonds/family", Deed.Plain),
        DeedKind.Leaves => (Line.Of("people/dismiss"), "buttons/dismiss", Deed.Plain),
        DeedKind.IsTurnedAway when who.Standing != Units.Standing.Captive => (Line.Of("people/dismiss"), "buttons/dismiss", Deed.Plain),
        _ => (Line.Of("people/let-go"), "buttons/let-go", Deed.Plain),
    };
}
