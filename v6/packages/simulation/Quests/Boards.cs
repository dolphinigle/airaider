using Misfits.Calendar;
using Misfits.Core;
using Misfits.Fight;
using Misfits.Finds;
using Misfits.Work;

namespace Misfits.Quests;

/// <summary>An event brings a quest besides those of the week.</summary>
/// <param name="Weeks">So long it stands, with this one.</param>
public sealed record AddCard(int Weeks) : Effect
{
    /// <summary>A raid: they come to us.</summary>
    public bool IsAtHome { get; init; }
    public Key<EnemyKind>? Against { get; init; }
    public Key<Difficulty>? AtMost { get; init; }
    /// <summary>In place of thrown loot.</summary>
    public Seq<Loot>? Loot { get; init; }
}

/// <summary>The quests that can be taken this week.</summary>
public static class Boards
{
    private static readonly Derived<TheGame, Seq<Quest>> Shown = new("the board", (reading, _) =>
        reading.Of(QuestState.Board.Table).Values.OrderBy(quest => quest.Origin).ThenBy(quest => reading.Def(quest.Difficulty).Order).ThenBy(quest => quest.Id).ToSeq());

    /// <summary>The easiest first, and those from outside last.</summary>
    public static Seq<Quest> Board(this Reading reading) => reading.Get(Shown);

    public static Quest? Quest(this Reading reading, Id<Quest> quest) => reading.Row(QuestState.Board.Table, quest);

    public static Key<EnemyKind> EnemyOf(this Reading reading, Quest quest) => reading.Def(quest.Place).Enemy;

    /// <summary>What they try their skill at there. In the fort stands nothing of the place the enemy came from.</summary>
    public static Curio? CurioAt(this Reading reading, Quest quest, CheckRoom room) => quest.Origin == Origin.AtHome ? null : reading.Def(quest.Place).CurioCalled(room.Curio);

    /// <summary>Somebody wants something of a card of the next board.</summary>
    /// <param name="card">Its number among those that will be dealt.</param>
    public static void Wish(this Change change, int card, QuestWish wish) => change.Set(QuestState.Wishes, new(change.Now.Of(QuestState.Wishes.Part).ByCard.SetItem(card, wish)));

    /// <summary>A card from outside, on this week's board.</summary>
    public static Id<Quest> AddCard(this Change change, CardOrder order)
    {
        Reading now = change.Now;
        int most = order.AtMost is { } limit ? now.Def(limit).Order : int.MaxValue;
        // What stands for weeks doesn't come so.
        Key<Difficulty> difficulty = order.Difficulty ?? now.Defs<Difficulty>().Where(one => now.IsOffered(one.Key) && one.Order <= most && ShapeOf(now, one.Key).Weeks == 1).MaxBy(one => one.Order)!.Key;
        Dice dice = change.Dice("card", now.Week(), now.Of(QuestState.Board.Table).Count);
        Draft card = Lay(now, dice, order.Origin, difficulty, order.Wish, now.Week() + order.Weeks - 1);
        (card.Says, card.Loot, card.Besides) = (order.Says, order.Loot, order.Besides);
        PlacingOn(now).Place(card);
        Id<Quest> id = Put(change, card);
        change.Tell(new BoardDealt([new(id, change.Now.Quest(id)!.Budget, null)]));
        return id;
    }

    public static void RemoveCard(this Change change, Id<Quest> quest) => change.TakeOff(quest, Ending.TakenAway);

    /// <summary>It goes, and with it the plan to go there.</summary>
    internal static void TakeOff(this Change change, Id<Quest> id, Ending how)
    {
        if (change.Now.Quest(id) is not { } quest) return;
        change.Drop(QuestState.Board, id);
        if (change.Now.PlanNow().Quest == id) change.SetPlan(Plan.None);
        change.Tell(new QuestGone(quest, how));
    }

