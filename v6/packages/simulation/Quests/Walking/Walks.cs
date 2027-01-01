using System.Diagnostics;
using Misfits.Calendar;
using Misfits.Core;
using Misfits.Fight;
using Misfits.Finds;
using Misfits.Items;
using Misfits.Stock;
using Misfits.Units;
using Misfits.Work;

namespace Misfits.Quests;

/// <summary>The squad goes. Nobody decides anything on the way: each room is one step of the week, and the next begins where it left them.</summary>
public static class Walks
{
    private const string AtACheck = "check", Hurt = "wound on a quest";

    /// <summary>The quest somebody is on, or how the last one went. None: nobody went, or the next board is there.</summary>
    public static Walk? WalkNow(this Reading reading) => reading.Of(QuestState.Walk.Part).Walk;

    /// <summary>The worst wound this quest can deal: its treatment costs at most a part of what the quest is worth.</summary>
    public static Star WoundStar(this Reading reading, Quest quest)
    {
        Unrounded most = Unrounded.Of(quest.Budget) * reading.The<QuestNumbers>().WoundsCost * (Unrounded.One - Unrounded.One / Boards.ShapeOf(reading, quest.Difficulty).Pays).ToShare();
        return reading.The<WoundNumbers>().Fees.Where(fee => Unrounded.Of(fee.Value) <= most).Select(fee => fee.Key).DefaultIfEmpty(Star.Lowest).Max();
    }

    /// <summary>What a gold piece of this quest is worth to those who go, or would go.</summary>
    public static Sum<Share> GoldOf(this Reading reading, Quest quest) =>
        reading.Raise(QuestsModule.QuestGold, quest.Id, Share.All, Of(reading, quest, condition => condition.Gold));

    /// <summary>For each room of the quest one, as long as they are on the way.</summary>
    internal static IEnumerable<Step> Rooms(this Reading reading) =>
        Enumerable.Range(0, reading.WalkNow() is { End: null } walk ? walk.Quest.Rooms.Count : 0).Select(_ => new Step("the next room", EnterNext, ThrowsDice: true));

    internal static Share FoeHpOf(this Reading reading, Quest quest) => reading.Raise(QuestsModule.FoeHp, quest.Id, Share.All, Of(reading, quest, condition => condition.FoeHp)).Total;

    /// <summary>A full squad leaves; any other is let go. What was packed is used up now, and what isn't there any more stays at home.</summary>
    internal static void Leave(Change change)
    {
        Talks.Clear(change);
        Plan plan = change.Now.PlanNow();
        bool isReady = change.Now.IsSquadReady();
        if (!isReady)
        {
            change.SetPlan(Plan.None);
            return;
        }
        Quest quest = change.Now.PlannedQuest()!;
        List<Goer> squad = [], without = [];
        foreach (Goer goer in plan.Squad)
        {
            Cost cost = goer.Item is { } item ? new() { Pays = change.Now.ItemCost(quest, item) } : Cost.Nothing;
            bool isThere = change.Now.CantPay(cost) is null;
            if (isThere) change.Pay(cost, Line.Of("quests/packed", ("quest", change.Now.CalledOf(quest))));
            else without.Add(goer);
            squad.Add(isThere ? goer : goer with { Item = null });
        }
        change.NoteReach();
        change.Set(QuestState.Plan, Plan.None);
        foreach (Goer goer in squad) change.SetDuty(goer.Unit, new(DutyKind.OnQuest, change.Now.Week()));
        Walk walk = change.Now.SetOut(quest, squad.ToSeq());
        change.Set(QuestState.Walk, new(walk));
        change.Unseen(unseen => Leaving.Tell(unseen, walk));
        change.Tell(new SquadLeft(quest, walk.Squad, without.ToSeq()));
    }

    /// <summary>Everything is theirs now: what they found, and more or less gold by who went.</summary>
    internal static void ComeHome(Change change)
    {
        if (change.Now.WalkNow() is not { } walk) return;
        Talks.Finish(change, walk);
        Sum<Share> more = change.Now.GoldOf(walk.Quest);
        Amount gold = Rounding.ToWhole(walk.Gold * more.Total);
        Line from = change.Now.CalledOf(walk.Quest);
        change.Gain(Holdings.Gold, gold, from);
        if (walk.Loot.Count > 0) change.GiveLoot(walk.Loot, new(from, WeWereThere: true) { BroughtBy = walk.Squad.Select(walker => walker.Unit).ToSeq() });
        change.Tell(new QuestEnded(walk, gold, more.Why));
        if (walk.IsWon) change.Tell(new QuestWon(walk.Quest));
        change.TakeOff(walk.Quest.Id, walk.IsWon ? Ending.Won : Ending.Lost);
    }

    /// <summary>A quest teaches as much as so many weeks of work, the harder the more, shared by the skills somebody used. A lost one teaches as far as they came.</summary>
    internal static void Teach(Change change)
    {
        if (change.Now.WalkNow() is not { } walk) return;
        Share pays = Boards.ShapeOf(change.Now, walk.Quest.Difficulty).Pays, easiest = change.Now.Defs<QuestShape>().Min(shape => shape.Pays);
        Unrounded weeks = Unrounded.Of(pays) / easiest;
        if (!walk.IsWon) weeks = weeks.Times(walk.Rooms, walk.Quest.Rooms.Count);
        foreach (Walker walker in walk.Squad)
        {
            if (!change.Now.IsHere(walker.Unit)) continue;
            Key<Skill>[] used = [.. walk.Used.Where(one => one.Unit == walker.Unit).Select(one => one.Skill).Distinct()];
            if (used.Length == 0) used = [change.Now.FightsWith(walker.Unit)];
            // Each by the level it has now: what one skill learns changes nothing about the next.
            (Key<Skill> Skill, Amount Xp)[] learns = [.. from skill in used
                                                         where change.Now.SkillsOf(walker.Unit).ContainsKey(skill)
                                                         select (skill, (Unrounded.Of(change.Now.XpOfAWeek(change.Now.SkillsOf(walker.Unit)[skill].Level)) * weeks).Times(1, used.Length).ToAmount())];
            foreach ((Key<Skill> skill, Amount xp) in learns) change.GiveXp(walker.Unit, skill, xp, Teacher.Quest);
        }
    }

