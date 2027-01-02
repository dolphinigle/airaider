using Misfits.Captives;
using Misfits.Core;
using Misfits.Units;

namespace Misfits.Views;

/// <param name="Captives">The newest first, and before all who ran away (4127).</param>
/// <param name="Leaving">Who is sold or goes free when the week ends.</param>
/// <param name="Gold">What is paid for them.</param>
public sealed record CaptivesView(Seq<ObeyingView> Captives, int Pens, Seq<FaceView> Leaving, Amount Gold);

/// <summary>To make one of us of a captive.</summary>
/// <param name="Weeks">Until they have recovered, with the best teacher there is. None: it can't be.</param>
public sealed record BecomeView(Standing As, int? Weeks, Line? WhyNot);

/// <summary>What can be done with one captive, beside their price.</summary>
/// <param name="Free">To let them go when the week ends, or to keep them after all.</param>
public sealed record CaptiveDeedsView(ObeyingView Of, bool GoesFree, Command Free, Line? WhyNotFree, BecomeView Thrall, BecomeView Merc);

public static class CaptivesShown
{
    private static readonly Derived<TheGame, CaptivesView> List = new("the captive list", (reading, _) => View(reading));

    public static CaptivesView CaptivesView(this Reading reading) => reading.Get(List);

    /// <summary>All that is slow about it, somebody at a time. Whoever has done them all gets it at once.</summary>
    public static IEnumerable<Action> CaptivesAhead(this Reading reading) => reading.NewestCaptives().Select(unit => (Action)(() => reading.PersonView(unit)));

    /// <summary>None: they aren't a captive of ours.</summary>
    public static CaptiveDeedsView? CaptiveDeeds(this Reading reading, Id<Unit> unit) => reading.CaptivesView().Captives.FirstOrDefault(one => one.Who.Unit == unit) is { } captive ? reading.CaptiveDeeds(captive) : null;

    public static CaptiveDeedsView CaptiveDeeds(this Reading reading, ObeyingView captive)
    {
        Id<Unit> unit = captive.Who.Unit;
        bool goesFree = reading.LeavesBy(unit) == Departure.LetGo;
        Command free = goesFree ? new Stay(unit) : new LetGo(unit);
        return new(captive, goesFree, free, reading.Refuse(free)?.Why, Become(Standing.Thrall), Become(Standing.Merc));

        BecomeView Become(Standing becomes)
        {
            LessonCardView card = reading.LessonCard(new(unit, new LessonWish.Become(becomes)));
            return new(becomes, card.Recovery?.Weeks, card.WhyNot);
        }
    }

    private static CaptivesView View(Reading reading)
    {
        Seq<ObeyingView> all = reading.ClassroomView().Captives;
        Dictionary<Id<Unit>, int> newest = reading.NewestCaptives().Index().ToDictionary(one => one.Item, one => one.Index);
        ObeyingView[] leaving = [.. all.Where(one => one.Who.Stamp?.Kind is StampKind.Sold or StampKind.Leaves || one.SoldNow)];
        return new(all.OrderBy(one => one.Who.Stamp?.Kind == StampKind.Away ? 0 : 1).ThenBy(one => newest[one.Who.Unit]).ToSeq(), reading.AllPens(),
            leaving.Select(one => reading.Face(one.Who.Unit)).ToSeq(), leaving.Where(one => one.Sale.IsSet).Aggregate(Amount.Zero, (sum, one) => sum + one.Sale.Gold));
    }
}
