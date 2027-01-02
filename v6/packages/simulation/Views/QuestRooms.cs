using Misfits.Core;
using Misfits.Fight;
using Misfits.Finds;
using Misfits.Fort;
using Misfits.Items;
using Misfits.Quests;
using Misfits.Stock;
using Misfits.Units;
using Misfits.Work;

namespace Misfits.Views;

/// <summary>What the player can tell about the next boards.</summary>
/// <param name="Mixes">Only what can be chosen; nothing as long as there is no choice: what an upgrade opens is not there before it is bought (D-1103 point 4577).</param>
/// <param name="Wanted">How many times as often a kind of reward comes that is wanted. None: nothing can be wanted yet.</param>
/// <param name="Unwanted">How much less often the one comes that is not. None: nothing can be avoided yet.</param>
public sealed record WarRoomView(Seq<MixView> Mixes, Seq<WishView> Wishes, int? Wanted, Share? Unwanted)
{
    /// <summary>Who waits here until the week ends.</summary>
    public Seq<PersonView> Squad { get; init; } = [];
    /// <summary>So much more every quest is worth, gold and loot together (balance.md R53).</summary>
    public Share Effectiveness { get; init; }
}

/// <summary>How hard the quests of a board are.</summary>
/// <param name="Skulls">A card each, the easiest first.</param>
/// <param name="StaysFrom">From this card on they stay for weeks.</param>
public sealed record MixView(Key<Mix> Mix, Seq<int> Skulls, int? StaysFrom, bool IsChosen);

/// <summary>A kind of reward.</summary>
public sealed record WishView(Key<LootRow> Kind, bool IsWanted, bool IsUnwanted);

/// <summary>Every battle item there is.</summary>
/// <param name="Fewer">So many fewer goods each of them takes.</param>
public sealed record ArsenalView(Seq<ArsenalItem> Items, Share Fewer);

/// <param name="OnlyFor">None: everybody can take it.</param>
public sealed record ArsenalItem(Key<BattleItem> Item, Line Name, int Tier, Key<Skill>? OnlyFor, Seq<Line> About, Seq<Named<Good>> Goods, Named<FoeMod>? Beats, bool IsOpen);

public static class QuestRooms
{
    public static WarRoomView WarRoomView(this Reading reading)
    {
        Key<Mix> now = reading.MixNow().Key;
        Orders orders = reading.OrdersNow();
        Mix[] open = [.. reading.Defs<Mix>().OrderBy(mix => mix.Order).Where(mix => mix.Key == now || reading.Refuse(new SetMix(mix.Key)) is null)];
        return new(open.Length < 2 ? [] : open.Select(mix => MixOf(reading, mix, mix.Key == now)).ToSeq(),
            reading.The<QuestNumbers>().CanBeWanted.Select(kind => new WishView(kind, orders.Wanted.Contains(kind), orders.Unwanted == kind)).ToSeq(),
            reading.Able<AimsReward>() is { Count: > 0 } aims ? aims.Max(able => able.Ability.Times) : null,
            reading.Able<ShunsReward>() is [var shuns, ..] ? Share.All - shuns.Ability.Times : null)
        {
            Effectiveness = reading.Able<OpensBoard>() is [var room, ..] ? reading.EffectivenessOf(room.Building.Kind).Total - Share.All : Share.None,
            Squad = reading.PlannedQuest() is null ? [] : reading.PlanNow().Squad.Select(goer => reading.PersonView(goer.Unit)).ToSeq(),
        };
    }

    public static ArsenalView ArsenalView(this Reading reading)
    {
        Seq<BattleItem> open = reading.OpenBattleItems();
        Share lasts = reading.Raise(ItemsModule.BattleItemUpkeep, Share.All).Total;
        return new(reading.Defs<BattleItem>().OrderBy(item => item.Tier).ThenBy(item => item.Key).Select(item => new ArsenalItem(item.Key, reading.NameOf(item.Key), item.Tier, item.OnlyFor, reading.AboutItem(item),
            item.Goods.Select(good => new Named<Good>(good, reading.NameOf(good))).ToSeq(), item.Does.OfType<Answers>().FirstOrDefault() is { Mod: var mod } ? new(mod, reading.NameOf(mod)) : null, open.Contains(item))).ToSeq(),
            BattleItemWords.InWhole(Share.All - (Unrounded.Of(Share.All) / lasts).ToShare()));
    }

    private static MixView MixOf(Reading reading, Mix mix, bool isChosen)
    {
        Seq<Key<Difficulty>> cards = reading.CardsOf(mix);
        return new(mix.Key, [.. cards.Concat(mix.HasStanding ? [mix.OpenedBy] : []).Select(card => reading.Def(card).Order)], mix.HasStanding ? cards.Count : null, isChosen);
    }
}
