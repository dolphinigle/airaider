using Misfits.Core;
using Misfits.Fort;
using Misfits.Stock;
using Misfits.Units;
using Misfits.Work;

namespace Misfits.Relics;

/// <summary>Which relics there are, who carries which, and what they sell for.</summary>
public static class Wearing
{
    private static readonly Index<Id<Unit>, Relic> ByHolder = new("relics by holder", reading => reading.Of(RelicState.Relics.Table).Values.Where(relic => relic.Holder is not null), relic => relic.Holder!.Value);

    /// <summary>Also one that is still covered.</summary>
    public static Relic Relic(this Reading reading, Id<Relic> relic) => reading.Row(RelicState.Relics.Table, relic) ?? throw new InvalidOperationException($"There is no {relic}.");

    /// <summary>All that were opened, the oldest first.</summary>
    public static Seq<Relic> Relics(this Reading reading) => reading.Of(RelicState.Relics.Table).Values.Where(relic => relic.IsOpened).ToSeq();

    public static Relic? RelicOf(this Reading reading, Id<Unit> unit) => reading.At(ByHolder, unit).FirstOrDefault();

    public static Amount PriceOf(this Reading reading, Relic relic)
    {
        RelicNumbers numbers = reading.The<RelicNumbers>();
        return Rounding.ToWhole(numbers.Price + new Amount(numbers.PriceEachStar.Hundredths * (relic.Star.Halves - Star.Lowest.Halves) / Star.Of(1).Halves) + relic.Value);
    }

    public static Amount SellPrice(this Reading reading, Relic relic) => Rounding.ToWhole(reading.PriceOf(relic) * reading.The<RelicNumbers>().SellShare);

    /// <summary>It is no longer ours: sold, or handed over.</summary>
    public static void RemoveRelic(this Change change, Id<Relic> relic)
    {
        change.PutInStock(relic);
        change.LeaveCombinator(relic);
        change.Drop(RelicState.Relics, relic);
    }

    internal static void Add(Registry to)
    {
        to.Command<GiveRelic>(WhyNotGive, Give);
        to.Command<TakeOffRelic>(
            (reading, take) => WhyUnknown(reading, take.Relic) ?? (reading.Relic(take.Relic).Holder is null ? Refusal.Because("relics/nobody-has-it") : null),
            (change, take) => change.PutInStock(take.Relic));
        to.Command<SellRelic>((reading, sell) => WhyUnknown(reading, sell.Relic), (change, sell) =>
        {
            Relic sold = change.Now.Relic(sell.Relic);
            Amount gold = change.Now.SellPrice(sold);
            change.RemoveRelic(sell.Relic);
            change.Gain(Holdings.Gold, gold, Line.Of("relics/sold", ("relic", change.Now.NameOf(sold.Thing))));
            change.Tell(new RelicSold(sold, gold));
        });
        to.Offer<Id<Relic>>((reading, relic) =>
        [
            .. reading.Company().Where(unit => reading.Relic(relic).Holder != unit).Select(unit => new GiveRelic(relic, unit)),
            new TakeOffRelic(relic),
            new SellRelic(relic),
        ]);
        to.Hear<UnitLeft>((change, left) => TakeFrom(change, left.Unit));
        to.Hear<StandingChanged>((change, changed) =>
        {
            if (change.Now.Unit(changed.Unit).Standing == Standing.Captive) TakeFrom(change, changed.Unit);
        });
    }

    internal static Refusal? WhyUnknown(Reading reading, Id<Relic> relic) => reading.Row(RelicState.Relics.Table, relic) is { IsOpened: true } ? null : Refusal.Because("relics/no-such-relic");

    internal static void PutInStock(this Change change, Id<Relic> relic)
    {
        Relic one = change.Now.Relic(relic);
        if (one.Holder is not { } holder) return;
        change.Put(RelicState.Relics, relic, one with { Holder = null });
        change.Tell(new RelicTakenOff(relic, holder));
    }

    private static Refusal? WhyNotGive(Reading reading, GiveRelic give)
    {
        if (WhyUnknown(reading, give.Relic) is { } no) return no;
        if (reading.Able<OpensRelics>().Count == 0) return Refusal.Because("relics/not-open");
        if (!reading.IsOfTheCompany(give.To)) return Refusal.Because("relics/not-for-them");
        if (reading.WhyOnTheRun(give.To) is { } away) return away;
        return reading.Relic(give.Relic).Holder == give.To ? Refusal.Because("relics/has-it-already", ("who", new Somebody(give.To))) : null;
    }

    private static void Give(Change change, GiveRelic give)
    {
        TakeFrom(change, give.To);
        change.LeaveCombinator(give.Relic);
        Relic one = change.Now.Relic(give.Relic);
        change.Put(RelicState.Relics, one.Id, one with { Holder = give.To });
        change.Tell(new RelicGiven(one.Id, one.Holder, give.To));
    }

    private static void TakeFrom(Change change, Id<Unit> unit)
    {
        if (change.Now.RelicOf(unit) is { } had) change.PutInStock(had.Id);
    }
}
