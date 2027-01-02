using Misfits.Core;
using Misfits.Units;
using Misfits.Work;

namespace Misfits.Quests;

/// <summary>A squad is being chosen for a quest, or was sent to one.</summary>
public sealed record QuestIsPicked : Condition;

/// <summary>Somebody leaves as the week ends.</summary>
public sealed record SquadIsSent : Condition
{
    /// <summary>They come to us.</summary>
    public bool? AtHome { get; init; }
}

/// <summary>Who goes this week. Until the week ends everything can be changed. Each quest keeps the squad that was chosen for it, and one of them can be sent.</summary>
public static class Squads
{
    /// <summary>The quest whose squad is being chosen.</summary>
    public static Plan PlanNow(this Reading reading) => reading.Of(QuestState.Picked.Part).Open is { } quest ? new(quest, reading.ChosenFor(quest)) : Plan.None;

    public static Quest? PlannedQuest(this Reading reading) => reading.Of(QuestState.Picked.Part).Open is { } quest ? reading.Quest(quest) : null;

    /// <summary>Who leaves as the week ends, and where to. None: nobody was sent.</summary>
    public static Plan SentNow(this Reading reading) => reading.Of(QuestState.Picked.Part).Sent is { } quest ? new(quest, reading.ChosenFor(quest)) : Plan.None;

    public static bool IsSent(this Reading reading, Id<Quest> quest) => reading.Of(QuestState.Picked.Part).Sent == quest;

    public static Seq<Goer> ChosenFor(this Reading reading, Id<Quest> quest) => reading.Row(QuestState.Chosen.Table, quest)?.Squad ?? [];

    /// <summary>Why they can't go on a quest. Mercs and thralls go, captives don't.</summary>
    public static Refusal? WhyNotGo(this Reading reading, Id<Unit> unit)
    {
        if (reading.WhyNotHere(unit) is { } gone) return gone;
        if (!reading.IsOfTheCompany(unit)) return Because("quests/captives-dont-go");
        if (reading.IsLaidUp(unit)) return Because("quests/laid-up");
        return reading.WhyOnTheRun(unit) ?? (reading.WhyAway(unit) is DutyKind.OnLoan ? Because("quests/on-loan") : null);

        Refusal Because(string key) => Refusal.Because(key, ("who", new Somebody(unit)));
    }

    /// <summary>It is full, and one of them at least is a merc: it can be sent.</summary>
    public static bool IsSquadReady(this Reading reading, Id<Quest> quest) => reading.Quest(quest) is { } card && CanLeave(reading, card, reading.ChosenFor(quest));

    internal static bool CanLeave(Reading reading, Quest quest, Seq<Goer> squad) => squad.Count == quest.Size && squad.Any(goer => reading.Unit(goer.Unit).Standing == Standing.Merc);

    /// <summary>A squad that was sent and is now another has to be sent again.</summary>
    internal static void Choose(this Change change, Id<Quest> quest, Seq<Goer> squad)
    {
        if (squad.Equals(change.Now.ChosenFor(quest))) return;
        if (change.Now.IsSent(quest)) change.CallBack();
        if (squad.Count > 0) change.Put(QuestState.Chosen, quest, new(squad));
        else change.Drop(QuestState.Chosen, quest);
    }

    /// <summary>For the one whose squad is being chosen.</summary>
    internal static void Choose(this Change change, Seq<Goer> squad)
    {
        if (change.Now.PlanNow().Quest is { } quest) change.Choose(quest, squad);
    }

    /// <summary>The card is gone.</summary>
    internal static void Forget(this Change change, Id<Quest> quest)
    {
        change.Choose(quest, []);
        if (change.Now.PlanNow().Quest == quest) change.Set(QuestState.Picked, change.Now.Of(QuestState.Picked.Part) with { Open = null });
    }

    /// <summary>The week ends: nobody is chosen for anything any more.</summary>
    internal static void ForgetAll(this Change change)
    {
        foreach ((Id<Quest> quest, _) in change.Now.Of(QuestState.Chosen.Table).ToArray()) change.Drop(QuestState.Chosen, quest);
        change.Set(QuestState.Picked, Picked.None);
    }

    internal static void StaysHome(this Change change, Id<Unit> unit)
    {
        foreach ((Id<Quest> quest, Chosen chosen) in change.Now.Of(QuestState.Chosen.Table).ToArray()) change.Choose(quest, chosen.Squad.Where(goer => goer.Unit != unit).ToSeq());
    }

