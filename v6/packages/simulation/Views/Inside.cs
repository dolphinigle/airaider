using Misfits.Captives;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Items;
using Misfits.Needs;
using Misfits.NewGame;
using Misfits.Quests;
using Misfits.Relics;
using Misfits.Trade;
using Misfits.Training;
using Misfits.Units;
using Misfits.Vacation;
using Misfits.Week;
using Misfits.Work;

namespace Misfits.Views;

/// <summary>A building from inside (point 2649): one frame for all, in which only the sheet differs.</summary>
/// <param name="About">What it is there for.</param>
/// <param name="Before">The building before it, as they work; before the first comes the last.</param>
/// <param name="Room">Its first room, with who is in it.</param>
/// <param name="ForSale">The next place at each of its jobs, as far as its tier has one.</param>
/// <param name="Sum">None: nothing comes of work here.</param>
/// <param name="Tiles">None: it makes no goods.</param>
/// <param name="Need">What it gives to people. None: nothing.</param>
/// <param name="Beds">Who lives here. None: nobody.</param>
/// <param name="Stores">Only of the Warehouse.</param>
/// <param name="Relics">Only of the Reliquary.</param>
/// <param name="Lessons">None: nobody learns here.</param>
/// <param name="Classroom">None: nobody is taught to obey here.</param>
public sealed record InsideView(Key<BuildingKind> Building, Line Name, Line About, int Tier, Key<BuildingKind> Before, Key<BuildingKind> Next, RoomView Room, Seq<SeatView> Seats, Seq<UpgradeView> ForSale, WorkSumView? Sum, UpgradesView Upgrades, TogglesOfView? Toggles, Seq<GoodView> ToggleGoods, TilesView? Tiles, NeedPageView? Need, BedsView? Beds, StoresView? Stores, ReliquaryView? Relics, LessonsView? Lessons, ClassroomView? Classroom)
{
    /// <summary>None: it does nothing to keep thralls in line.</summary>
    public ControlView? Control { get; init; }
    /// <summary>The captives held here. None: it has no pens.</summary>
    public CaptivesView? Pens { get; init; }
    /// <summary>None: nobody goes on vacation here.</summary>
    public HolidayView? Holiday { get; init; }
    /// <summary>None: no quests are planned here.</summary>
    public WarRoomView? WarRoom { get; init; }
    /// <summary>None: it opens no battle items.</summary>
    public ArsenalView? Arsenal { get; init; }
    /// <summary>None: nobody asks for anything here.</summary>
    public ContractsView? Contracts { get; init; }
    /// <summary>The menu that holds what this building is there for; its own sheet has only the upgrades then.</summary>
    public Goes? Leads { get; init; }
    /// <summary>None: no envoys come here.</summary>
    public EmbassyView? Embassy { get; init; }
    /// <summary>None: its work earns no Prestige.</summary>
    public FameView? Fame { get; init; }
    /// <summary>The Gate's tiers, the lowest first. None: it gives no Prestige by standing there.</summary>
    public Seq<GateTierView>? Gate { get; init; }
    /// <summary>Here the company takes another name or another flag.</summary>
    public bool ChangesNameAndFlag { get; init; }
    /// <summary>None: nobody looks for people here.</summary>
    public SearchView? Search { get; init; }
}

/// <param name="Without">Of those who should have one.</param>
public sealed record BedsView(Standing Whose, int Beds, Seq<LodgerView> Who, Seq<LodgerView> Without);

/// <summary>Somebody in their own room or cell.</summary>
/// <param name="Needs">The Morale or Terror at which they could work at one level more than they have.</param>
public sealed record LodgerView(PersonView Who, Amount Needs)
{
    public bool CouldRise => Who.Spirits >= Needs;
}

/// <param name="Faster">How much faster than in a bare building lessons go.</param>
public sealed record LessonsView(Seq<LessonView?> Places, Share Faster);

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
            toggles is null ? [] : page.Toggles.Goods.Where(good => toggles.Toggles.Any(toggle => toggle.Good.Key == good.Good)).ToSeq(), reading.TilesView(building, upgrades, coming),
            reading.NeedPage(building, upgrades), Beds(reading, building), Has<OpensInventory>() ? reading.StoresView() : null, Has<OpensRelics>() ? reading.ReliquaryView() : null,
            Has<Teaches>() ? new(reading.TeachingView().Schools.First(school => school.Building == building).Places, reading.EffectivenessOf(building).Total - Share.All) : null, Has<TrainsCaptives>() ? reading.ClassroomView() : null)
        {
            Control = Has<GivesControl>() ? reading.ControlView(building) : null,
            Pens = Has<HoldsCaptives>() ? reading.CaptivesView() : null,
            Holiday = Has<GivesVacation>() ? reading.HolidayView() : null,
            WarRoom = Has<OpensBoard>() ? reading.WarRoomView() : null,
            Arsenal = Has<OpensBattleItems>() ? reading.ArsenalView() : null,
            Contracts = Has<BringsSideQuests>() ? reading.ContractsView(building) : null,
            Embassy = Has<Factions.MeetsFactions>() ? reading.EmbassyView(building, coming) : null,
            Fame = reading.FameView(building),
            Gate = reading.GateView(building, upgrades),
            ChangesNameAndFlag = reading.Able<ChangesNameAndFlag>().Any(able => able.Building.Kind == building),
            Search = reading.SearchView(building),
            Leads = Has<SellsGoods>() ? Goes.Market : null,
        };

        bool Has<T>() where T : Ability => reading.Def(building).Can.OfType<T>().Any();
    }

    private static BedsView? Beds(Reading reading, Key<BuildingKind> building)
    {
        if (reading.Def(building).Can.OfType<Houses>().FirstOrDefault() is not { Whom: var whose }) return null;
        Seq<Id<Unit>> without = reading.WithoutBed(whose);
        return new(whose, reading.Beds(whose), (whose == Standing.Merc ? reading.Mercs() : reading.Thralls()).Where(unit => !without.Contains(unit)).Select(Lodger).ToSeq(), without.Select(Lodger).ToSeq());

        LodgerView Lodger(Id<Unit> unit) => new(reading.PersonView(unit), reading.NeededFor(whose, reading.LevelOf(unit) + 1));
    }
}