    internal static void Add(Registry to)
    {
        to.Called<Quest>(reading => reading.Board().Select(quest => quest.Id), (reading, id) => reading.Quest(id) is { } quest ? reading.CalledOf(quest) : Line.Of("quests/gone"));
        to.Effect<AddCard>((change, add, _, why) => change.AddCard(new(add.IsAtHome ? Origin.AtHome : Origin.Outside, add.Weeks) { AtMost = add.AtMost, Loot = add.Loot, Says = why, Wish = QuestWish.None with { Against = add.Against } }));
        to.Check<AddCard>((_, add) => add.Weeks < 1 ? ["it stands at least a week."] : []);
    }

    /// <summary>The week is over, and nobody went there.</summary>
    internal static void TakeOffTheOld(Change change)
    {
        foreach (Quest old in change.Now.Board())
            if (old.LastWeek <= change.Now.Week()) change.TakeOff(old.Id, Ending.LeftUndone);
    }

    internal static void Deal(Change change) => Deal(change, []);

    /// <summary>That of a new company, which is a single person: every foe on it is easier.</summary>
    internal static void DealTheFirst(Change change) => Deal(change, [.. change.Now.Defs<FoeMod>().Where(mod => mod.Group == FoeModGroup.Easier).Select(mod => mod.Key)]);

    private static void Deal(Change change, Seq<Key<FoeMod>> mods)
    {
        int week = change.Now.Week();
        Lying.EndThoseOver(change);
        change.NoteReach();

        Reading now = change.Now;
        Placing placing = PlacingOn(now);
        List<Draft> cards = [];
        foreach ((int number, Key<Difficulty> difficulty) in now.CardsToDeal().Index())
        {
            QuestWish? wish = now.Of(QuestState.Wishes.Part).ByCard.GetValueOrDefault(number);
            Draft card = Lay(now, change.Dice("board", week, number), Origin.Ordinary, difficulty, wish ?? QuestWish.None, week + ShapeOf(now, difficulty).Weeks - 1, number: wish is null ? null : number, mods);
            placing.Place(card);
            cards.Add(card);
        }
        placing.MakeSure(cards.ToSeq());
        Seq<CardDealt> dealt = cards.Select(card => Put(change, card) is var id ? new CardDealt(id, change.Now.Quest(id)!.Budget, card.Number) : null!).ToSeq();
        change.Set(QuestState.Wishes, Wishes.None);
        change.Set(QuestState.Walk, new(null));
        change.Tell(new BoardDealt(dealt));
    }

    /// <summary>From the day on which enough people were at work, easy quests are for more of them.</summary>
    internal static void NoteReach(this Change change)
    {
        if (!change.Now.Of(QuestState.Reach.Part).IsBig && change.Now.ManpowerAtWork() >= change.Now.The<QuestNumbers>().BigFrom) change.Set(QuestState.Reach, new(IsBig: true));
    }

    internal static QuestShape ShapeOf(Reading reading, Key<Difficulty> difficulty) => reading.Def(new Key<QuestShape>(difficulty.Name));

    private static Placing PlacingOn(Reading reading) => new(reading, reading.Board().Where(quest => quest.Origin != Origin.AtHome).Select(quest => quest.Place));

    private static Draft Lay(Reading reading, Dice dice, Origin origin, Key<Difficulty> difficulty, QuestWish wish, int lastWeek, int? number = null, Seq<Key<FoeMod>>? mods = null)
    {
        QuestShape shape = ShapeOf(reading, difficulty);
        int size = shape.SizeAtFirst is { } atFirst && !reading.Of(QuestState.Reach.Part).IsBig ? atFirst : shape.Size;
        return new(dice, origin, difficulty, shape, wish, size, Math.Max(shape.LeastLevel, reading.WorldLevel()), lastWeek) { Number = number, Mods = mods ?? [] };
    }

    private static Id<Quest> Put(Change change, Draft card)
    {
        Id<Quest> id = change.NewId<Quest>();
        change.Put(QuestState.Board, id, new Filling(change.Now, card).Fill(id));
        return id;
    }
}
