using Misfits.Core;
using Misfits.Fort;
using Misfits.Units;

namespace Misfits.Relics;

/// <summary>Whoever stands there carries a relic that is such a thing: a sword, a book.</summary>
public sealed record HoldsThing(Role<Id<Unit>> Who, Key<RelicTag> Tag) : Condition;

/// <summary>What another relic changes for somebody: so much of one number, more or less.</summary>
/// <param name="Of">The skill, attribute or building the number is of, if it is of one.</param>
public sealed record Difference(string Stat, string? Of, long Plus, Share Share);

/// <summary>At least so many effects of the relic they carry are of this star, and each of those does something for them.</summary>
public sealed record RelicSuits(Role<Id<Unit>> Who, Star Star, int Effects) : Condition;

/// <summary>What relics do for who carries them.</summary>
public static class Giving
{
    /// <summary>Whether this effect does anything for them.</summary>
    public static bool Serves(this Reading reading, OwnEffect effect, Id<Unit> unit) => reading.Holds(reading.Def(effect.Effect).Serves, Cast.Nobody.With(UnitsModule.A, unit));

    /// <summary>How strong this effect is now: its stars, and more the higher the building.</summary>
    public static Share SizeOf(this Reading reading, OwnEffect effect) =>
        new(Rounding.Divide((Int128)reading.Raise(RelicsModule.RelicStrength, Share.All).Total.Parts * effect.Star.Halves, Star.Of(1).Halves));

    /// <summary>What an effect is called: the skill, attribute or building it raises, or a name of its own.</summary>
    public static Said NameOfEffect(this Reading reading, Key<RelicEffect> effect)
    {
        if (reading.Def(effect).Bonuses.FirstOrDefault(row => row.Of is not null)?.Of is not { } of) return reading.NameOf(effect);
        return reading.Find(new Key<Skill>(of)) is { } skill ? reading.NameOf(skill.Key)
            : reading.Find(new Key<AttributeKind>(of)) is { } attribute ? reading.NameOf(attribute.Key)
            : reading.BuildingName(new Key<BuildingKind>(of));
    }

    /// <summary>What an effect does for whoever it serves, number by number.</summary>
    public static Seq<Difference> Does(this Reading reading, OwnEffect effect)
    {
        Share size = reading.SizeOf(effect);
        return reading.Def(effect.Effect).Bonuses.Select(row => new Difference(row.Stat, row.Of, Rounding.Divide((Int128)row.Plus * size.Parts, Share.Whole), row.Share * size)).ToSeq();
    }

    /// <summary>What this relic in place of the one they carry would change for them, number by number. Nothing where it stays the same.</summary>
    public static Seq<Difference> NetChange(this Reading reading, Relic relic, Id<Unit> unit)
    {
        return Rows(relic, 1).Concat(reading.RelicOf(unit) is { } had ? Rows(had, -1) : [])
            .GroupBy(row => (row.Stat, row.Of))
            .Select(rows => new Difference(rows.Key.Stat, rows.Key.Of, rows.Sum(row => row.Plus), rows.Aggregate(Share.None, (sum, row) => sum + row.Share)))
            .Where(row => row.Plus != 0 || row.Share != Share.None)
            .ToSeq();

        IEnumerable<Difference> Rows(Relic one, int times) =>
            from effect in ServingOf(reading, one, unit)
            from row in reading.Does(effect)
            select row with { Plus = times * row.Plus, Share = row.Share * times };
    }

    /// <summary>For sorting only, and never shown: how many stars of it do anything for them.</summary>
    public static int GainOf(this Reading reading, Relic relic, Id<Unit> unit) => ServingOf(reading, relic, unit).Sum(effect => effect.Star.Halves);

    internal static IEnumerable<Bonus> Gives(Reading reading, Stat stat, OneUnit whom) => reading.RelicOf(whom.Unit) is not { } relic ? []
        : relic.Effects.Where(effect => reading.Def(effect.Effect).Bonuses.Any(row => row.Stat == stat.Name) && reading.Serves(effect, whom.Unit))
            .SelectMany(effect => reading.Give(stat, reading.Def(effect.Effect).Bonuses, reading.NameOf(relic.Thing), whom, Cast.Nobody, reading.SizeOf(effect)));

    internal static bool Suits(Reading reading, RelicSuits asked, Cast cast)
    {
        Id<Unit> who = cast.Who(asked.Who);
        if (reading.RelicOf(who) is not { } relic) return false;
        OwnEffect[] strong = [.. relic.Effects.Where(effect => effect.Star >= asked.Star)];
        return strong.Length >= asked.Effects && strong.All(effect => reading.Serves(effect, who));
    }

    private static IEnumerable<OwnEffect> ServingOf(Reading reading, Relic relic, Id<Unit> unit) => relic.Effects.Where(effect => reading.Serves(effect, unit));
}
