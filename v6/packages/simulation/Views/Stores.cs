using Misfits.Core;
using Misfits.Fort;
using Misfits.Relics;
using Misfits.Stock;

namespace Misfits.Views;

/// <summary>A relic as a card: what it is, how strong, and what it does.</summary>
/// <param name="Does">What a press does here. None: nothing can be done, and <paramref name="WhyNot"/> says why.</param>
public sealed record RelicCardView(Id<Relic> Relic, Key<RelicThing> Thing, Line Name, Star Star, Amount Value, Seq<EffectView> Effects, PersonView? Holder, Command? Does, Line? WhyNot);

/// <summary>One thing a relic does.</summary>
/// <param name="Plus">So much more. Zero: it is a share.</param>
public sealed record EffectView(NumberView What, Star Star, Amount Plus, Share Share)
{
    public Line Name => What.Name;
}

/// <summary>What of a holding goes bad as the week ends.</summary>
/// <param name="Good">None: it is gold.</param>
public sealed record SpoilView(Named<Good>? Good, Amount Held, Amount Gone, Share Rate);

/// <summary>What the two on the bench can become.</summary>
/// <param name="Star">The better of the two.</param>
/// <param name="From">The least it is worth.</param>
/// <param name="Effects">It gets some of these.</param>
public sealed record CombinedView(Star Star, Amount From, Amount To, Seq<EffectView> Effects);

/// <summary>The bench where two relics become one.</summary>
/// <param name="Comes">None: there aren't two yet.</param>
/// <param name="Loose">Nobody wears them, so they can be put on it; the least worth first.</param>
public sealed record BenchView(Seq<RelicCardView> On, CombinedView? Comes, Seq<RelicCardView> Loose);

/// <summary>The sheet of the Warehouse.</summary>
/// <param name="Spoils">The most first.</param>
/// <param name="Bench">None: it isn't bought.</param>
public sealed record StoresView(SpoilView Gold, Seq<SpoilView> Spoils, BenchView? Bench);

/// <summary>The sheet of the Reliquary.</summary>
/// <param name="Strength">What every relic does, in parts of what it says.</param>
/// <param name="Worn">By whom, the most stars first.</param>
public sealed record ReliquaryView(Share Strength, Seq<RelicCardView> Worn, int Loose);

/// <summary>What lies in the stores, and the relics.</summary>
public static class StoresShown
{
    public static StoresView StoresView(this Reading reading) => new(
        Spoil(reading, null, Holdings.Gold),
        reading.Defs<Good>().Select(good => Spoil(reading, new(good.Key, reading.NameOf(good.Key)), Holdings.Of(good.Key))).Where(one => one.Gone > Amount.Zero).OrderByDescending(one => one.Gone).ToSeq(),
        reading.Able<CombinesRelics>().Count > 0 ? Bench(reading) : null);

    public static ReliquaryView ReliquaryView(this Reading reading) => new(
        reading.Raise(RelicsModule.RelicStrength, Share.All).Total,
        reading.Relics().Where(relic => relic.Holder is not null).OrderByDescending(relic => relic.Star).ThenBy(relic => relic.Id).Select(relic => reading.RelicCard(relic, null)).ToSeq(),
        reading.Relics().Count(relic => relic.Holder is null));

    /// <param name="does">What a press does. It is asked whether it can be done.</param>
    public static RelicCardView RelicCard(this Reading reading, Relic relic, Command? does)
    {
        Refusal? no = does is null ? null : reading.Refuse(does);
        return new(relic.Id, relic.Thing, reading.NameOf(relic.Thing), relic.Star, relic.Value, Effects(reading, relic), relic.Holder is { } holder ? reading.PersonView(holder) : null, no is null ? does : null, no?.Why);
    }

    private static BenchView Bench(Reading reading)
    {
        Seq<Relic> on = reading.OnCombinator().Select(reading.Relic).ToSeq();
        return new(
            on.Select(relic => reading.RelicCard(relic, new TakeOffCombinator(relic.Id))).ToSeq(),
            on is not [var one, var other] ? null : new(one.Star > other.Star ? one.Star : other.Star, one.Value < other.Value ? one.Value : other.Value, one.Value < other.Value ? other.Value : one.Value,
                // What both have counts once, with the more stars.
                Effects(reading, one).Concat(Effects(reading, other)).GroupBy(effect => effect.Name).Select(same => same.MaxBy(effect => effect.Star)!).ToSeq()),
            reading.Relics().Where(relic => relic.Holder is null && !on.Contains(relic)).OrderBy(relic => relic.Value).ThenBy(relic => relic.Id).Select(relic => reading.RelicCard(relic, new PutOnCombinator(relic.Id))).ToSeq());
    }

    private static Seq<EffectView> Effects(Reading reading, Relic relic) => relic.Effects.Select(reading.EffectView).ToSeq();

    private static SpoilView Spoil(Reading reading, Named<Good>? good, Holding what) => new(good, reading.Held(what), reading.WillSpoil(what), reading.SpoilRate(what));
}