    private static void Send(Change change, Id<Quest> quest)
    {
        change.CallBack();
        // First that they are sent: whoever hears of a duty finds it as it is.
        change.Set(QuestState.Picked, change.Now.Of(QuestState.Picked.Part) with { Sent = quest });
        foreach (Goer goer in change.Now.ChosenFor(quest)) change.SetDuty(goer.Unit, new(DutyKind.Planned));
    }

    private static void CallBack(this Change change)
    {
        Plan sent = change.Now.SentNow();
        if (sent.Quest is null) return;
        change.Set(QuestState.Picked, change.Now.Of(QuestState.Picked.Part) with { Sent = null });
        foreach (Goer goer in sent.Squad)
            if (change.Now.DutyOf(goer.Unit)?.Kind == DutyKind.Planned) change.EndDuty(goer.Unit);
    }

    internal static void Add(Registry to)
    {
        to.Command<PickQuest>(
            (reading, pick) => pick.Quest is not { } quest ? null : reading.Quest(quest) is null ? Refusal.Because("quests/gone") : reading.HasBoard() ? null : Refusal.Because("quests/no-board"),
            (change, pick) => change.Set(QuestState.Picked, change.Now.Of(QuestState.Picked.Part) with { Open = pick.Quest }));
        to.Command<PutInSquad>(WhyNotPut, Put);
        to.Command<TakeFromSquad>((reading, take) => WhyNotInSquad(reading, take.Unit), (change, take) => change.StaysHome(take.Unit));
        to.Command<ClearSquad>((_, _) => null, (change, _) => change.Choose([]));
        to.Command<SendSquad>((reading, send) => WhyNotSent(reading, send.Quest), (change, send) => Send(change, send.Quest));
        to.Command<CallBackSquad>((reading, _) => reading.SentNow().Quest is null ? Refusal.Because("quests/nobody-is-sent") : null, (change, _) => change.CallBack());
        to.Offer<Id<Quest>>((reading, quest) => reading.IsSent(quest) ? [new PickQuest(quest), new CallBackSquad()] : reading.IsSquadReady(quest) ? [new PickQuest(quest), new SendSquad(quest)] : [new PickQuest(quest)]);
        to.Offer<Id<Unit>>((reading, unit) => reading.PlannedQuest() is not { } quest || !reading.IsOfTheCompany(unit) ? []
            : reading.PlanNow().Has(unit) ? [new TakeFromSquad(unit)] : [new PutInSquad(unit, Math.Min(reading.PlanNow().Squad.Count + 1, quest.Size))]);
        to.Condition<QuestIsPicked>((reading, _, _) => reading.Of(QuestState.Picked.Part) is { Open: not null } or { Sent: not null });
        to.Condition<SquadIsSent>((reading, asked, _) => reading.SentNow().Quest is { } sent && (asked.AtHome is not { } atHome || atHome == (reading.Quest(sent)!.Origin == Origin.AtHome)));
        to.Hear<UnitLeft>((change, left) => change.StaysHome(left.Unit));
        to.Hear<LaidUp>((change, laidUp) => change.StaysHome(laidUp.Unit));
        to.Hear<StandingChanged>((change, changed) =>
        {
            if (changed.To == Standing.Captive) change.StaysHome(changed.Unit);
            // It may have been their only merc.
            else if (change.Now.SentNow().Quest is { } sent && !change.Now.IsSquadReady(sent)) change.CallBack();
        });
        to.Hear<DutyBegan>((change, began) =>
        {
            if (began.Kind is not (DutyKind.Planned or DutyKind.OnQuest)) change.StaysHome(began.Unit);
        });
    }

    internal static Refusal? WhyNotInSquad(Reading reading, Id<Unit> unit) => reading.PlanNow().Has(unit) ? null : Refusal.Because("quests/not-in-squad", ("who", new Somebody(unit)));

    private static Refusal? WhyNotSent(Reading reading, Id<Quest> quest) => reading.Quest(quest) is not { } card ? Refusal.Because("quests/gone")
        : reading.IsSent(quest) ? Refusal.Because("quests/is-sent")
        : reading.ChosenFor(quest).Count < card.Size ? Refusal.Because("quests/needs-people")
        : reading.IsSquadReady(quest) ? null : Refusal.Because("quests/needs-a-merc");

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
        change.Choose(squad.ToSeq());
    }
}
