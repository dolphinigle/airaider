using Misfits.Calendar;
using Misfits.Captives;
using Misfits.Core;
using Misfits.Items;
using Misfits.Quests;
using Misfits.Trade;
using Misfits.Units;

namespace Misfits.Epithets;

/// <summary>Notes what people do as they do it. What they get for it waits for the end of the week.</summary>
internal static class Noting
{
    /// <summary>The facts an epithet can wait for.</summary>
    public static readonly Seq<string> Heard = [nameof(QuestEnded), nameof(Converted)];

    public static void Add(Registry to)
    {
        to.Hear<UnitJoined>((change, joined) => change.Begin(joined.Unit));
        to.Hear<StandingChanged>((change, changed) => change.Begin(changed.Unit));
        to.Hear<UnitLeft>((change, left) =>
        {
            // Whoever retires may come back, and goes on where they were.
            if (left.By != Departure.Retired) change.Drop(EpithetState.Deeds, left.Unit);
        });
        to.Hear<UnitForgotten>((change, gone) =>
        {
            change.Drop(EpithetState.Deeds, gone.Unit);
            change.Drop(EpithetState.Earned, gone.Unit);
        });
        to.Hear<Healed>((change, healed) => change.Note(healed.Unit, deeds => deeds with { Healed = [.. deeds.Healed, healed.Wound] }));
        to.Hear<ItemUsed>((change, used) =>
        {
            if (used.On is AtUnit at && change.Now.Def(used.Item.Kind).Does is UseOnSomebody { ChangesThem: true }) change.Note(at.Unit, deeds => deeds with { ItemsOfChange = deeds.ItemsOfChange + 1 });
        });
        to.Hear<SideQuestDone>((change, done) =>
        {
            if (done.SideQuest is { Asks: AsksLoan, Who: { } merc }) change.Note(merc, deeds => deeds with { Loans = deeds.Loans + 1 });
        });
        to.Hear<Converted>((change, converted) => change.NoteDone(converted.Teacher, converted));
        to.Hear<QuestEnded>(AfterAQuest);
    }

    private static void AfterAQuest(Change change, QuestEnded ended)
    {
        int week = change.Now.Week();
        foreach (Id<Unit> unit in ended.Walk.Squad.Select(walker => walker.Unit))
        {
            bool struck = ended.Walk.Fights.Any(fight => fight.Squad.Any(one => one.Unit == unit && one.Struck.Count > 0));
            change.Note(unit, deeds => deeds with
            {
                Quests = deeds.Quests + 1,
                QuestsInARow = deeds.LastQuest == week - 1 ? deeds.QuestsInARow + 1 : 1,
                LastQuest = week,
                FirstKill = deeds.FirstKill ?? (struck ? week : null),
            });
            change.NoteDone(unit, ended);
            change.Note(unit, deeds => deeds with { Healed = [] });
        }
    }

    private static void NoteDone(this Change change, Id<Unit> unit, Fact fact)
    {
        Reading now = change.Now;
        Cast cast = Cast.Of(fact).With(UnitsModule.A, unit);
        Seq<Key<Epithet>> done = now.Defs<Epithet>().Where(epithet => epithet.Hears == fact.GetType().Name && now.MayEarn(unit, epithet) && now.Holds(epithet.When, cast)).Select(epithet => epithet.Key).ToSeq();
        if (done.Count > 0) change.Note(unit, deeds => deeds with { Done = [.. deeds.Done.Union(done)] });
    }

    private static void Begin(this Change change, Id<Unit> unit)
    {
        if (change.Now.IsOfTheCompany(unit) && change.Now.DeedsOf(unit) is null) change.Put(EpithetState.Deeds, unit, new(change.Now.Week(), change.Now.SkillsOf(unit).Values.Max(skill => skill.Star)));
    }

    /// <summary>Of a captive nothing is noted.</summary>
    internal static void Note(this Change change, Id<Unit> unit, Func<Deeds, Deeds> with)
    {
        if (change.Now.DeedsOf(unit) is { } deeds) change.Put(EpithetState.Deeds, unit, with(deeds));
    }
}
