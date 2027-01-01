using Misfits.Core;
using Misfits.Fight;
using Misfits.Finds;
using Misfits.Fort;
using Misfits.Units;

namespace Misfits.Quests;

public enum Origin
{
    /// <summary>Of the week's board.</summary>
    Ordinary,
    /// <summary>It came besides. There is one try.</summary>
    Outside,
    /// <summary>The same, and it is fought in the fort.</summary>
    AtHome,
}

/// <summary>A card of the board, with all that waits there.</summary>
/// <param name="Hour">Of the day, 0 to 23, when the squad arrives. It is only seen.</param>
/// <param name="Work">What one of the squad gets done in such a week. Battle items cost by it.</param>
/// <param name="Budget">In gold, what there is to win. Everything else is a share of it.</param>
/// <param name="Rooms">In the order in which the squad walks them.</param>
/// <param name="LastWeek">In which it still stands.</param>
public sealed record Quest(Id<Quest> Id, Origin Origin, Key<Difficulty> Difficulty, int Level, int Size, Key<Place> Place, Key<Weather> Weather, int Hour, Amount Work, Amount Budget, Seq<QuestRoom> Rooms, int LastWeek)
{
    /// <summary>All its foes have them.</summary>
    public Seq<Key<FoeMod>> Mods { get; init; } = [];
    /// <summary>What lay on it when it was dealt. It stays until the card goes.</summary>
    public Seq<OnCard> Conditions { get; init; } = [];
    public Client? Client { get; init; }
    public Odd? Odd { get; init; }
    /// <summary>What it is called, where it isn't its place.</summary>
    public Line? Says { get; init; }
    /// <summary>Thrown with it: which of all the notices written for it is hers.</summary>
    public int Telling { get; init; }
}

/// <param name="Favour">What the faction of that country gives for it when it is won.</param>
public sealed record OnCard(Key<QuestCondition> What, Amount Favour);

/// <summary>The faction that asks, by its country, and who speaks for it.</summary>
public sealed record Client(Key<Country> Country, Gender Envoy);

/// <summary>A quest on which nobody is of much use but those who have the answer.</summary>
/// <param name="Damage">What everybody does of theirs.</param>
/// <param name="Answered">And whoever has the skill or is of the people, so many times that.</param>
public sealed record Odd(Share Damage, Share Answered)
{
    public Key<Skill>? Skill { get; init; }
    public Key<People>? People { get; init; }
}

/// <summary>Where it happens: in a room of the place, or in a building of ours.</summary>
public sealed record RoomAt(string? OfPlace, Key<BuildingKind>? OfFort);

/// <summary>One stop on the way.</summary>
public abstract record QuestRoom(RoomAt Where);

/// <param name="Gold">Theirs once it is won. The last fight's lies with the treasure.</param>
public sealed record FightRoom(RoomAt Where, Seq<Foe> Foes, Amount Gold) : QuestRoom(Where)
{
    public bool IsLast { get; init; }
    /// <summary>So much HP the foes have for what a check can do to this fight.</summary>
    public Share FoeHp { get; init; } = Share.All;
}

/// <summary>One of the squad tries their skill at something.</summary>
/// <param name="Curio">The key of the curio, or of the other one who stands there.</param>
public abstract record CheckRoom(RoomAt Where, string Curio, Key<Skill> Skill) : QuestRoom(Where);

/// <summary>Whoever passes brings it home. Whoever fails loses it, and nothing else.</summary>
public sealed record PrizeRoom(RoomAt Where, string Curio, Key<Skill> Skill, Loot Prize) : CheckRoom(Where, Curio, Skill);

/// <param name="Hazard">Healing, Strength, Hurt, Weakness, Wound or Gate.</param>
/// <param name="Size">Of all it can do. A wound and a gate have none.</param>
public sealed record HazardRoom(RoomAt Where, string Curio, Key<Skill> Skill, Holds Hazard, Share Size) : CheckRoom(Where, Curio, Skill);

/// <summary>Behind the last fight, in the same room.</summary>
public sealed record TreasureRoom(RoomAt Where, Amount Gold, Seq<Loot> Loot) : QuestRoom(Where);

/// <summary>What somebody wants of a quest that isn't dealt yet. Quests doesn't know who.</summary>
public sealed record QuestWish
{
    public static readonly QuestWish None = new();

    public Key<EnemyKind>? Against { get; init; }
    public Key<EnemyKind>? NeverAgainst { get; init; }
    /// <summary>Its checks lean to these.</summary>
    public Seq<Key<Skill>> Skills { get; init; } = [];
    /// <summary>The loot is of their own. None: of the game's.</summary>
    public OwnLoot? Loot { get; init; }
    /// <summary>Promised about whoever is found.</summary>
    public Seq<Lean> Leans { get; init; } = [];
    /// <summary>What they are likelier to have been or to be like.</summary>
    public Taste Taste { get; init; } = Taste.None;
    public Share Pays { get; init; } = Share.All;
    public Client? Client { get; init; }
    public Odd? Odd { get; init; }
}

/// <summary>A card from outside.</summary>
/// <param name="Weeks">So long it stands, with this one.</param>
public sealed record CardOrder(Origin Origin, int Weeks)
{
    /// <summary>None: the hardest that is offered and no nightmare.</summary>
    public Key<Difficulty>? Difficulty { get; init; }
    /// <summary>But not harder.</summary>
    public Key<Difficulty>? AtMost { get; init; }
    /// <summary>In place of thrown loot.</summary>
    public Seq<Loot>? Loot { get; init; }
    /// <summary>Surely, on top of whatever else there is to win.</summary>
    public Seq<Loot> Besides { get; init; } = [];
    public QuestWish Wish { get; init; } = QuestWish.None;
    public Line? Says { get; init; }
}
