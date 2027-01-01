using Misfits.Captives;
using Misfits.Core;
using Misfits.Finds;
using Misfits.Fort;
using Misfits.Units;
using Misfits.Work;

namespace Misfits.Views;

/// <summary>Everybody who has been uncovered and waits for a word (concept-art.md, "Who stays"), the best first.</summary>
public sealed record WhoStaysView(Seq<NewcomerView> All, RoomLeft Beds, RoomLeft Pens);

/// <param name="Taken">So many of them are.</param>
public sealed record RoomLeft(int Taken, int All);

/// <param name="WeeksLeft">With this one.</param>
/// <param name="IsLeaving">They were turned away, and go when the week ends.</param>
/// <param name="WorksFrom">The attribute their main skill goes by.</param>
public sealed record NewcomerView(PersonView Who, int WeeksLeft, SourceView From, bool IsLeaving, AttributeView WorksFrom)
{
    public bool IsRecruit => Who.Standing == Standing.Merc;
}

/// <summary>What is left in the list. Stars add up; everything else narrows it.</summary>
public sealed record NewcomersBy(Seq<int> Stars, Standing? Kind = null, Key<Skill>? Skill = null, bool OnlyLeaving = false)
{
    public static readonly NewcomersBy Everybody = new([]);

    public NewcomersBy Turned(int star) => this with { Stars = Stars.Contains(star) ? Stars.Where(one => one != star).ToSeq() : [.. Stars, star] };
    public NewcomersBy Turned(Standing kind) => this with { Kind = Kind == kind ? null : kind };
}

public static class WhoStaysShown
{
    private static readonly Derived<TheGame, WhoStaysView> All = new("who stays", (reading, _) => new(
        reading.WhoWaits().Select(one => Of(reading, one.Unit, one.Waiting)).OrderByDescending(one => one.Who.Star).ThenBy(one => one.WeeksLeft).ThenBy(one => one.Who.Unit).ToSeq(),
        new(reading.Beds(Standing.Merc) - reading.FreeBeds(Standing.Merc), reading.Beds(Standing.Merc)), new(reading.AllPens() - reading.FreePens(), reading.AllPens())));

    public static WhoStaysView WhoStaysView(this Reading reading) => reading.Get(All);

    public static Seq<NewcomerView> By(this Seq<NewcomerView> people, NewcomersBy by) => people.Where(one =>
        (by.Stars.Count == 0 || by.Stars.Contains(one.Who.Star.Whole)) && (by.Kind is null || one.Who.Standing == by.Kind) && (!by.OnlyLeaving || one.IsLeaving)
        && (by.Skill is not { } skill || one.Who.Skills.Any(own => own.Skill == skill))).ToSeq();

    private static NewcomerView Of(Reading reading, Id<Unit> unit, Waiting waiting)
    {
        PersonView who = reading.PersonView(unit);
        Key<AttributeKind> from = reading.Def(who.Skills[0].Skill).Attribute;
        return new(who, waiting.WeeksLeft, FortuneShown.From(waiting.From), waiting.IsTurnedAway, who.Attributes.First(attribute => attribute.Attribute == from));
    }
}
