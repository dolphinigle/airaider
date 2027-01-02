using Misfits.Calendar;
using Misfits.Core;
using Misfits.Events;
using Misfits.Fight;
using Misfits.Finds;
using Misfits.Fort;
using Misfits.Needs;
using Misfits.Quests;
using Misfits.Stock;
using Misfits.Trade;
using Misfits.Units;

namespace Misfits.Records;

/// <summary>What the week brought. Only the last one is kept; what a later year tells of it stands in <see cref="WeekInBrief"/>.</summary>
/// <param name="Facts">In the order in which they were told: levels, lessons, side quests, who was held back.</param>
public sealed record WeekReport(int Week, Seq<Fact> Facts, Seq<Remark> Comments)
{
    /// <summary>What a few say before the painting of the tier that the week reached.</summary>
    public Seq<Remark> AtNewTier { get; init; } = [];
}

internal sealed record ReportKept(WeekReport? Last);

/// <summary>What is kept of a week for good, but for what people remember of it.</summary>
public sealed record WeekInBrief
{
    public required Amount GoldIn { get; init; }
    public required Amount GoldOut { get; init; }
    public required Amount Prestige { get; init; }
    /// <summary>Of all mercs, on average. None: there are none.</summary>
    public Amount? Morale { get; init; }
    public Amount? Terror { get; init; }
    public required Amount Control { get; init; }
    public required Amount Defiance { get; init; }
    public required int Buildings { get; init; }
    /// <summary>So many got too little to eat or drink.</summary>
    public required int Hungry { get; init; }
    public Seq<LevelReached> Levels { get; init; } = [];
    public Seq<WorkedElsewhere> LentOut { get; init; } = [];
    /// <summary>For goods somebody had asked for.</summary>
    public Amount GoldForGoods { get; init; }
    public QuestInBrief? Quest { get; init; }
}

/// <param name="Skill">By which they have it.</param>
public sealed record LevelReached(Id<Unit> Unit, Key<Skill> Skill, int Level);

public sealed record WorkedElsewhere(Id<Unit> Unit, Amount Gold);

/// <param name="Where">What it is called where it happened.</param>
/// <param name="MostValuable">None: they were alone, or nobody did anything.</param>
public sealed record QuestInBrief(Key<Place> Place, Line Where, Key<Difficulty> Difficulty, bool IsRaid, bool IsWon, Seq<Id<Unit>> Squad, Id<Unit>? MostValuable, Seq<Id<Unit>> Hurt, Amount Gold, Seq<Loot> Loot)
{
    /// <summary>Where the last fight was, and the strongest they met there.</summary>
    public required RoomAt LastFight { get; init; }
    public Seq<Key<Enemy>> Foes { get; init; } = [];
}

public static class Reports
{
    private const int FoesInBrief = 3;

    /// <summary>None before the first week is over.</summary>
    public static WeekReport? LastReport(this Reading reading) => reading.Of(RecordState.Report.Part).Last;

    public static WeekInBrief? InBrief(this Reading reading, int week) => reading.Row(RecordState.Weeks.Table, week);

    /// <summary>When everything of a week has happened. What a small news tells is left to it.</summary>
    internal static void Write(Change change)
    {
        Reading now = change.Now;
        int week = now.Week();
        Seq<HeardFact> heard = now.HeardSoFar();
        Seq<Fact> facts = heard.Select(one => one.Of).Where(Hearing.IsForReport).ToSeq();
        IEnumerable<FittingComment> worthAWord = heard.Where(one => one.News.Count == 0).SelectMany(one => one.Comments).Concat(Hearing.OnHowThingsStand(now));
        change.Set(RecordState.Report, new(new(week, facts, now.Comment(change.Dice("who speaks in the report", week), worthAWord.Select(one => (one, one)), now.The<RecordNumbers>().CommentsInReport, spoke: []).Select(one => one.Says).ToSeq())
        {
            AtNewTier = AtNewTier.Say(now, change.Dice("who speaks at a new tier", week), facts),
        }));
        change.Put(RecordState.Weeks, week, Brief(now, facts));
        // The newspaper takes what is left.
        change.Set(RecordState.Heard, new(heard.Where(one => one.News.Count > 0).Select(one => one with { IsReported = true }).ToSeq()));
    }

    private static WeekInBrief Brief(Reading reading, Seq<Fact> facts)
    {
        Amount[] gold = [.. reading.LastWeek(Holdings.Gold).Entries.Select(entry => entry.Amount)];
        SideQuestDone[] done = [.. facts.OfType<SideQuestDone>()];
        return new()
        {
            GoldIn = SumOf(gold.Where(amount => amount > Amount.Zero)),
            GoldOut = SumOf(gold.Where(amount => amount < Amount.Zero)),
            Prestige = reading.Held(Holdings.Prestige),
            Morale = Average(reading, reading.Mercs()),
            Terror = Average(reading, reading.Thralls()),
            Control = reading.Control(),
            Defiance = reading.Defiance(),
            Buildings = reading.Buildings().Count,
            Hungry = facts.OfType<WentHungry>().Select(one => one.Unit).Distinct().Count(),
            Levels = facts.OfType<LevelRose>().Select(rose => rose.Unit).Distinct().Select(unit => Reached(reading, unit)).ToSeq(),
            LentOut = done.Where(one => one.SideQuest is { Asks: AsksLoan, Who: not null }).Select(one => new WorkedElsewhere(one.SideQuest.Who!.Value, one.Gold)).ToSeq(),
            GoldForGoods = SumOf(done.Where(one => one.SideQuest.Asks is AsksGoods).Select(one => one.Gold)),
            Quest = facts.OfType<QuestEnded>().Select(ended => Told(reading, ended, facts)).FirstOrDefault(),
        };
    }

    private static LevelReached Reached(Reading reading, Id<Unit> unit)
    {
        (Key<Skill> skill, OwnSkill best) = reading.SkillsOf(unit).MaxBy(skill => skill.Value.Level);
        return new(unit, skill, best.Level);
    }

    private static QuestInBrief Told(Reading reading, QuestEnded ended, Seq<Fact> facts)
    {
        (Walk walk, Quest quest) = (ended.Walk, ended.Walk.Quest);
        Seq<Id<Unit>> squad = walk.Squad.Select(walker => walker.Unit).ToSeq();
        FightRoom last = quest.Rooms.OfType<FightRoom>().Last();
        return new(quest.Place, reading.CalledOf(quest), quest.Difficulty, reading.StoryOfCard(quest.Id)?.Of is RaidCame or CollectorsCame, walk.IsWon, squad, walk.MostValuable, facts.OfType<Wounded>().Where(one => !one.IsAtHome).Select(one => one.Unit).Where(squad.Contains).Distinct().ToSeq(), ended.Gold, walk.Loot)
        {
            LastFight = last.Where,
            Foes = last.Foes.OrderByDescending(foe => foe.Rank).Select(foe => foe.Drawn).OfType<Key<Enemy>>().Take(FoesInBrief).ToSeq(),
        };
    }

    private static Amount? Average(Reading reading, Seq<Id<Unit>> of) => of.Count == 0 ? null : SumOf(of.Select(unit => reading.SpiritsNow(unit).Points)) / Amount.Of(of.Count);

    private static Amount SumOf(IEnumerable<Amount> all) => all.Aggregate(Amount.Zero, (sum, one) => sum + one);
}
