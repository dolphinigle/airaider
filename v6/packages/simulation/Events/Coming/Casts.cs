using Misfits.Core;
using Misfits.Relations;
using Misfits.Retirement;
using Misfits.Units;
using Misfits.Work;

namespace Misfits.Events;

/// <summary>One way to tell an event: by whom it is told, and which of its stories.</summary>
/// <param name="Number">Of the story in the row, the first is 1.</param>
internal sealed record Telling(Event Row, int Number, Id<Unit>? A, Id<Unit>? B)
{
    public Story Story => Row.Stories[Number - 1];
}

/// <summary>Who could play in an event now, and which of its stories goes with them.</summary>
internal static class Casts
{
    private static readonly Derived<Key<Event>, Seq<Condition>> Asked = new("what an event asks", (reading, key) => reading.Def(key) is var row
        ? [.. row.After, .. row.When, .. Plays(UnitsModule.A, row.Cast.A), .. Plays(UnitsModule.B, row.Cast.B)] : []);

    /// <summary>None: it can't be told now. Of all who fit, anybody is as likely.</summary>
    /// <param name="of">What it tells of, if it isn't random.</param>
    public static Telling? Find(Reading reading, Dice dice, Event row, Fact? of)
    {
        Telling[][] all = [.. CastsOf(reading, row, of is null ? Cast.Nobody : Cast.Of(of))
            .Select(cast => (A: row.Cast.A is null ? (Id<Unit>?)null : cast.Who(UnitsModule.A), B: row.Cast.B is null ? (Id<Unit>?)null : cast.Who(UnitsModule.B)))
            .Where(cast => MayPlay(reading, row, cast.A, cast.B, of))
            .Select(cast => StoriesFor(reading, row, cast.A, cast.B).Select(number => new Telling(row, number, cast.A, cast.B)).ToArray())
            .Where(tellings => tellings.Length > 0)];
        return all.Length == 0 ? null : dice.Pick(dice.Pick(all));
    }

    private static IEnumerable<Cast> CastsOf(Reading reading, Event row, Cast start)
    {
        Seq<IRole> open = [.. row.Cast.A is null ? Array.Empty<IRole>() : [UnitsModule.A], .. row.Cast.B is null ? Array.Empty<IRole>() : [UnitsModule.B]];
        Seq<Condition> asked = reading.Get(Asked, row.Key);
        if (open.Count == 0) return reading.Holds(asked, start) ? [start] : [];
        // Nobody finds somebody who has left: who lives in this home now is asked of it.
        if (row.Cast.A != Played.Retired) return reading.Casts(asked, start, open);
        return row.When.OfType<RetiredLivesIn>().SelectMany(lives => reading.RetiredIn(lives.Home)).SelectMany(unit => reading.Casts(asked, start.With(UnitsModule.A, unit), open));
    }

    private static IEnumerable<Condition> Plays(Role<Id<Unit>> role, Played? what) => what switch
    {
        null or Played.Retired => [],
        Played.Merc => [new StandingIs(role, Standing.Merc)],
        Played.Thrall => [new StandingIs(role, Standing.Thrall)],
        Played.Captive => [new StandingIs(role, Standing.Captive)],
        Played.Either => [new AnyOf([new StandingIs(role, Standing.Merc), new StandingIs(role, Standing.Thrall)])],
        _ => throw new ArgumentOutOfRangeException(nameof(what)),
    };

    private static bool MayPlay(Reading reading, Event row, Id<Unit>? a, Id<Unit>? b, Fact? of)
    {
        // Whoever is on the run only plays in the event of it.
        if (of is not UnitRanAway && (IsOnTheRun(a) || IsOnTheRun(b))) return false;
        if (row.Romantic.Contains(StoryPart.A) && IsYoursToLove(reading, a) || row.Romantic.Contains(StoryPart.B) && IsYoursToLove(reading, b)) return false;
        return row.Romantic.Count < 2 || a is not { } one || b is not { } other || reading.PairAt(one, other).IsCouple || reading.MayPair(one, other);

        bool IsOnTheRun(Id<Unit>? who) => who is { } unit && reading.WhyOnTheRun(unit) is not null;
    }

    /// <summary>The player alone says whom their own person loves.</summary>
    private static bool IsYoursToLove(Reading reading, Id<Unit>? who) =>
        who is { } unit && reading.Avatar() is { } you && (unit == you || unit == reading.Courtship().LoveInterest || reading.PairAt(you, unit).IsCouple);

    private static IEnumerable<int> StoriesFor(Reading reading, Event row, Id<Unit>? a, Id<Unit>? b)
    {
        bool isYou = a is { } unit && reading.Avatar() == unit;
        return from story in row.Stories.Index()
               where story.Item.Off is null && (isYou ? !story.Item.NotForAvatar : !story.Item.OnlyForAvatar) && IsSeenAs(story.Item.A, a) && IsSeenAs(story.Item.B, b)
               select story.Index + 1;

        bool IsSeenAs(Gender? told, Id<Unit>? who) => told is null || who is { } seen && reading.Unit(seen).Gender == told;
    }
}
