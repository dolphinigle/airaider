using Misfits.Calendar;
using Misfits.Captives;
using Misfits.Core;
using Misfits.Events;
using Misfits.Finds;
using Misfits.Fort;
using Misfits.Needs;
using Misfits.Prestige;
using Misfits.Records;
using Misfits.Retirement;
using Misfits.Stock;
using Misfits.Training;
using Misfits.Units;
using Misfits.Week;
using Misfits.Work;

namespace Misfits.Views;

/// <summary>Everything the fort's page shows (Views.md, "The fort"). Whoever is on its cards is the Roster.</summary>
public sealed record FortPageView(FortView Fort, TopBarView Bar, Seq<MenuView> Menus, GoodsBarView Goods, Seq<PersonView> People, Seq<BuildingPlateView> Jobs, BuildView Build, TogglesView Toggles, Seq<RoomDataView> Data)
{
    /// <summary>The goals the player follows.</summary>
    public Seq<GoalView> Goals { get; init; } = [];
}

/// <summary>It has only what the company has: what is null isn't on the bar.</summary>
/// <param name="Next">What comes next: raiders or collectors before all else, otherwise the nearest, and that is at least a season (D-1103 point 4783).</param>
/// <param name="Tier">How well known the company is, from 1.</param>
/// <param name="People">The manpower of the whole company, idle people too.</param>
/// <param name="Leaving">How many go this week, or say that they will soon.</param>
public sealed record TopBarView(int Week, Key<Season> Season, ComingView Next, int Tier, Amount Gold, PrestigeView Prestige, SpiritsView? Morale, Amount People, Amount Manpower, SpiritsView? Terror, PensView? Pens, HoldView? Hold, int Injured, int Leaving);

/// <param name="Free">What isn't used by a building.</param>
/// <param name="Grace">Weeks that are left before too little of it hurts.</param>
/// <param name="Next">None: every reward was reached once.</param>
public sealed record PrestigeView(Amount Free, Amount Change, int Grace, RewardView? Next);

/// <param name="ToNext">How far the way to the next reward is gone, and how far it will be after this week.</param>
public sealed record RewardView(Share ToNext, Share AfterWeek);

/// <summary>The Morale of all mercs or the Terror of all thralls, in the middle.</summary>
public sealed record SpiritsView(Amount Now, Amount Change);

public sealed record PensView(int Captives, int Places);

/// <summary>The keepers' Control against the thralls' Defiance.</summary>
public sealed record HoldView(Amount Control, Amount Defiance)
{
    public bool Holds => Control >= Defiance;
}

/// <summary>A place the player can go to from the fort.</summary>
public enum Goes
{
    Build, Goods, Quests, People, Goals, Newspaper, Captives, MailRoom, Teaching, Fortune, Market, Inventory, Relics, Embassy, WarRoom, Journal,
    Calendar, Raid, Prestige, WeekReport, Jobs, Morale, Terror, Injured, Leaving, Menu, EndWeek,
    Rooms, DataView, JobsLayer, Toggles, Decorate, BuildingTree, NameAndFlag, AboutManpower,
}

/// <param name="Waiting">How many wait there. 0: no number.</param>
/// <param name="Opens">What opens it, as long as it is locked.</param>
public sealed record MenuView(Goes To, int Waiting = 0, Line? Opens = null)
{
    /// <summary>What the player may have forgotten there this week, and why it is so.</summary>
    public (Line What, Line Why)? Warns { get; init; }
    /// <summary>How many have been seen there already and wait for an answer. 0: no number.</summary>
    public int AwaitAnswer { get; init; }
}

public sealed record GoodsBarView(Seq<MakerView> Makers);

/// <summary>A building and the goods it makes.</summary>
public sealed record MakerView(Key<BuildingKind> Building, Line Name, Seq<GoodView> Goods);

/// <param name="Needed">What this week needs of it.</param>
public sealed record GoodView(Key<Good> Good, Line Name, Amount Stock, Amount Change, Amount Needed)
{
    /// <summary>What the fort makes of it this week: that is in the stores at once, and the week uses it.</summary>
    public Amount Made { get; init; }
    /// <summary>What will really be missing when the week is carried out, as the forecast finds it (D-1103 point 4823).</summary>
    public Amount Missing { get; init; }
    /// <summary>What the week needs beyond what it makes: that must lie in the stores.</summary>
    public Amount FromStock => Needed - Made is var rest && rest > Missing ? rest : Missing;
    public bool IsOut => Missing > Amount.Zero && Stock <= Amount.Zero && Made <= Amount.Zero;
    public bool IsShort => Missing > Amount.Zero && !IsOut;
    /// <summary>Until there is none left, if every week were like this one. None: it doesn't get less.</summary>
    public int? Weeks => Change < Amount.Zero && Stock > Amount.Zero ? (int)(Stock.Hundredths / -Change.Hundredths) : null;
    /// <summary>There is enough for this week, and soon there won't be any.</summary>
    public bool RunsLow { get; init; }
}

