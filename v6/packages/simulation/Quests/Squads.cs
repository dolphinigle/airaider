using Misfits.Core;
using Misfits.Units;
using Misfits.Work;

namespace Misfits.Quests;

/// <summary>A quest is picked; or besides, the squad is full, so that it will leave.</summary>
public sealed record SquadIsPlanned(bool IsFull) : Condition
{
    /// <summary>They come to us.</summary>
    public bool? AtHome { get; init; }
}

/// <summary>Who goes this week. Until the week ends everything can be changed.</summary>
public static class Squads
{
    public static Plan PlanNow(this Reading reading) => reading.Of(QuestState.Plan.Part);

    public static Quest? PlannedQuest(this Reading reading) => reading.PlanNow().Quest is { } quest ? reading.Quest(quest) : null;

    /// <summary>Why they can't go on a quest. Mercs and thralls go, captives don't.</summary>
    public static Refusal? WhyNotGo(this Reading reading, Id<Unit> unit)
    {
        if (reading.WhyNotHere(unit) is { } gone) return gone;
        if (!reading.IsOfTheCompany(unit)) return Because("quests/captives-dont-go");
        if (reading.IsLaidUp(unit)) return Because("quests/laid-up");
        return reading.WhyOnTheRun(unit) ?? (reading.WhyAway(unit) is DutyKind.OnLoan ? Because("quests/on-loan") : null);

        Refusal Because(string key) => Refusal.Because(key, ("who", new Somebody(unit)));
    }

    /// <summary>It is full, and one of them at least is a merc.</summary>
    public static bool IsSquadReady(this Reading reading) => IsReady(reading, reading.PlanNow());

    internal static bool IsReady(Reading reading, Plan plan) => plan.Quest is { } quest && reading.Quest(quest) is { } card && CanLeave(reading, card, plan.Squad);

    internal static bool CanLeave(Reading reading, Quest quest, Seq<Goer> squad) => squad.Count == quest.Size && squad.Any(goer => reading.Unit(goer.Unit).Standing == Standing.Merc);

    /// <summary>With every change, whoever is in it has their duty, so that work and trade know of it.</summary>
    internal static void SetPlan(this Change change, Plan plan)
    {
        Plan before = change.Now.PlanNow();
        // First the plan: whoever hears of a duty finds it as it is.
        change.Set(QuestState.Plan, plan);
        foreach (Goer goer in before.Squad.Where(goer => !plan.Has(goer.Unit)))
            if (change.Now.DutyOf(goer.Unit)?.Kind == DutyKind.Planned) change.EndDuty(goer.Unit);
        bool isReady = IsReady(change.Now, plan);
        foreach (Goer goer in plan.Squad) change.SetDuty(goer.Unit, new(DutyKind.Planned) { IsSquadFull = isReady });
    }

    internal static void StaysHome(this Change change, Id<Unit> unit)
    {
        if (change.Now.PlanNow() is var plan && plan.Has(unit)) change.SetPlan(plan with { Squad = plan.Squad.Where(goer => goer.Unit != unit).ToSeq() });
    }

    internal static void Add(Registry to)
    {
        to.Command<PickQuest>(
            (reading, pick) => pick.Quest is not { } quest ? null : reading.Quest(quest) is null ? Refusal.Because("quests/gone") : reading.HasBoard() ? null : Refusal.Because("quests/no-board"),
            (change, pick) => change.SetPlan(pick.Quest is { } quest ? new(quest, change.Now.PlanNow().Squad.Take(change.Now.Quest(quest)!.Size).ToSeq()) : Plan.None));
        to.Command<PutInSquad>(WhyNotPut, Put);
        to.Command<TakeFromSquad>((reading, take) => WhyNotInSquad(reading, take.Unit), (change, take) => change.StaysHome(take.Unit));
        to.Command<ClearSquad>((_, _) => null, (change, _) => change.SetPlan(change.Now.PlanNow() with { Squad = [] }));
        to.Offer<Id<Quest>>((_, quest) => [new PickQuest(quest)]);
        to.Offer<Id<Unit>>((reading, unit) => reading.PlannedQuest() is not { } quest || !reading.IsOfTheCompany(unit) ? []
            : reading.PlanNow().Has(unit) ? [new TakeFromSquad(unit)] : [new PutInSquad(unit, Math.Min(reading.PlanNow().Squad.Count + 1, quest.Size))]);
        to.Condition<SquadIsPlanned>((reading, asked, _) => reading.PlannedQuest() is { } quest && (asked.AtHome is not { } atHome || atHome == (quest.Origin == Origin.AtHome)) && (!asked.IsFull || reading.IsSquadReady()));
        to.Hear<UnitLeft>((change, left) => change.StaysHome(left.Unit));
        to.Hear<LaidUp>((change, laidUp) => change.StaysHome(laidUp.Unit));
        to.Hear<StandingChanged>((change, changed) =>
        {
            if (changed.To == Standing.Captive) change.StaysHome(changed.Unit);
            // A thrall may have become the merc the squad needs.
            else if (change.Now.PlanNow() is var plan && plan.Has(changed.Unit)) change.SetPlan(plan);
        });
        to.Hear<DutyBegan>((change, began) =>
        {
            if (began.Kind is not (DutyKind.Planned or DutyKind.OnQuest)) change.StaysHome(began.Unit);
        });
    }

    internal static Refusal? WhyNotInSquad(Reading reading, Id<Unit> unit) => reading.PlanNow().Has(unit) ? null : Refusal.Because("quests/not-in-squad", ("who", new Somebody(unit)));

    private static Refusal? WhyNotPut(Reading reading, PutInSquad put)
    {
        if (reading.PlannedQuest() is not { } quest) return Refusal.Because("quests/none-picked");
        return put.Place < 1 || put.Place > quest.Size ? Refusal.Because("quests/no-such-place", ("size", Amount.Of(quest.Size))) : reading.WhyNotGo(put.Unit);
    }

    private static void Put(Change change, PutInSquad put)
    {
        Plan plan = change.Now.PlanNow();
        List<Goer> squad = [.. plan.Squad];
        int was = squad.FindIndex(goer => goer.Unit == put.Unit), place = put.Place - 1;
        if (was >= 0)
        {
            int to = Math.Min(place, squad.Count - 1);
            (squad[was], squad[to]) = (squad[to], squad[was]);
        }
        else if (squad.Count < change.Now.PlannedQuest()!.Size) squad.Insert(Math.Min(place, squad.Count), new(put.Unit));
        else squad[place] = new(put.Unit);
        change.SetPlan(plan with { Squad = squad.ToSeq() });
    }
}
