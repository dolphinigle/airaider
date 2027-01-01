using Misfits.Calendar;
using Misfits.Core;
using Misfits.Fight;
using Misfits.Finds;
using Misfits.Fort;

namespace Misfits.Quests;

public sealed record OpensBoard : Ability;

/// <summary>Quests of this difficulty can come. The easiest always can.</summary>
public sealed record OffersQuests(Key<Difficulty> Difficulty) : Ability;

/// <summary>Kinds of reward the player wants come this many times as often.</summary>
public sealed record AimsReward(int Times) : Ability;

/// <summary>Whether the kind of reward the player doesn't want comes is only so likely.</summary>
public sealed record ShunsReward(Share Times) : Ability;

/// <summary>What the player can tell about the next boards.</summary>
public static class WarRoom
{
    /// <summary>Without it nobody is sent on a quest, though the cards are dealt.</summary>
    public static bool HasBoard(this Reading reading) => reading.Able<OpensBoard>().Count > 0;

    public static Orders OrdersNow(this Reading reading) => reading.Of(QuestState.Orders.Part);

    public static bool IsOffered(this Reading reading, Key<Difficulty> difficulty) =>
        reading.Def(difficulty).Order == reading.Defs<Difficulty>().Min(one => one.Order) || reading.Able<OffersQuests>().Any(able => able.Ability.Difficulty == difficulty);

    /// <summary>What the next board is dealt by: what the player chose, or the hardest that is open.</summary>
    public static Mix MixNow(this Reading reading) => reading.OrdersNow().Mix is { } chosen && reading.Def(chosen) is var mix && reading.IsOffered(mix.OpenedBy) ? mix
        : reading.Defs<Mix>().Where(one => reading.IsOffered(one.OpenedBy)).MaxBy(one => one.Order)!;

    /// <summary>How hard the cards of the next board will be, by their numbers. The one that stands for weeks is there when none is left.</summary>
    public static Seq<Key<Difficulty>> CardsToDeal(this Reading reading)
    {
        Mix mix = reading.MixNow();
        bool needsStanding = mix.HasStanding && !reading.Board().Any(quest => quest.Difficulty == mix.OpenedBy && quest.Origin == Origin.Ordinary && quest.LastWeek >= reading.Week());
        return [.. reading.CardsOf(mix), .. needsStanding ? new[] { mix.OpenedBy } : []];
    }

    /// <summary>The cards of a board by this mix, without the one that stands for weeks: what it doesn't name is easy.</summary>
    public static Seq<Key<Difficulty>> CardsOf(this Reading reading, Mix mix)
    {
        Key<Difficulty> easiest = reading.Defs<Difficulty>().MinBy(one => one.Order)!.Key;
        int all = (int)(reading.Raise(QuestsModule.BoardCards, reading.The<QuestNumbers>().Cards).Total.Hundredths / Amount.Of(1).Hundredths);
        return [.. Enumerable.Repeat(easiest, Math.Max(1, all - mix.Cards.Count)), .. mix.Cards];
    }

    /// <summary>What is wanted and unwanted, of what the War Room can do now.</summary>
    internal static PullOrder ByOrders(this Reading reading, PullOrder pull)
    {
        Orders orders = reading.OrdersNow();
        if (reading.Able<AimsReward>() is { Count: > 0 } aims) pull = pull with { Wanted = orders.Wanted, WantedTimes = aims.Max(able => able.Ability.Times) };
        if (reading.Able<ShunsReward>() is [var shuns, ..] && orders.Unwanted is { } unwanted) pull = pull with { Unwanted = [unwanted], UnwantedTimes = shuns.Ability.Times };
        return pull;
    }

    internal static void Add(Registry to)
    {
        to.Command<SetMix>((reading, set) => reading.IsOffered(reading.Def(set.Mix).OpenedBy) ? null : Refusal.Because("quests/mix-not-open"), (change, set) => Set(change, orders => orders with { Mix = set.Mix }));
        to.Command<LookFor>(
            (reading, look) => !reading.The<QuestNumbers>().CanBeWanted.Contains(look.Kind) ? Refusal.Because("quests/cant-look-for-that") : reading.Able<AimsReward>().Count == 0 ? Refusal.Because("quests/cant-look-yet") : null,
            (change, look) => Set(change, orders => orders with
            {
                Wanted = orders.Wanted.Where(kind => kind != look.Kind).Concat(look.IsWanted ? [look.Kind] : []).Order().ToSeq(),
                Unwanted = look.IsWanted && orders.Unwanted == look.Kind ? null : orders.Unwanted,
            }));
        to.Command<DoNotLookFor>(
            (reading, not) => not.Kind is { } kind && !reading.The<QuestNumbers>().CanBeWanted.Contains(kind) ? Refusal.Because("quests/cant-look-for-that") : reading.Able<ShunsReward>().Count == 0 ? Refusal.Because("quests/cant-shun-yet") : null,
            (change, not) => Set(change, orders => orders with { Unwanted = not.Kind, Wanted = orders.Wanted.Where(kind => kind != not.Kind).ToSeq() }));
    }

    private static void Set(Change change, Func<Orders, Orders> otherwise) => change.Set(QuestState.Orders, otherwise(change.Now.OrdersNow()));
}