    public static Line CalledOf(this Reading reading, Quest quest) => quest.Says ?? reading.NameOf(quest.Place);

    private static Seq<Bonus> Of(Reading reading, Quest quest, Func<QuestCondition, Share> what) =>
        quest.Conditions.Where(one => what(reading.Def(one.What)) != Share.None).Select(one => new Bonus(reading.NameOf(one.What), new WholeGame()) { Share = what(reading.Def(one.What)) }).ToSeq();

    private static void EnterNext(Change change)
    {
        if (change.Now.WalkNow() is not { End: null } walk) return;
        change.Tell(new RoomEntered(walk.Quest.Id, walk.Rooms));
        switch (walk.Quest.Rooms[walk.Rooms])
        {
            case FightRoom fight: Fight(change, walk, fight); break;
            case CheckRoom check: Try(change, walk, check); break;
            case TreasureRoom treasure: Find(change, walk, treasure); break;
            default: throw new UnreachableException();
        }
    }

    private static void Fight(Change change, Walk walk, FightRoom room)
    {
        Seq<Fighter> line = walk.Line(change.Now.Ready(walk));
        Bout bout = change.Now.BoutIn(walk.Quest, room, line);
        BattleRecord record = change.Now.Fight(bout, Luck.Thrown(change.Dice, walk.Quest.Id.Number, walk.Rooms));
        Walk after = walk.Fought(room, record) with
        {
            Used = [.. walk.Used, .. line.Select(fighter => new SkillUsed(fighter.Unit, change.Now.FightsWith(fighter.Unit)))],
            Fights = [.. walk.Fights, FightSummary.Of(walk.Rooms, bout, record) with { IsLast = room.IsLast, Great = Feats.Of(bout, record, change.Now.Telling(), () => change.Dice("what is told of a fight", walk.Quest.Id.Number, walk.Rooms)) }],
        };
        foreach ((Walker walker, CameOut came) in walk.Squad.Zip(record.Squad))
            if (came.IsDown) Wound(change, walk, walker.Unit);
        if (record.IsWon) after = after.Rested(MostOf(change.Now, after), change.Now.The<QuestNumbers>().Rest);
        change.Set(QuestState.Walk, new(after));
        change.Tell(new FightEnded(walk.Quest.Id, walk.Rooms, bout, record, after.Squad.Select(walker => walker.Hp).ToSeq()));
    }

    private static void Try(Change change, Walk walk, CheckRoom room)
    {
        Seq<Id<Unit>> squad = walk.Squad.Select(walker => walker.Unit).ToSeq();
        Id<Unit> by = change.Now.GoesFor(room.Skill, squad);
        Share chance = change.Now.CheckChance(by, room.Skill, walk.Quest.Level, walk.PackOf());
        bool isPassed = change.Dice(AtACheck, walk.Quest.Id.Number, walk.Rooms).Chance(chance);
        Walk after = walk.Checked(room, MostOf(change.Now, walk), isPassed ? Share.All : Share.None, change.Now.The<FoeNumbers>().Costs);
        Tried tried = new(walk.Rooms, by, room.Skill, chance, isPassed, after.Squad.Select(walker => walker.Hp).ToSeq()) { Level = change.Now.WorkingLevel(by, room.Skill).Total };
        after = after with { Used = [.. after.Used, new(by, room.Skill)], Checks = [.. after.Checks, tried] };
        if (isPassed && room is PrizeRoom prize) after = after.With(prize.Prize);
        if (!isPassed && room is HazardRoom { Hazard: Holds.Wound }) Wound(change, walk, by);
        change.Set(QuestState.Walk, new(after));
        if (walk.Quest.Origin != Origin.AtHome) change.Tell(new CurioMet(walk.Quest.Place, room.Curio));
        change.Tell(new CheckDone(walk.Quest, room, tried));
        if (isPassed && room is PrizeRoom { Prize: var won }) change.Tell(new PrizeFound(won));
    }

    private static void Find(Change change, Walk walk, TreasureRoom room)
    {
        Walk after = walk with { Rooms = walk.Rooms + 1, Gold = walk.Gold + room.Gold, Loot = [.. walk.Loot, .. room.Loot], End = WalkEnd.Won };
        change.Set(QuestState.Walk, new(after));
        change.Tell(new TreasureFound(room.Gold, room.Loot));
    }

    internal static Walk With(this Walk walk, Loot prize) => prize is HoldingLoot { What: var what } gold && what == Holdings.Gold ? walk with { Gold = walk.Gold + gold.HowMuch } : walk with { Loot = [.. walk.Loot, prize] };

    private static void Wound(Change change, Walk walk, Id<Unit> unit) => change.Wound(change.Dice(Hurt, walk.Quest.Id.Number, walk.Rooms, unit.Number), unit, change.Now.WoundStar(walk.Quest));

    private static Seq<Amount> MostOf(Reading reading, Walk walk) => walk.Squad.Select(walker => reading.FighterOf(walker.Unit, walker.Item).MaxHp).ToSeq();

    internal static Seq<Key<BattleItem>> PackOf(this Walk walk) => walk.Squad.Select(walker => walker.Item).OfType<Key<BattleItem>>().ToSeq();
}
