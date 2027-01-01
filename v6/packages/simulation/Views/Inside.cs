using Misfits.Core;
using Misfits.Fort;
using Misfits.Week;

namespace Misfits.Views;

/// <summary>A building from inside (point 2649): one frame for all, in which only the sheet differs.</summary>
/// <param name="About">What it is there for.</param>
/// <param name="Before">The building before it, as they work; before the first comes the last.</param>
/// <param name="Room">Its first room, with who is in it.</param>
/// <param name="ForSale">The next place at each of its jobs, as far as its tier has one.</param>
/// <param name="Sum">None: nothing comes of work here.</param>
/// <param name="Tiles">None: it makes no goods.</param>
public sealed record InsideView(Key<BuildingKind> Building, Line Name, Line About, int Tier, Key<BuildingKind> Before, Key<BuildingKind> Next, RoomView Room, Seq<SeatView> Seats, Seq<UpgradeView> ForSale, WorkSumView? Sum, UpgradesView Upgrades, TogglesOfView? Toggles, Seq<GoodView> ToggleGoods, TilesView? Tiles);

public static class InsideShown
{
    /// <param name="building">It has to stand.</param>
    public static InsideView InsideView(this Reading reading, Key<BuildingKind> building, FortPageView page, Forecast? coming)
    {
        Seq<Building> all = reading.Buildings();
        int at = all.Index().First(one => one.Item.Kind == building).Index;
        UpgradesView upgrades = reading.UpgradesView(building);
        TogglesOfView? toggles = page.Toggles.Buildings.FirstOrDefault(one => one.Building == building);
        return new(building, reading.BuildingName(building), reading.WordOf(building, "about"), all[at].Tier, all[(at + all.Count - 1) % all.Count].Kind, all[(at + 1) % all.Count].Kind, page.Fort.Rooms.First(room => room.Building == building),
            page.Jobs.FirstOrDefault(plate => plate.Building == building)?.Seats ?? [], upgrades.SeatsForSale(), reading.Def(building).Jobs.Any(job => job.IsWork) ? reading.WorkSum(building) : null, upgrades, toggles,
            toggles is null ? [] : page.Toggles.Goods.Where(good => toggles.Toggles.Any(toggle => toggle.Good.Key == good.Good)).ToSeq(), reading.TilesView(building, upgrades, coming));
    }
}
