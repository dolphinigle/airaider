using Misfits.Core;
using Misfits.Fight;
using Misfits.Units;

namespace Misfits.Quests;

/// <summary>Somebody went on a quest this week; or besides, it was won, or lost.</summary>
public sealed record QuestWas : Condition
{
    public bool? Won { get; init; }
    public Key<Difficulty>? Difficulty { get; init; }
    /// <summary>They came to us.</summary>
    public bool? AtHome { get; init; }
}

/// <summary>Nobody of the squad has a wound that they didn't leave with.</summary>
public sealed record NobodyWasHurt : Condition;

/// <summary>One of them had the battle item against what made the foes of this quest hard.</summary>
public sealed record HadTheRightItem : Condition;

/// <summary>A merc who went along has a skill for fighting.</summary>
public sealed record FighterWentAlong : Condition;

/// <summary>What was told is a fight in which a foe was hit where it is weak.</summary>
public sealed record WeakSpotWasHit : Condition
{
    protected override string IsAbout => nameof(FightEnded);
}

/// <summary>A quest on the board asks for a skill.</summary>
public sealed record QuestAsksForSkill : Condition;

public sealed record QuestWasAt(Key<Place> Place) : Condition;

public sealed record QuestWasAgainst(Key<EnemyKind> Enemy) : Condition;

public sealed record QuestWeatherWas(Key<Weather> Weather) : Condition;

public sealed record WasInSquad(Role<Id<Unit>> Who) : Condition;

/// <summary>In a fight of it they were down at the end.</summary>
public sealed record FellOnQuest(Role<Id<Unit>> Who) : Condition;

/// <summary>What content can ask about this week's quest, until the next board is dealt.</summary>
internal static class WalkConditions
{
    public static void Add(Registry to)
    {
        to.Condition<QuestWas>((reading, asked, _) => reading.WalkNow() is { End: not null } walk && (asked.Won ?? walk.IsWon) == walk.IsWon
            && (asked.Difficulty ?? walk.Quest.Difficulty) == walk.Quest.Difficulty && (asked.AtHome is not { } atHome || atHome == (walk.Quest.Origin == Origin.AtHome)));
        to.Condition<NobodyWasHurt>((reading, _, _) => reading.WalkNow() is { } walk && walk.Squad.All(walker => reading.WoundsOf(walker.Unit).All(walker.Wounds.Contains)));
        to.Condition<HadTheRightItem>((reading, _, _) => reading.WalkNow() is { Fights.Count: > 0 } walk
            && walk.Squad.Any(walker => walker.Item is { } item && reading.Def(item).Does.OfType<Answers>().Any(answer => walk.Quest.Mods.Contains(answer.Mod))));
        to.Condition<FighterWentAlong>((reading, _, _) => reading.WalkNow() is { } walk && walk.Squad.Any(walker => reading.Unit(walker.Unit).Standing == Standing.Merc && reading.AttackOf(walker.Unit) is { IsImprovised: false }));
        to.Condition<WeakSpotWasHit>((_, _, cast) => cast.Told is FightEnded ended && ended.Record.Blows.SelectMany(StruckBy).Any(struck => struck.Match == Match.Weak));
        to.Condition<QuestAsksForSkill>((reading, _, _) => reading.Board().Any(quest => quest.Rooms.Any(room => room is CheckRoom)));
        // A fight at home was at no place of the map, whosever things lay about.
        to.Condition<QuestWasAt>((reading, asked, _) => reading.WalkNow()?.Quest is { Origin: not Origin.AtHome } quest && quest.Place == asked.Place);
        to.Condition<QuestWasAgainst>((reading, asked, _) => reading.WalkNow()?.Quest is { } quest && reading.EnemyOf(quest) == asked.Enemy);
        to.Condition<QuestWeatherWas>((reading, asked, _) => reading.WalkNow()?.Quest.Weather == asked.Weather);
        to.Condition<WasInSquad>((reading, asked, cast) => reading.WalkNow()?.Has(cast.Who(asked.Who)) == true);
        to.Condition<FellOnQuest>((reading, asked, cast) => reading.WalkNow()?.Fights.Any(fight => fight.Squad.Any(one => one.Unit == cast.Who(asked.Who) && one.Fell is not null)) == true);
    }

    private static Seq<Struck> StruckBy(Blow blow) => blow switch { Acted acted => acted.Struck, BombThrown bomb => bomb.Struck, _ => [] };
}
