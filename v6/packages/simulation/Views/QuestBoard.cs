using Misfits.Calendar;
using Misfits.Core;
using Misfits.Factions;
using Misfits.Fight;
using Misfits.Fort;
using Misfits.Quests;
using Misfits.Units;

namespace Misfits.Views;

/// <summary>The week's board: every quest that can be taken, and which one the squad is for.</summary>
/// <param name="Sent">None: nobody goes this week.</param>
/// <param name="Home">Where the fort stands on the map. None: it has no place there yet.</param>
public sealed record QuestBoardView(int Week, Key<Season> Season, Seq<QuestNotice> Notices, Id<Quest>? Sent, MapPoint? Home);

/// <summary>A quest's notice on the board. Its chance isn't here: that is found beside the game (Chances.OfCard).</summary>
/// <param name="Called">What it is called; its place, where it has no name of its own.</param>
/// <param name="Skulls">How hard, from 1.</param>
/// <param name="Size">Of the squad.</param>
/// <param name="Picture">What its pictures' names begin with: "q108".</param>
/// <param name="Point">On the map. None: it is fought in the fort.</param>
/// <param name="WeeksLeft">With this one.</param>
/// <param name="Mods">What all its foes have.</param>
/// <param name="Stops">In the order in which the squad walks them, the treasure last.</param>
/// <param name="Gold">What lies with the treasure and with the foes.</param>
/// <param name="Loot">What lies with the treasure. What the checks hold stands at their stops.</param>
/// <param name="Begins">Where they come in.</param>
/// <param name="Squad">Who is chosen for it, front to back.</param>
public sealed record QuestNotice(Id<Quest> Id, Origin Origin, Line Called, Line Place, Key<Difficulty> Difficulty, int Skulls, int Level, int Size, string Picture, MapPoint? Point, Key<Weather> Weather, int WeeksLeft,
    EnemyOnNotice Enemy, Seq<ModView> Mods, Seq<StopOnNotice> Stops, Amount Gold, Seq<LootView> Loot, Seq<ConditionOnNotice> Conditions, RoomOnNotice Begins, Seq<Id<Unit>> Squad)
{
    /// <summary>None: the company's own work.</summary>
    public AskedBy? Client { get; init; }
    /// <summary>How steps sound where they come in. None: it is in the fort.</summary>
    public string? Step { get; init; }
    /// <summary>They leave as the week ends.</summary>
    public bool IsSent { get; init; }
    /// <summary>On such a one everybody does little but those who have the answer.</summary>
    public Odd? Odd { get; init; }
}

/// <param name="WeakTo">Takes much of this kind of damage.</param>
/// <param name="Resists">Takes little of it.</param>
/// <param name="Drawn">Who waits in the last fight, its leader first.</param>
/// <param name="Where">Where they wait.</param>
public sealed record EnemyOnNotice(Key<EnemyKind> Kind, Line Name, Named<DamageKind>? WeakTo, Named<DamageKind>? Resists, Seq<Key<Enemy>> Drawn, RoomOnNotice Where);

/// <param name="Picture">Of the place's room: "q108-r6". None: it is in the fort.</param>
/// <param name="Building">The room of the fort, and its tier.</param>
public sealed record RoomOnNotice(string? Picture, (Key<BuildingKind> Kind, int Tier)? Building);

/// <summary>The faction that asks.</summary>
/// <param name="Cloth">Its colour, "#8a2f22".</param>
public sealed record AskedBy(Key<Faction> Faction, Line Name, string Cloth);

/// <param name="Favour">What the faction gives for it when it is won.</param>
public sealed record ConditionOnNotice(Key<QuestCondition> What, Line Name, Line About, Amount Favour)
{
    /// <summary>What it changes, by the rules.</summary>
    public required Seq<ChangeOnNotice> Changes { get; init; }
    /// <summary>The country on which it lies. None: it lies on something else.</summary>
    public Key<Country>? Country { get; init; }
}

public enum Changed { FoeHp, StartHp, Reward, Gold, Favour }

/// <param name="By">So much more; below nothing, less. Nothing for favour, which is no share.</param>
public sealed record ChangeOnNotice(Changed What, Share By);

/// <summary>One stop of the way, as small as it stands on a notice.</summary>
public abstract record StopOnNotice
{
    /// <param name="Leader">The highest among them.</param>
    public sealed record Fight(Rank Leader, int Foes) : StopOnNotice;

    /// <param name="Prize">None: it is a hazard.</param>
    public sealed record Check(Key<Skill> Skill, LootView? Prize, Quests.Holds? Hazard) : StopOnNotice;

    public sealed record Treasure : StopOnNotice;
}

public static class QuestBoards
{
    private static readonly Derived<TheGame, QuestBoardView> View = new("the quest board's view", (reading, _) =>
        new(reading.Week(), reading.SeasonOf(reading.Week()).Key, reading.Board().Select(quest => Notice(reading, quest)).ToSeq(), reading.SentNow().Quest, reading.HomePlace()?.Point));

    public static QuestBoardView QuestBoardView(this Reading reading) => reading.Get(View);

