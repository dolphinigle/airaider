using Misfits.Captives;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Trade;
using Misfits.Units;

namespace Misfits.Views;

/// <summary>What the button with a captive's price does (point 3459): sold when the week ends, or as soon as they obey; pressed again, they stay.</summary>
/// <param name="Gold">What is paid: by whoever asked for them, else by the market.</param>
/// <param name="IsSet">They go.</param>
/// <param name="WhyNot">They can't be sold as things are.</param>
public sealed record SaleView(Amount Gold, bool IsSet, bool IsForBuyer, Command Does, Line? WhyNot);

/// <summary>Somebody who learns to obey.</summary>
/// <param name="Place">Whose turn it is, from 1. None: they obey, or aren't trained.</param>
/// <param name="ThisWeek">What they get of it this week.</param>
/// <param name="Weeks">Until they obey. None while nobody works on it.</param>
/// <param name="First">To train them before the others, or no longer.</param>
/// <param name="Rest">To leave them out of it, or to take them in again. None: they obey.</param>
/// <param name="WhyNot">Somebody makes one of us of them, or they ran away.</param>
public sealed record ObeyingView(PersonView Who, int? Place, Amount Has, Amount Needs, Amount ThisWeek, int? Weeks, SaleView Sale, bool IsFirst, Command First, bool Rests, Command? Rest, Line? WhyNot)
{
    public bool IsTrained => Rest is null;
    /// <summary>They go when this week ends: what is trained in it is sold in it too.</summary>
    public bool SoldNow => Sale.IsSet && (IsTrained || Weeks == 1);
}

/// <param name="Captives">Who obeys, then as they are trained, and last who isn't.</param>
public sealed record ClassroomView(Seq<ObeyingView> Captives, int Pens);

public static class ClassroomShown
{
    public static ClassroomView ClassroomView(this Reading reading)
    {
        Dictionary<Id<Unit>, int> row = reading.TrainingRow().Index().ToDictionary(one => one.Item.Captive, one => one.Index + 1);
        return new(reading.NewestCaptives().Select(captive => Obeying(reading, captive, row)).OrderBy(one => one.Rest is null ? 0 : one.Place ?? int.MaxValue).ToSeq(), reading.AllPens());
    }

    public static SaleView SaleOf(this Reading reading, Id<Unit> captive)
    {
        if (reading.SideQuestOf(captive) is { } quest) return new(reading.GoldFor(quest, captive), IsSet: true, IsForBuyer: true, new TakeBack(quest.Id), WhyNot: null);
        bool isTrained = reading.IsTrained(captive), isSet = isTrained ? reading.IsForSale(captive) : reading.MarkOf(captive) == Mark.TrainThenSell;
        Command does = isTrained ? isSet ? new KeepCaptive(captive) : new SellCaptive(captive) : new SetMark(captive, isSet ? Mark.Train : Mark.TrainThenSell);
        // The mark alone could be set without a market, and would come to nothing.
        Line? no = isSet ? null : reading.Able<SellsCaptives>().Count == 0 ? Line.Of("trade/no-captive-market") : reading.Refuse(does)?.Why;
        return new(reading.PriceOf(captive), isSet, IsForBuyer: false, does, no);
    }

    private static ObeyingView Obeying(Reading reading, Id<Unit> captive, Dictionary<Id<Unit>, int> row)
    {
        int? place = row.TryGetValue(captive, out int at) ? at : null;
        InTraining? now = place is null ? null : reading.TrainingRow()[at - 1];
        bool rests = reading.MarkOf(captive) == Mark.DontTrain;
        Command first = new TrainFirst(captive);
        NotTrained why = reading.WhyNotTrained(captive);
        return new(reading.PersonView(captive), place, reading.ObedienceOf(captive), reading.ObedienceNeeded(captive), now?.ThisWeek ?? Amount.Zero, now?.Weeks, reading.SaleOf(captive), reading.IsPutFirst(captive), first, rests,
            why == NotTrained.Obeys ? null : new SetMark(captive, rests ? Mark.Train : Mark.DontTrain), why is NotTrained.Converting or NotTrained.OnTheRun ? reading.Refuse(first)?.Why ?? reading.PersonView(captive).Stamp?.Why : null);
    }
}
