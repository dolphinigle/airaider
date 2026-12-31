using Misfits.Core;

namespace Misfits.Items;

/// <summary>What can be used once on somebody, and what a squad takes along to a quest.</summary>
public sealed class ItemsModule : Module
{
    public override void Add(Registry to)
    {
        to.Says<OpensInventory>();
        to.Says<OpensBattleItems>();
        to.Content<ItemKind>("items/items");
        to.Content<BattleItem>("items/battle-items");
        ContentRules.Add(to);
    }
}
