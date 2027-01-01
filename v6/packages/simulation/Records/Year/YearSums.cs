using System.Collections.Immutable;
using Misfits.Core;
using Misfits.Quests;
using Misfits.Trade;
using Misfits.Units;
using Misfits.Work;

namespace Misfits.Records;

/// <summary>What is added up of everybody in a year.</summary>
public enum YearSum { DamageDealt, DamageTaken, WorkDone, ChecksPassed, XpGained, Wounds, GoldFromLoans }

/// <summary>What somebody has done since the year began. They may have left: they can still win an award.</summary>
/// <param name="As">What they were when they last did something.</param>
internal sealed record DoneInYear(Standing As, ImmutableSortedDictionary<YearSum, Amount> Sums)
{
    public Amount Of(YearSum what) => Sums.GetValueOrDefault(what);
}

internal static class YearSums
{
    private static readonly Amount Once = Amount.Of(1);

    public static void Add(Registry to)
    {
        to.Hear<QuestEnded>((change, ended) => OnTheWay(change, ended.Walk));
        to.Hear<Worked>((change, worked) => change.Count(worked.Unit, YearSum.WorkDone, worked.Output));
        to.Hear<XpGained>((change, gained) => change.Count(gained.Unit, YearSum.XpGained, gained.Xp));
        to.Hear<Wounded>((change, wounded) => change.Count(wounded.Unit, YearSum.Wounds, Once));
        to.Hear<SideQuestDone>((change, done) =>
        {
            if (done.SideQuest is { Asks: AsksLoan, Who: { } lent }) change.Count(lent, YearSum.GoldFromLoans, done.Gold);
        });
    }

    private static void OnTheWay(Change change, Walk walk)
    {
        foreach (InFight one in walk.Fights.SelectMany(fight => fight.Squad))
        {
            change.Count(one.Unit, YearSum.DamageDealt, one.Dealt);
            change.Count(one.Unit, YearSum.DamageTaken, one.Taken);
        }
        foreach (Tried check in walk.Checks)
            if (check.IsPassed) change.Count(check.By, YearSum.ChecksPassed, Once);
    }

    private static void Count(this Change change, Id<Unit> unit, YearSum what, Amount more)
    {
        // A captive in training isn't one of us.
        if (more <= Amount.Zero || !change.Now.IsOfTheCompany(unit)) return;
        DoneInYear done = change.Now.Row(RecordState.ThisYear.Table, unit) ?? new(default, ImmutableSortedDictionary<YearSum, Amount>.Empty);
        change.Put(RecordState.ThisYear, unit, new(change.Now.Unit(unit).Standing, done.Sums.SetItem(what, done.Of(what) + more)));
    }
}