public static class FortPageShown
{
    private static readonly Key<BuildingKind> Prison = new("prison"), Gate = new("gate"), WarRoom = new("war-room");

    /// <summary>The buildings whose menu comes with them.</summary>
    private static readonly Seq<(Goes To, Key<BuildingKind> Building)> ComesWith =
        [(Goes.Market, new("market")), (Goes.Inventory, new("warehouse")), (Goes.Relics, new("reliquary")), (Goes.Embassy, new("embassy"))];

    private static readonly Derived<TheGame, Seq<MenuView>> Menus = new("menus of the fort", (reading, _) =>
    [
        new(Goes.Build), new(Goes.Goods), Quests(reading), new(Goes.People), new(Goes.Goals),
        // It tells of the week before (D-1103 point 4570).
        new(Goes.Newspaper, 0, reading.Week() > 1 ? null : Line.Of("fort-page/opens/newspaper")),
        new(Goes.Captives, 0, reading.Captives().Count > 0 || reading.Standing(Prison) is not null ? null : Line.Of("fort-page/opens/captives")),
        new(Goes.Teaching, 0, reading.Able<Teaches>().Count > 0 ? null : Line.Of("fort-page/opens/teaching")),
        Fortune(reading),
        .. ComesWith.Select(menu => With(reading, menu.To, menu.Building)),
        // Every Prestige building opens a chapter (FT-149).
        new(Goes.Journal, 0, reading.Buildings().Any(building => building.Kind != Gate && reading.Def(building.Kind).Group == BuildingGroup.Prestige) ? null : Line.Of("fort-page/opens/journal")),
        new(Goes.MailRoom, 0, reading.Retired().Count > 0 ? null : Line.Of("fort-page/opens/mail-room")),
    ]);

    /// <summary>All makers with what they can make, and whatever else there is or is needed, with whoever would make it.</summary>
    private static readonly Derived<TheGame, Seq<(Key<BuildingKind> Building, Seq<Key<Good>> Goods)>> Makers = new("goods by who makes them", (reading, _) => reading.Defs<Recipe>()
        .Select(recipe => (recipe.Building, recipe.Order, Good: reading.GoodOf(recipe.Makes)?.Key)).Where(recipe => recipe.Good is not null)
        .GroupBy(recipe => recipe.Building).OrderBy(group => reading.Def(group.Key).Order)
        .Select(group =>
        {
            HashSet<Holding> made = reading.Standing(group.Key) is null ? [] : [.. reading.Unlocked(group.Key).Select(recipe => recipe.Makes)];
            return (group.Key, group.OrderBy(recipe => recipe.Order).Select(recipe => recipe.Good!.Value).Distinct().Where(good => made.Contains(Holdings.Of(good)) || reading.Held(Holdings.Of(good)) > Amount.Zero).ToSeq());
        })
        .Where(maker => maker.Item2.Count > 0).ToSeq());

    /// <param name="coming">What the week will bring. It takes long, so it is asked beside the game (GameSession.Ask); until it is there nothing changes.</param>
    public static FortPageView FortPageView(this Reading reading, Forecast? coming) => new(reading.FortView(), Bar(reading, coming), reading.Get(Menus), Goods(reading, coming), reading.Roster(), reading.JobPlates(coming), reading.BuildView(), reading.TogglesView(coming), reading.RoomData(coming))
    {
        Goals = reading.GoalsView().Followed,
    };

    /// <summary>Locked until the building stands.</summary>
    private static MenuView With(Reading reading, Goes to, Key<BuildingKind> building) =>
        new(to, 0, reading.Standing(building) is not null ? null : Line.Of("fort-page/opens/building", ("building", reading.BuildingName(building))));

    private static MenuView Quests(Reading reading)
    {
        MenuView menu = With(reading, Goes.Quests, WarRoom);
        return menu.Opens is null && reading.WhyNobodyGoes() is { } why ? menu with { Warns = (Line.Of("fort-page/warns/nobody-goes"), why) } : menu;
    }

