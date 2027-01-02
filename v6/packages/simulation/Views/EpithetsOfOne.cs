using Misfits.Calendar;
using Misfits.Core;
using Misfits.Epithets;
using Misfits.Units;

namespace Misfits.Views;

/// <summary>The epithets somebody has earned, to choose by which they are called.</summary>
/// <param name="All">The newest first.</param>
/// <param name="Newest">Always the last they earn. None: that is how it is.</param>
public sealed record EpithetsView(Id<Unit> Whose, Seq<EpithetToShow> All, Command? Newest);

/// <param name="Deed">What they got it for.</param>
/// <param name="Shows">None: they are called by it, and that was chosen.</param>
public sealed record EpithetToShow(Epithet Epithet, Said Name, Line Deed, Line Since, bool IsShown, Command? Shows);

public static class EpithetsOfOneShown
{
    public static EpithetsView EpithetsView(this Reading reading, Id<Unit> unit)
    {
        Command newest = new ShowNewestEpithet(unit);
        Dictionary<Key<Epithet>, Command> ways = reading.Choices(unit).Select(way => way.Command).OfType<ShowEpithet>().ToDictionary(show => show.Epithet, show => (Command)show);
        Key<Epithet>? shown = reading.EpithetOf(unit)?.Epithet;
        return new(unit, reading.EpithetsOf(unit).Reverse().Select(one => new EpithetToShow(reading.Def(one.Epithet), new OwnEpithet(unit, one.Epithet), reading.WordOf(one.Epithet, "deed"),
            reading.ShortDateOf(one.Week), one.Epithet == shown, ways.GetValueOrDefault(one.Epithet))).ToSeq(), reading.Refuse(newest) is null ? newest : null);
    }
}
