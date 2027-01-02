using Misfits.Core;
using Misfits.Fort;
using Misfits.Needs;
using Misfits.Units;
using Misfits.Vacation;
using Misfits.Work;

namespace Misfits.Views;

/// <summary>What keeps the thralls in line, against how much they defy it, as seen from one of the buildings for it.</summary>
/// <param name="Parts">First what is done in this building, then the other buildings. They add up to the Control.</param>
/// <param name="Thralls">Nobody who is on vacation: they defy nobody.</param>
public sealed record ControlView(Amount Control, Amount Defiance, Seq<SumPart> Parts, Seq<DefiantView> Thralls)
{
    public bool Holds => Control >= Defiance;
}

/// <summary>A part of a sum of Control or Prestige.</summary>
/// <param name="Building">None: a part of what is done in the building one looks at.</param>
/// <param name="Work">What its people get done. Only of the first.</param>
/// <param name="Share">By how much the building makes more of it.</param>
public sealed record SumPart(Line Name, Key<BuildingKind>? Building, Amount? Work, Share? Share, Amount Gives);

public sealed record DefiantView(PersonView Who, Amount Defiance);

public static class ControlShown
{
    /// <param name="building">One that gives Control, and stands.</param>
    public static ControlView ControlView(this Reading reading, Key<BuildingKind> building)
    {
        WorkSumView here = reading.WorkSum(building)!;
        return new(reading.Control(), reading.Defiance(),
            [
                new(Line.Of("fort-page/inside/work"), null, here.Work, null, reading.ControlOf(here.Work)),
                .. reading.EffectivenessOf(building).Why.Where(bonus => bonus.Share != Share.None).Select(bonus => new SumPart(bonus.Why, null, null, bonus.Share, reading.ControlOf(here.Work * bonus.Share))),
                .. reading.PartOfEvents(building, here, reading.ControlOf),
                .. reading.Able<GivesControl>().Select(able => able.Building.Kind).Where(kind => kind != building)
                    .Select(kind => new SumPart(reading.BuildingName(kind), kind, null, null, reading.ControlOf(reading.WorkSum(kind)!.Output))),
            ],
            reading.Thralls().Where(unit => !reading.IsOnVacation(unit)).Select(unit => new DefiantView(reading.PersonView(unit), reading.DefianceAt(reading.LevelOf(unit)))).ToSeq());
    }

    /// <summary>What lasts for some weeks and multiplies all that comes of a building's work: a flood, a good season.</summary>
    /// <param name="gives">How much so much output is worth.</param>
    internal static IEnumerable<SumPart> PartOfEvents(this Reading reading, Key<BuildingKind> building, WorkSumView work, Func<Amount, Amount> gives)
    {
        Sum<Share> times = reading.Raise(WorkModule.OutputTimes, building, Share.All);
        if (times.Total != Share.All && times.Why is [var first, ..]) yield return new(first.Why, null, null, times.Total - Share.All, gives(work.Output) - gives(work.Work * work.Effectiveness));
    }
}
