using Misfits.Calendar;
using Misfits.Core;
using Misfits.Fort;

namespace Misfits.Relics;

/// <summary>Two relics that nobody carries become one as the week ends. It costs nothing but the two.</summary>
public static class Combining
{
    private const int Needed = 2;
    // The value lies anywhere between the two, in hundredths of the way.
    private const int StepsBetween = 100;

    public static Seq<Id<Relic>> OnCombinator(this Reading reading) => reading.Of(RelicState.Combinator.Part).Relics;

    internal static void Add(Registry to)
    {
        to.Command<PutOnCombinator>(WhyNotPut, (change, put) => change.Set(RelicState.Combinator, new([.. change.Now.OnCombinator(), put.Relic])));
        to.Command<TakeOffCombinator>(
            (reading, take) => reading.OnCombinator().Contains(take.Relic) ? null : Refusal.Because("relics/not-on-combinator"),
            (change, take) => change.LeaveCombinator(take.Relic));
        to.Offer<Id<Relic>>((reading, relic) => reading.OnCombinator().Contains(relic) ? [new TakeOffCombinator(relic)] : [new PutOnCombinator(relic)]);
    }

    internal static void LeaveCombinator(this Change change, Id<Relic> relic)
    {
        if (change.Now.OnCombinator().Contains(relic)) change.Set(RelicState.Combinator, new(change.Now.OnCombinator().Where(one => one != relic).ToSeq()));
    }

    internal static void Combine(Change change)
    {
        if (change.Now.OnCombinator() is not { Count: Needed } both || !IsOpen(change.Now)) return;
        (Relic one, Relic other) = (change.Now.Relic(both[0]), change.Now.Relic(both[1]));
        Dice dice = change.Dice("combinator", change.Now.Week());
        Star star = one.Star > other.Star ? one.Star : other.Star;
        Amount value = Rounding.ToWhole(one.Value + (other.Value - one.Value) * new Share(dice.Below(StepsBetween + 1) * (Share.Whole / StepsBetween)));
        // What both have counts once, with the more stars.
        OwnEffect[] all = [.. one.Effects.Concat(other.Effects).GroupBy(own => own.Effect).Select(same => same.MaxBy(own => own.Star)!)];
        Seq<OwnEffect> effects = dice.Shuffle(all).Take(change.Now.HowManyEffects(dice, star)).ToSeq();
        change.RemoveRelic(one.Id);
        change.RemoveRelic(other.Id);
        Line from = Line.Of("relics/combined-from", ("one", change.Now.NameOf(one.Thing)), ("other", change.Now.NameOf(other.Thing)));
        change.Tell(new RelicsCombined(one, other, RelicMaking.Add(change, dice, star, value, effects, from, isOpened: true)));
    }

    private static Refusal? WhyNotPut(Reading reading, PutOnCombinator put)
    {
        if (Wearing.WhyUnknown(reading, put.Relic) is { } no) return no;
        if (!IsOpen(reading)) return Refusal.Because("relics/no-combinator");
        if (reading.Relic(put.Relic).Holder is { } holder) return Refusal.Because("relics/somebody-has-it", ("who", new Units.Somebody(holder)));
        if (reading.OnCombinator().Contains(put.Relic)) return Refusal.Because("relics/lies-there-already");
        return reading.OnCombinator().Count == Needed ? Refusal.Because("relics/combinator-full") : null;
    }

    private static bool IsOpen(Reading reading) => reading.Able<CombinesRelics>().Count > 0;
}
