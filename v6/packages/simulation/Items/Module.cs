using Misfits.Core;

namespace Misfits.Items;

/// <summary>What can be used once on somebody, and what a squad takes along to a quest.</summary>
public sealed class ItemsModule : Module
{
    /// <summary>How long what battle items take lasts: the goods are divided by it.</summary>
    public static readonly Stat<TheGame, Share> BattleItemUpkeep = Stat.OfGame<Share>("BattleItemUpkeep");

    public override void Add(Registry to)
    {
        to.Says<OpensInventory>();
        to.Says<OpensBattleItems>();
        to.Language<Use>();
        to.Language<BattlePart>();
        to.Says<RaisesStar>();
        to.Says<GivesXp>();
        to.Says<TeachesSkill>();
        to.Says<MakesForget>();
        to.Says<TradesAttributes>();
        to.Says<HealsWound>();
        to.Says<DealsAttack>();
        to.Language<UseTarget>();
        to.Says<AtUnit>();
        to.Content<Rarity>("items/rarities");
        to.Content<ItemKind>("items/items");
        to.Content<BattleItem>("items/battle-items");
        to.Numbers<ItemNumbers>("items/numbers");
        ContentRules.Add(to);
        to.Part(ItemState.Piles.Table);
        to.Part(ItemState.Counts.Part);
        to.Stat(BattleItemUpkeep);
        to.Effect<GiveItem>((change, give, _, _) => change.GiveItem(new(give.Item, give.Star, give.Skill)));
        to.Fact<ItemGained>();
        to.Fact<ItemUsed>();
        to.Fact<ItemSold>();
        Inventory.Add(to);
        Drawing.Add(to);
    }
}
