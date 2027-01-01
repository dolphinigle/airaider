using Misfits.Core;

namespace Misfits.Fort;

/// <summary>What the fort is made of: its places, what stands there, its tiers and upgrades. Of people it knows only what they are to it: whom a room houses, whose skill a job asks for. It knows no weeks.</summary>
public sealed class FortModule : Module
{
    public override void Add(Registry to)
    {
        to.Language<Ability>();
        to.Says<Houses>();
        to.Content<BuildingKind>("fort/buildings");
        to.Content<UpgradeKind>("fort/upgrades");
        to.Content<Decoration>("fort/decorations");
        to.Numbers<FortNumbers>("fort/numbers");
        ContentRules.Add(to);
        to.Part(FortState.Beginning.Part);
        to.Part(FortState.Places.Table);
        to.Part(FortState.Buildings.Table);
        to.Part(FortState.Stairs.Table);
        to.Part(FortState.Upgrades.Table);
        to.Part(FortState.Won.Table);
        to.Part(FortState.Decorations.Table);
        to.Named<BuildingKind>("building", (reading, building) => reading.BuildingName(building));
        to.Whom<InBuilding>();
        to.Gives(Standings.Given);
        to.Condition<BuildingStands>(Standings.Holds);
        to.Condition<SomeStand>((reading, asked, _) => asked.Of.Count(kind => reading.Standing(kind) is not null) >= asked.AtLeast);
        to.Condition<RoomForWorkers>((reading, asked, _) => reading.Buildings().Any(building => reading.Def(building.Kind).Jobs.Any(job => job.IsWork && reading.Seats(building.Kind, job) >= asked.AtLeast)));
        to.Fact<PlaceOpened>();
        to.Fact<PlaceClosed>();
        to.Fact<BuildingBuilt>();
        to.Fact<RoomAdded>();
        to.Fact<RoomDemolished>();
        to.Fact<BuildingMoved>();
        to.Fact<TierRaised>();
        to.Fact<UpgradeBought>();
        to.Fact<ToggleSwitched>();
        to.Fact<ToggleUndone>();
        to.Fact<GoldLevelRaised>();
        to.Fact<TilesBought>();
        to.Fact<AutoBought>();
        to.Fact<DecorationWon>();
        to.Fact<DecorationPutUp>();
        Ground.Add(to);
        Constructing.Add(to);
        Upgrading.Add(to);
        Tiling.Add(to);
        Decorating.Add(to);
    }
}
