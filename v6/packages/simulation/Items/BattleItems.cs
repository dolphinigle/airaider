using Misfits.Core;
using Misfits.Fort;
using Misfits.Stock;
using Misfits.Units;

namespace Misfits.Items;

/// <summary>What a squad can take along. Who takes what is part of the plan for the quest.</summary>
public static class BattleItems
{
    /// <summary>Those that can be taken now, the simplest first.</summary>
    public static Seq<BattleItem> OpenBattleItems(this Reading reading) => reading.Able<OpensBattleItems>().Count == 0 ? []
        : reading.Defs<BattleItem>().Where(item => item.UnlockedBy is not { } by || reading.HasUpgrade(by)).OrderBy(item => item.Tier).ToSeq();

    /// <summary>Whoever is no fighter takes only what is for everybody.</summary>
    public static bool MayCarry(this Reading reading, Id<Unit> unit, Key<BattleItem> item) => reading.Def(item).OnlyFor is not { } only
        || reading.AttackOf(unit) is { IsImprovised: false } attack && attack.Class == only;

    /// <summary>The goods it takes, each the same worth: so much of a person's share in the work of the quest.</summary>
    /// <param name="questWork">One person's part of it.</param>
    public static Seq<Price> UpkeepOf(this Reading reading, Key<BattleItem> item, Amount questWork)
    {
        BattleItem what = reading.Def(item);
        Amount gold = questWork * reading.The<StockNumbers>().GoldForWork.AsShare() * reading.The<ItemNumbers>().BattleItemWork[what.Tier - 1];
        Share lasts = reading.Raise(ItemsModule.BattleItemUpkeep, Share.All).Total;
        return what.Goods.Select(good => new Price(Holdings.Of(good), Rounding.UpToTenth(gold / (reading.WorthInGold(good) * what.Goods.Count) / lasts))).ToSeq();
    }
}
