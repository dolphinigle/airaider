using System.Collections.Immutable;
using Misfits.Core;
using Misfits.Fight;
using Misfits.Finds;
using Misfits.Items;
using Misfits.Units;

namespace Misfits.Quests;

/// <summary>One of the squad, and what they take along.</summary>
public sealed record Goer(Id<Unit> Unit, Key<BattleItem>? Item = null);

/// <summary>A quest and who is chosen for it, front to back. Only a squad that was sent goes there.</summary>
public sealed record Plan(Id<Quest>? Quest, Seq<Goer> Squad)
{
    public static readonly Plan None = new(null, []);

    public bool Has(Id<Unit> unit) => Squad.Any(goer => goer.Unit == unit);
}

/// <summary>Who is chosen for a quest. It stays as the player left it until the week ends.</summary>
internal sealed record Chosen(Seq<Goer> Squad);

/// <param name="Open">The one whose squad is being chosen.</param>
/// <param name="Sent">The one whose squad leaves as the week ends. It could leave, and each of it has their duty.</param>
internal sealed record Picked(Id<Quest>? Open, Id<Quest>? Sent)
{
    public static readonly Picked None = new(null, null);
}

/// <summary>What the player wants of the next boards.</summary>
/// <param name="Mix">None: the hardest there is.</param>
/// <param name="Wanted">Comes more often.</param>
/// <param name="Unwanted">Comes less often.</param>
public sealed record Orders(Key<Mix>? Mix, Seq<Key<LootRow>> Wanted, Key<LootRow>? Unwanted)
{
    public static readonly Orders None = new(null, [], null);
}

/// <summary>Something that lies on the quests until a week is over. It has the land, the country or the enemy that its kind is about.</summary>
public sealed record LyingOn(Key<QuestCondition> What, int LastWeek)
{
    public Key<Land>? Land { get; init; }
    public Key<Country>? Country { get; init; }
    public Key<EnemyKind>? Enemy { get; init; }
    /// <summary>For each quest won in that country.</summary>
    public Amount Favour { get; init; }
}

/// <summary>By the number of the card on the next board, from 0.</summary>
internal sealed record Wishes(ImmutableSortedDictionary<int, QuestWish> ByCard)
{
    public static readonly Wishes None = new(ImmutableSortedDictionary<int, QuestWish>.Empty);
}

/// <param name="IsBig">Enough manpower was once at work. It stays so for good.</param>
internal sealed record Reach(bool IsBig);

internal static class QuestState
{
    public static readonly TablePen<Id<Quest>, Quest> Board = new("board", 1);
    public static readonly TablePen<Id<LyingOn>, LyingOn> Lying = new("lying-on-quests", 1);
    public static readonly Pen<Picked> Picked = new("quest-plan", 2, Quests.Picked.None);
    public static readonly TablePen<Id<Quest>, Chosen> Chosen = new("quest-squads", 1);
    public static readonly Pen<Orders> Orders = new("war-room", 1, Quests.Orders.None);
    public static readonly Pen<Wishes> Wishes = new("quest-wishes", 1, Quests.Wishes.None);
    public static readonly Pen<LastWalk> Walk = new("quest-walk", 1, new(null));
    public static readonly Pen<Talk> Talk = new("quest-talk", 1, Quests.Talk.None);
    public static readonly Pen<Reach> Reach = new("quest-reach", 1, new(IsBig: false));
}