    private static MenuView Fortune(Reading reading)
    {
        int unopened = reading.Unopened().Count;
        Seq<(Id<Unit> Unit, Waiting Waiting)> waits = reading.WhoWaits();
        // Whoever was sent away can still be called back, so they keep the page open, but they wait for no answer.
        return new(Goes.Fortune, unopened, unopened > 0 || waits.Count > 0 || reading.Able<AsksForPeople>().Count > 0 ? null : Line.Of("fort-page/opens/fortune"))
        {
            AwaitAnswer = waits.Count(one => !one.Waiting.IsTurnedAway),
        };
    }

    private static TopBarView Bar(Reading reading, Forecast? coming)
    {
        int places = reading.AllPens();
        Seq<Id<Unit>> thralls = reading.Thralls(), captives = reading.Captives();
        return new(reading.Week(), reading.SeasonOf(reading.Week()).Key, Next(reading), reading.TierNow().Order, reading.Held(Holdings.Gold),
            new(reading.Free(Holdings.Prestige), Change(reading, Holdings.Prestige, coming), reading.GraceLeft(), NextReward(reading, coming)),
            Spirits(reading, reading.Mercs(), coming), reading.ManpowerOfCompany(), reading.ManpowerLimit().Total, Spirits(reading, thralls, coming),
            places > 0 || captives.Count > 0 ? new(captives.Count, places) : null, thralls.Count > 0 ? new(reading.Control(), reading.Defiance()) : null,
            reading.Company().Count(unit => reading.WoundsOf(unit).Count > 0), Leaving(reading, coming));
    }

    private static ComingView Next(Reading reading)
    {
        Seq<ComingView> coming = reading.ComingViews();
        return coming.FirstOrDefault(one => one.What is ThreatEnds { Threat: Raiders or Collectors }) ?? coming[0];
    }

    private static RewardView? NextReward(Reading reading, Forecast? coming)
    {
        if (reading.NextRung() is not { } next) return null;
        Amount from = reading.Rungs().LastOrDefault(rung => rung.At < next.At)?.At ?? Amount.Zero, held = reading.Held(Holdings.Prestige);
        return new(Gone(held), Gone(held + Change(reading, Holdings.Prestige, coming)));

        Share Gone(Amount prestige) => prestige <= from ? Share.None : prestige >= next.At ? Share.All : ((prestige - from) / (next.At - from)).AsShare();
    }

    private static SpiritsView? Spirits(Reading reading, Seq<Id<Unit>> people, Forecast? coming)
    {
        if (people.Count == 0) return null;
        Dictionary<Id<Unit>, Amount> after = coming?.Told.OfType<SpiritsSet>().ToDictionary(set => set.Unit, set => set.Now) ?? [];
        Amount now = Amount.Zero, then = Amount.Zero;
        foreach (Id<Unit> unit in people)
        {
            Amount points = reading.SpiritsNow(unit).Points;
            now += points;
            then += after.GetValueOrDefault(unit, points);
        }
        return new(now / Amount.Of(people.Count), (then - now) / Amount.Of(people.Count));
    }

    private static int Leaving(Reading reading, Forecast? coming) => reading.Company().Where(unit => reading.LeavesBy(unit) is not null)
        .Concat(coming?.Told.OfType<LeftHungry>().Select(left => left.Unit) ?? []).Concat(coming?.Told.OfType<WarnedOfLeaving>().Select(warned => warned.Unit) ?? []).Distinct().Count();

    private static GoodsBarView Goods(Reading reading, Forecast? coming)
    {
        Dictionary<Holding, Outlook> after = After(coming);
        return new(reading.Get(Makers).Select(maker => new MakerView(maker.Building, reading.BuildingName(maker.Building), maker.Goods.Select(good => Good(reading, good, after)).ToSeq())).ToSeq());
    }

    internal static Dictionary<Holding, Outlook> After(Forecast? coming) => coming?.Stock.ToDictionary(one => one.What) ?? [];

    internal static GoodView Good(Reading reading, Key<Good> good, Dictionary<Holding, Outlook> after)
    {
        Holding what = Holdings.Of(good);
        Outlook? coming = after.GetValueOrDefault(what);
        GoodView view = new(good, reading.NameOf(good), reading.Held(what), coming is null ? Amount.Zero : coming.After - reading.Held(what), coming?.Page.Wanted ?? Amount.Zero)
        {
            Made = coming?.Page.Made ?? Amount.Zero,
            Missing = coming is null ? Amount.Zero : coming.Page.Wanted - coming.Page.Used,
        };
        return view with { RunsLow = !view.IsOut && !view.IsShort && view.Weeks <= reading.The<StockNumbers>().LowWeeks };
    }

    private static Amount Change(Reading reading, Holding what, Forecast? coming) => coming?.Stock.FirstOrDefault(one => one.What == what) is { } after ? after.After - reading.Held(what) : Amount.Zero;
}
