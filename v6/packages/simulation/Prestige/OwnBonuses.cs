using Misfits.Core;
using Misfits.Factions;
using Misfits.Fight;
using Misfits.Fort;
using Misfits.Items;
using Misfits.Needs;
using Misfits.Quests;
using Misfits.Stock;
using Misfits.Units;
using Misfits.Work;

namespace Misfits.Prestige;

/// <summary>Some building has at least so much of its own.</summary>
public sealed record OwnBonusAtLeast(Share Share) : Condition;

/// <param name="Have">Of what the building counts.</param>
/// <param name="All">With so much of it the bonus is as big as it gets.</param>
public sealed record OwnBonus(Measure Counts, Amount Have, Amount All, Share Share);

/// <summary>Every building that earns Prestige works better the more there is of one thing, each of another.</summary>
public static class OwnBonuses
{
    // Content never changes, so this is worked out once.
    private static readonly Derived<Measure, int> AllThereAre = new("all there is to collect", (reading, collection) => collection switch
    {
        Measure.Epithets => reading.The<PrestigeNumbers>().EpithetsForAll,
        Measure.EnemiesBeaten => reading.Defs<EnemyKind>().Sum(kind => kind.Classes.Count),
        Measure.PlacesWon => reading.Defs<Place>().Count,
        Measure.CuriosMet => reading.Defs<Place>().Sum(place => place.Curios.Count),
        Measure.GoodsMade => reading.Defs<Good>().Count,
        Measure.Blueprints => reading.Defs<Faction>().Count * Enum.GetValues<Teaches>().Length,
        Measure.TraitsMet => reading.Defs<Trait>().Count,
        Measure.ItemsGained => reading.Defs<ItemKind>().Sum(item => Math.Max(1, item.Stars.Count)),
        _ => throw new ArgumentOutOfRangeException(nameof(collection), collection, "Nobody collects that."),
    });

    /// <summary>None: the building counts nothing.</summary>
    public static OwnBonus? OwnBonusOf(this Reading reading, Key<BuildingKind> building) =>
        reading.Def(building).Can.OfType<EarnsPrestige>().FirstOrDefault() is { Counts: var counts } && reading.Count(counts) is var (have, all)
            ? new(counts, have, all, (Unrounded.Of(reading.The<PrestigeNumbers>().OwnBonus) * Unrounded.Least(Unrounded.Of(have) / Unrounded.Of(all), Unrounded.One)).ToShare()) : null;

    /// <summary>In the whole game, of what a collection holds.</summary>
    public static int HowManyThereAre(this Reading reading, Measure collection) => reading.Get(AllThereAre, collection);

    internal static IEnumerable<Bonus> Give(Reading reading, Stat stat) => stat != WorkModule.Effectiveness ? [] : reading.Able<EarnsPrestige>()
        .Select(able => (able.Building.Kind, Own: reading.OwnBonusOf(able.Building.Kind)!)).Where(one => one.Own.Share != Share.None)
        .Select(one => new Bonus(one.Own.Says(), new InBuilding(one.Kind)) { Share = one.Own.Share });

    /// <summary>What is counted, how much of it there is, and of how much.</summary>
    public static Line Says(this OwnBonus own) => Line.Of(own.Counts switch
    {
        Measure.Epithets => "prestige/counts/epithets",
        Measure.EnemiesBeaten => "prestige/counts/enemies-beaten",
        Measure.PlacesWon => "prestige/counts/places-won",
        Measure.CuriosMet => "prestige/counts/curios-met",
        Measure.GoodsMade => "prestige/counts/goods-made",
        Measure.Blueprints => "prestige/counts/blueprints",
        Measure.TraitsMet => "prestige/counts/traits-met",
        Measure.ItemsGained => "prestige/counts/items-gained",
        Measure.PrestigeInUse => "prestige/counts/prestige-in-use",
        _ => "prestige/counts/morale-or-terror",
    }, ("have", own.Have), ("all", own.All));

    private static (Amount Have, Amount All) Count(this Reading reading, Measure counts) => counts switch
    {
        Measure.PrestigeInUse => (reading.InUse(Holdings.Prestige), reading.Rungs()[^1].At),
        Measure.MoraleOrTerror => BetterSpirits(reading),
        _ => (Amount.Of(reading.HowManyOf(counts)), Amount.Of(reading.HowManyThereAre(counts))),
    };

    /// <summary>The mercs' Morale or the thralls' Terror, in the middle and as the last week left it: whichever is nearer to the most that anybody needs.</summary>
    private static (Amount Have, Amount All) BetterSpirits(Reading reading)
    {
        (Amount Have, Amount All) morale = Of(reading.Mercs(), Standing.Merc), terror = Of(reading.Thralls(), Standing.Thrall);
        return Unrounded.Of(terror.Have) / Unrounded.Of(terror.All) > Unrounded.Of(morale.Have) / Unrounded.Of(morale.All) ? terror : morale;

        (Amount, Amount) Of(Seq<Id<Unit>> people, Standing standing)
        {
            Amount all = people.Aggregate(Amount.Zero, (sum, unit) => sum + reading.SpiritsNow(unit).Points);
            return (all > Amount.Zero ? all / Amount.Of(people.Count) : Amount.Zero, reading.The<NeedNumbers>().Of(standing).ForLevel[^1]);
        }
    }
}