    /// <summary>Why nobody is on a quest this week, though there are quests (D-1103 point 4593). None: somebody goes, or there is nothing to go to.</summary>
    internal static Line? WhyNobodyGoes(this Reading reading) =>
        reading.Board().Count == 0 || reading.SentNow().Quest is not null ? null
        : reading.WaitsForSend() is not null ? Line.Of("board/not-sent")
        : reading.Board().FirstOrDefault(quest => reading.ChosenFor(quest.Id).Count > 0) is not { } quest ? Line.Of("board/none-picked")
        : reading.LacksOf(quest) == SquadLacks.People ? Line.Of("board/needs-people") : Line.Of("board/needs-a-merc");

    /// <summary>The quest whose squad could leave and was not sent: first the one the player looked at last. None: somebody is sent, or no squad could leave.</summary>
    internal static Id<Quest>? WaitsForSend(this Reading reading) => reading.SentNow().Quest is not null ? null
        : reading.Board().Where(quest => reading.IsSquadReady(quest.Id)).OrderBy(quest => quest.Id != reading.PlanNow().Quest).Select(quest => (Id<Quest>?)quest.Id).FirstOrDefault();

    private static QuestNotice Notice(Reading reading, Quest quest)
    {
        Place place = reading.Def(quest.Place);
        EnemyKind enemy = reading.Def(place.Enemy);
        TreasureRoom? treasure = quest.Rooms.OfType<TreasureRoom>().FirstOrDefault();
        return new(quest.Id, quest.Origin, reading.CalledOf(quest), reading.NameOf(place.Key), quest.Difficulty, reading.Def(quest.Difficulty).Order, quest.Level, quest.Size, place.Picture,
            quest.Origin == Origin.AtHome ? null : place.Point, quest.Weather, quest.LastWeek - reading.Week() + 1,
            Enemy(reading, quest, place, enemy), quest.Mods.Select(mod => reading.ModView(mod)).ToSeq(), quest.Rooms.Select(room => Stop(reading, room)).ToSeq(),
            quest.Rooms.OfType<FightRoom>().Aggregate(treasure?.Gold ?? Amount.Zero, (sum, fight) => sum + fight.Gold), (treasure?.Loot ?? []).Select(loot => LootView.Of(reading, loot)).ToSeq(),
            quest.Conditions.Select(on => Condition(reading, quest, on)).ToSeq(), Room(reading, place, quest.Rooms[0]), reading.ChosenFor(quest.Id).Select(goer => goer.Unit).ToSeq())
        {
            Client = quest.Client is { } client && reading.Defs<Faction>().FirstOrDefault(one => one.Country == client) is { } faction ? new(faction.Key, reading.NameOf(faction.Country), faction.Cloth) : null,
            Step = place.Rooms.FirstOrDefault(one => one.Key == quest.Rooms[0].Where.OfPlace)?.StepIn(quest.Weather),
            IsSent = reading.IsSent(quest.Id),
            Odd = quest.Odd,
        };
    }

    private static EnemyOnNotice Enemy(Reading reading, Quest quest, Place place, EnemyKind enemy)
    {
        FightRoom last = quest.Rooms.OfType<FightRoom>().Last();
        return new(enemy.Key, reading.NameOf(enemy.Key), Kind(enemy.WeakTo), Kind(enemy.Resists), last.Foes.OrderByDescending(foe => foe.Rank).Select(foe => foe.Drawn!.Value).ToSeq(), Room(reading, place, last));

        Named<DamageKind>? Kind(Key<DamageKind>? kind) => kind is { } key ? new(key, reading.NameOf(key)) : null;
    }

    private static RoomOnNotice Room(Reading reading, Place place, QuestRoom room) => Room(reading, place, room.Where);

    internal static RoomOnNotice Room(Reading reading, Place place, RoomAt where) =>
        new(where.OfPlace is { } own ? $"{place.Picture}-{own}" : null, where.OfFort is { } building ? (building, reading.Standing(building)?.Tier ?? 1) : null);

    internal static Seq<ChangeOnNotice> ChangesOf(QuestCondition rules)
    {
        (Changed What, Share By)[] all = [(Changed.FoeHp, rules.FoeHp), (Changed.StartHp, rules.StartHp), (Changed.Reward, rules.Reward), (Changed.Gold, rules.Gold)];
        return [.. all.Where(one => one.By != Share.None).Select(one => new ChangeOnNotice(one.What, one.By)), .. rules.PaysFavour ? [new ChangeOnNotice(Changed.Favour, Share.None)] : Array.Empty<ChangeOnNotice>()];
    }

    internal static ConditionOnNotice Condition(Reading reading, Quest quest, OnCard on)
    {
        QuestCondition rules = reading.Def(on.What);
        return new(on.What, reading.NameOf(on.What), reading.WordOf(on.What, "about"), on.Favour)
        {
            Country = rules.On == LiesOn.Country ? reading.Def(quest.Place).Country : null,
            Changes = ChangesOf(rules),
        };
    }

    internal static StopOnNotice Stop(Reading reading, QuestRoom room) => room switch
    {
        FightRoom fight => new StopOnNotice.Fight(fight.Foes.Max(foe => foe.Rank), fight.Foes.Count),
        PrizeRoom prize => new StopOnNotice.Check(prize.Skill, LootView.Of(reading, prize.Prize), null),
        HazardRoom hazard => new StopOnNotice.Check(hazard.Skill, null, hazard.Hazard),
        _ => new StopOnNotice.Treasure(),
    };
}
