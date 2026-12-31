using Misfits.Core;

namespace Misfits.Fort;

/// <summary>What the fort is made of: its places, what stands there, its tiers and upgrades. It knows no people and no weeks.</summary>
public sealed class FortModule : Module
{
    public override void Add(Registry to)
    {
        to.Language<Ability>();
        to.Says<Houses>();
        to.Content<BuildingKind>("fort/buildings");
        to.Content<UpgradeKind>("fort/upgrades");
        ContentRules.Add(to);
    }
}
