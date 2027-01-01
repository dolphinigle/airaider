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
public sealed record ControlView(Amount Control, Amount Defiance, Seq<ControlPart> Parts, Seq<DefiantView> Thralls)
{
    public bool Holds => Control >= Defiance;
}

/// <param name="Building">None: a part of what is done in the building one looks at.</param>
/// <param name="Work">What its people get done. Only of the first.</param>
/// <param name="Share">By how much the building makes more of it.</param>
public sealed record ControlPart(Line Name, Key<BuildingKind>? Building, Amount? Work, Share? Share, Amount Gives);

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
                .. reading.EffectivenessOf(building).Why.Where(bonus => bonus.Share != Share.None).Select(bonus => new ControlPart(bonus.Why, null, null, bonus.Share, reading.ControlOf(here.Work * bonus.Share))),
                .. reading.Able<GivesControl>().Select(able => able.Building.Kind).Where(kind => kind != building)
                    .Select(kind => new ControlPart(reading.BuildingName(kind), kind, null, null, reading.ControlOf(reading.WorkSum(kind)!.Output))),
            ],
            reading.Thralls().Where(unit => !reading.IsOnVacation(unit)).Select(unit => new DefiantView(reading.PersonView(unit), reading.DefianceAt(reading.LevelOf(unit)))).ToSeq());
    }
}
