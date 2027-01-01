using Misfits.Core;
using Misfits.Fight;
using Misfits.Items;
using Misfits.Quests;
using Misfits.Units;

namespace Misfits.Epithets;

/// <summary>The last blow on the boss of this week's quest was theirs.</summary>
public sealed record StruckDownBoss(Role<Id<Unit>> Who) : Condition
{
    /// <summary>It had more than this of its HP left.</summary>
    public Share? HadMoreThan { get; init; }
    public KilledBy? By { get; init; }
    /// <summary>They were down themselves.</summary>
    public bool WhileDown { get; init; }
    public Key<Skill>? FightingWith { get; init; }
}

/// <summary>Nobody else of the squad struck down any foe: in the boss's fight, or in all there were.</summary>
public sealed record StruckDownAll(Role<Id<Unit>> Who, bool InAllFights) : Condition;

/// <summary>They still stood when a fight was won.</summary>
public sealed record StoodAtTheEnd(Role<Id<Unit>> Who) : Condition
{
    /// <summary>Of the boss, and of no other fight.</summary>
    public bool OfBoss { get; init; }
    public Amount? HpAtMost { get; init; }
    /// <summary>All others were down.</summary>
    public bool Alone { get; init; }
    /// <summary>And they had gone down before any foe had.</summary>
    public bool BeforeAnyFoeFell { get; init; }
}

/// <summary>With wounds like this they left for this week's quest.</summary>
public sealed record LeftHurt(Role<Id<Unit>> Who, Star Star) : Condition
{
    /// <summary>None: anywhere.</summary>
    public Key<InjuryKind>? Kind { get; init; }
    public int AtLeast { get; init; } = 1;
}

/// <summary>On this week's quest they were hurt where a wound of theirs was healed since the quest before.</summary>
public sealed record HurtThereAgain(Role<Id<Unit>> Who, Star Star) : Condition;

/// <summary>So many checks of this week's quest they passed, or failed.</summary>
public sealed record TriedChecks(Role<Id<Unit>> Who, bool Passed) : Condition
{
    public Key<Skill>? Skill { get; init; }
    public Share? ChanceAtMost { get; init; }
    /// <summary>It had a prize at least as rare.</summary>
    public Key<Rarity>? Prize { get; init; }
    public int AtLeast { get; init; } = 1;
}

/// <summary>Nobody of the squad had taken a battle item along.</summary>
public sealed record NoBattleItem : Condition
{
    /// <summary>Only one made against what makes this boss hard is missed.</summary>
    public bool AgainstTheBoss { get; init; }
}

/// <summary>So is everybody else of the squad, said of B.</summary>
public sealed record AllBeside(Role<Id<Unit>> Who, Seq<Condition> Are) : Condition;

/// <summary>What can be asked about this week's quest, from its end until the next board is dealt.</summary>
internal static class AboutQuests
{
    public static void Add(Registry to)
    {
        to.Condition<StruckDownBoss>((reading, asked, cast) => cast.Who(asked.Who) is var who && reading.BossFight() is { OnBoss: { } blow } fight && blow.Unit == who
            && (asked.HadMoreThan is not { } share || blow.Hp > blow.MaxHp * share) && (asked.By ?? blow.How) == blow.How
            && fight.Squad.Single(one => one.Unit == who) is var did && (!asked.WhileDown || did.Fell is not null) && (asked.FightingWith ?? did.Class) == did.Class);
        to.Condition<StruckDownAll>((reading, asked, cast) => cast.Who(asked.Who) is var who && reading.WalkNow() is { IsWon: true } walk
            && walk.Fights.Where(fight => asked.InAllFights || fight.OnBoss is not null).ToArray() is { Length: > 0 } fights
            && fights.All(fight => fight.Squad.All(one => one.Unit == who == one.Struck.Count > 0) && (fight.OnBoss is null || fight.OnBoss.Unit == who)));
        to.Condition<StoodAtTheEnd>((reading, asked, cast) => cast.Who(asked.Who) is var who && reading.WalkNow() is { } walk && walk.Fights.Any(fight => Stood(asked, who, fight)));
        to.Condition<LeftHurt>((reading, asked, cast) => reading.WalkerNow(cast.Who(asked.Who)) is { } walker && walker.Wounds.Count(wound => wound.Star >= asked.Star && wound.Kind == (asked.Kind ?? wound.Kind)) >= asked.AtLeast);
        to.Condition<HurtThereAgain>((reading, asked, cast) => cast.Who(asked.Who) is var who && reading.WalkerNow(who) is { } walker && reading.DeedsOf(who) is { } deeds
            && reading.WoundsOf(who).Any(wound => wound.Star >= asked.Star && !walker.Wounds.Any(one => one.Id == wound.Id) && deeds.Healed.Any(healed => healed.Kind == wound.Kind && healed.Star >= asked.Star)));
        to.Condition<TriedChecks>((reading, asked, cast) => cast.Who(asked.Who) is var who && reading.WalkNow() is { } walk && walk.Checks.Count(tried => tried.By == who && tried.IsPassed == asked.Passed
            && tried.Skill == (asked.Skill ?? tried.Skill) && tried.Chance <= (asked.ChanceAtMost ?? tried.Chance) && (asked.Prize is not { } prize || IsAsRare(reading, walk.Quest.Rooms[tried.Room], prize))) >= asked.AtLeast);
        to.Condition<NoBattleItem>((reading, asked, _) => reading.WalkNow() is { } walk && !walk.Squad.Any(walker => walker.Item is { } item && (!asked.AgainstTheBoss || IsAgainstBoss(reading, item, walk.Quest))));
        to.Condition<AllBeside>((reading, asked, cast) => cast.Who(asked.Who) is var who && reading.WalkNow() is { Squad.Count: > 1 } walk
            && walk.Squad.All(other => other.Unit == who || reading.Holds(asked.Are, Cast.Nobody.With(UnitsModule.B, other.Unit))));
    }

    private static FightSummary? BossFight(this Reading reading) => reading.WalkNow()?.Fights.FirstOrDefault(fight => fight.OnBoss is not null);

    private static Walker? WalkerNow(this Reading reading, Id<Unit> unit) => reading.WalkNow()?.Squad.FirstOrDefault(walker => walker.Unit == unit);

    private static bool Stood(StoodAtTheEnd asked, Id<Unit> who, FightSummary fight)
    {
        if (fight.Outcome != Outcome.Won || asked.OfBoss && fight.OnBoss is null) return false;
        InFight[] others = [.. fight.Squad.Where(one => one.Unit != who)];
        return fight.Squad.FirstOrDefault(one => one.Unit == who) is { Fell: null } did && did.Hp <= (asked.HpAtMost ?? did.Hp)
            && (!asked.Alone || others.Length > 0 && others.All(one => one.Fell is not null)) && (!asked.BeforeAnyFoeFell || others.All(one => one.FoesDownThen == 0));
    }

    private static bool IsAsRare(Reading reading, QuestRoom room, Key<Rarity> than) => room is PrizeRoom { Prize.Rarity: { } rarity } && reading.Def(rarity).Order >= reading.Def(than).Order;

    private static bool IsAgainstBoss(Reading reading, Key<BattleItem> item, Quest quest) =>
        reading.Def(item).Does.OfType<Answers>().Any(answers => quest.Mods.Contains(answers.Mod) && reading.Def(answers.Mod).Group == FoeModGroup.Elite);
}
