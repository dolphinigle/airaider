using Misfits.Calendar;
using Misfits.Core;
using Misfits.Items;

namespace Misfits.Relics;

/// <summary>What a relic is and can do is dealt when it is won. It lies covered until somebody opens it.</summary>
public static class RelicMaking
{
    // A thing has whole stars, and at least two.
    private const int FewestOfThing = 2;

    private static readonly Index<(Key<RelicEffect> Effect, int Star), RelicThing> Things = new("things a relic can be", reading => reading.Defs<RelicThing>(), thing => (thing.Effect, thing.Star));

    public static Id<Relic> MakeRelic(this Change change, Dice dice, Star star, Amount value, Line from)
    {
        Seq<OwnEffect> effects = change.Now.DealEffects(dice, star, value, change.Now.HowManyEffects(dice, star));
        return Add(change, dice, star, value, effects, from, isOpened: false);
    }

    public static void OpenRelic(this Change change, Id<Relic> relic)
    {
        change.Put(RelicState.Relics, relic, change.Now.Relic(relic) with { IsOpened = true });
        change.Tell(new RelicGained(relic));
    }

    /// <summary>What its value opens, in stars.</summary>
    public static int ValueStarOf(this Reading reading, Amount value) => Math.Max(1, reading.The<RelicNumbers>().Values.Count(row => row <= value));

    /// <summary>One star is common, and each half star more is a step rarer.</summary>
    public static Rarity RarityOf(this Reading reading, OwnEffect effect) => RarityAt(reading, effect.Star);

    internal static Id<Relic> Add(Change change, Dice dice, Star star, Amount value, Seq<OwnEffect> effects, Line from, bool isOpened)
    {
        Id<Relic> id = change.NewId<Relic>();
        change.Put(RelicState.Relics, id, new(id, star, value, effects, change.Now.DealThing(dice, effects), change.Now.Week(), from) { IsOpened = isOpened });
        return id;
    }

    internal static int HowManyEffects(this Reading reading, Dice dice, Star star)
    {
        Seq<int> odds = reading.The<RelicNumbers>().HowMany[star];
        return dice.Pick([.. Enumerable.Range(1, odds.Count)], many => odds[many - 1]);
    }

    /// <summary>So many different ones, one after the other.</summary>
    internal static Seq<OwnEffect> DealEffects(this Reading reading, Dice dice, Star star, Amount value, int howMany)
    {
        Seq<OwnEffect> effects = [];
        for (int one = 0; one < howMany; one++) effects = [.. effects, reading.DealEffect(dice, star, value, effects)];
        return effects;
    }

    /// <summary>One it doesn't have. How often each comes is how often its rarity comes out of a chest of the relic's stars.</summary>
    internal static OwnEffect DealEffect(this Reading reading, Dice dice, Star star, Amount value, Seq<OwnEffect> has)
    {
        int opens = reading.ValueStarOf(value);
        RelicEffect[] open = [.. reading.Defs<RelicEffect>().Where(effect => effect.OpensAt <= opens && has.All(own => own.Effect != effect.Key))];
        Star[] above = dice.Chance(reading.The<RelicNumbers>().Above) ? [.. Star.All.Where(one => one > star && one.Halves <= star.Halves + Star.Of(1).Halves)] : [];
        (Star Star, int Odds)[] stars = [.. (above.Length > 0 ? above : Star.All.Where(one => one <= star)).Select(one => (one, RarityAt(reading, one).Odds[star]))];
        (RelicEffect effect, Star ofStar, _) = dice.Pick(
            [.. from one in open from its in stars select (Effect: one, its.Star, Weight: (int)((long)its.Odds * one.Weight.Parts / Share.Whole))],
            one => one.Weight);
        return new(effect.Key, ofStar);
    }

    /// <summary>A thing of its strongest effect; of two as strong, of the one that comes more seldom.</summary>
    /// <param name="instead">What it was until now: it becomes another.</param>
    internal static Key<RelicThing> DealThing(this Reading reading, Dice dice, Seq<OwnEffect> effects, Key<RelicThing>? instead = null)
    {
        OwnEffect shown = effects.OrderByDescending(own => own.Star).ThenBy(own => reading.Def(own.Effect).Weight).First();
        return dice.Pick(reading.At(Things, (shown.Effect, Math.Max(FewestOfThing, shown.Star.Whole))).Where(thing => thing.Key != instead).ToSeq()).Key;
    }

    private static Rarity RarityAt(Reading reading, Star star) => reading.Defs<Rarity>().Single(rarity => rarity.Order == star.Halves - Star.Lowest.Halves + 1);
}
