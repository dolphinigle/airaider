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
        to.Numbers<FortNumbers>("fort/numbers");
        ContentRules.Add(to);
        to.Part(FortState.Places.Table);
        to.Part(FortState.Buildings.Table);
        to.Part(FortState.Stairs.Table);
        to.Named<BuildingKind>("building", (reading, building) => reading.BuildingName(building));
        to.Whom<InBuilding>();
        to.Gives(Standings.Given);
        to.Condition<BuildingStands>(Standings.Holds);
        to.Fact<PlaceOpened>();
        to.Fact<PlaceClosed>();
        to.Fact<BuildingBuilt>();
        to.Fact<RoomAdded>();
        to.Fact<RoomDemolished>();
        to.Fact<BuildingMoved>();
        to.Fact<TierRaised>();
        Ground.Add(to);
        Constructing.Add(to);
    }
}
