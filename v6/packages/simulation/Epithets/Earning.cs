using Misfits.Asks;
using Misfits.Calendar;
using Misfits.Core;
using Misfits.Units;

namespace Misfits.Epithets;

/// <summary>Once a week, when it ends, everybody gets what they earned.</summary>
internal static class Earning
{
    /// <summary>Whoever was here longer comes first, and so gets what only one can have.</summary>
    public static void Look(Change change)
    {
        Seq<Cast> people = change.Now.Company().Where(unit => change.Now.DeedsOf(unit) is not null).OrderBy(unit => change.Now.DeedsOf(unit)!.Began).ThenBy(unit => unit).Select(unit => Cast.Nobody.With(UnitsModule.A, unit)).ToSeq();
        // Most wait for a fact, so only few people need a look.
        Seq<Cast> doers = people.Where(one => change.Now.DeedsOf(one.Who(UnitsModule.A))!.Done.Count > 0).ToSeq();
        foreach (Epithet epithet in change.Now.Defs<Epithet>().OrderBy(epithet => epithet.CountsOthers).ThenBy(epithet => epithet.Order))
            foreach (Cast one in epithet.Hears is null ? people : doers)
                if (change.Now.MayEarn(one.Who(UnitsModule.A), epithet) && IsEarned(change.Now, one, epithet)) Earn(change, one.Who(UnitsModule.A), epithet);
        foreach (Cast one in doers) change.Note(one.Who(UnitsModule.A), deeds => deeds with { Done = [] });
    }

    /// <summary>Whether they haven't got it, and nobody else has what only one can have.</summary>
    internal static bool MayEarn(this Reading reading, Id<Unit> unit, Epithet epithet) =>
        (epithet.IsForSeveral || reading.FirstOf(epithet.Key) is null) && reading.Unit(unit).Standing is var standing and (Standing.Merc or Standing.Thrall)
        && standing == (epithet.OnlyFor ?? standing) && !reading.OwnEpithetsOf(unit).Has(epithet.Key);

    private static bool IsEarned(Reading reading, Cast one, Epithet epithet) =>
        epithet.Hears is null ? reading.Holds(epithet.When, one) : reading.DeedsOf(one.Who(UnitsModule.A))!.Done.Contains(epithet.Key);

    private static void Earn(Change change, Id<Unit> unit, Epithet epithet)
    {
        bool isFirst = change.Now.FirstOf(epithet.Key) is null;
        Seq<Nickname> written = Naming.WrittenFor(change.Now, unit, epithet);
        Nickname name = Naming.Pick(change.Now, change.Dice("epithet", unit.Number, epithet.Order), epithet, written);
        OwnEpithets own = change.Now.OwnEpithetsOf(unit);
        change.Put(EpithetState.Earned, unit, own with { All = [.. own.All, new(epithet.Key, change.Now.Week(), name)] });
        if (isFirst) change.Put(EpithetState.First, epithet.Key, new(unit, change.Now.Week()));
        change.Ask(new NicknameOf(unit, epithet.Key), NicknameDealt.About(change.Now, unit, epithet, written), standIn: [], AskedFor.NextRound);
        change.Tell(new EpithetEarned(unit, epithet.Key, isFirst));
    }
}
