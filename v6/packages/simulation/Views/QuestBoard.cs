using Misfits.Calendar;
using Misfits.Core;
using Misfits.Factions;
using Misfits.Fight;
using Misfits.Quests;
using Misfits.Units;

namespace Misfits.Views;

/// <summary>The week's board: every quest that can be taken, and which one the squad is for.</summary>
/// <param name="Planned">None: nobody goes this week.</param>
public sealed record QuestBoardView(int Week, Seq<QuestNotice> Notices, Id<Quest>? Planned);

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
/// <param name="Squad">Who is planned for it, front to back.</param>
public sealed record QuestNotice(Id<Quest> Id, Origin Origin, Line Called, Line Place, Key<Difficulty> Difficulty, int Skulls, int Level, int Size, string Picture, MapPoint? Point, Key<Weather> Weather, int WeeksLeft,
    EnemyOnNotice Enemy, Seq<Key<FoeMod>> Mods, Seq<StopOnNotice> Stops, Amount Gold, Seq<LootView> Loot, Seq<ConditionOnNotice> Conditions, Seq<Id<Unit>> Squad)
{
    /// <summary>None: the company's own work.</summary>
    public AskedBy? Client { get; init; }
    /// <summary>It is full, and a merc is among them: they leave as the week ends.</summary>
    public bool IsReady { get; init; }
    /// <summary>On such a one everybody does little but those who have the answer.</summary>
    public Odd? Odd { get; init; }
}

/// <param name="WeakTo">Takes much of this kind of damage.</param>
/// <param name="Resists">Takes little of it.</param>
public sealed record EnemyOnNotice(Key<EnemyKind> Kind, Line Name, Key<DamageKind>? WeakTo, Key<DamageKind>? Resists);

/// <summary>The faction that asks.</summary>
/// <param name="Cloth">Its colour, "#8a2f22".</param>
public sealed record AskedBy(Key<Faction> Faction, Line Name, string Cloth);

/// <param name="Favour">What the faction gives for it when it is won.</param>
public sealed record ConditionOnNotice(Key<QuestCondition> What, Line Name, Line About, Amount Favour);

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
        new(reading.Week(), reading.Board().Select(quest => Notice(reading, quest)).ToSeq(), reading.PlanNow().Quest));

    public static QuestBoardView QuestBoardView(this Reading reading) => reading.Get(View);

    private static QuestNotice Notice(Reading reading, Quest quest)
    {
        Place place = reading.Def(quest.Place);
        EnemyKind enemy = reading.Def(place.Enemy);
        Plan plan = reading.PlanNow();
        bool isPlanned = plan.Quest == quest.Id;
        TreasureRoom? treasure = quest.Rooms.OfType<TreasureRoom>().FirstOrDefault();
        return new(quest.Id, quest.Origin, reading.CalledOf(quest), reading.NameOf(place.Key), quest.Difficulty, reading.Def(quest.Difficulty).Order, quest.Level, quest.Size, place.Picture,
            quest.Origin == Origin.AtHome ? null : place.Point, quest.Weather, quest.LastWeek - reading.Week() + 1,
            new(enemy.Key, reading.NameOf(enemy.Key), enemy.WeakTo, enemy.Resists), quest.Mods, quest.Rooms.Select(room => Stop(reading, room)).ToSeq(),
            quest.Rooms.OfType<FightRoom>().Aggregate(treasure?.Gold ?? Amount.Zero, (sum, fight) => sum + fight.Gold), (treasure?.Loot ?? []).Select(loot => LootView.Of(reading, loot)).ToSeq(),
            quest.Conditions.Select(on => new ConditionOnNotice(on.What, reading.NameOf(on.What), reading.WordOf(on.What, "about"), on.Favour)).ToSeq(), isPlanned ? plan.Squad.Select(goer => goer.Unit).ToSeq() : [])
        {
            Client = quest.Client is { } client && reading.Defs<Faction>().FirstOrDefault(one => one.Country == client.Country) is { } faction ? new(faction.Key, reading.NameOf(faction.Key), faction.Cloth) : null,
            IsReady = isPlanned && reading.IsSquadReady(),
            Odd = quest.Odd,
        };
    }

    private static StopOnNotice Stop(Reading reading, QuestRoom room) => room switch
    {
        FightRoom fight => new StopOnNotice.Fight(fight.Foes.Max(foe => foe.Rank), fight.Foes.Count),
        PrizeRoom prize => new StopOnNotice.Check(prize.Skill, LootView.Of(reading, prize.Prize), null),
        HazardRoom hazard => new StopOnNotice.Check(hazard.Skill, null, hazard.Hazard),
        _ => new StopOnNotice.Treasure(),
    };
}
