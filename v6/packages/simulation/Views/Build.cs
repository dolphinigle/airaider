using Misfits.Core;
using Misfits.Fort;
using Misfits.NewGame;
using Misfits.Prestige;
using Misfits.Quests;
using Misfits.Stock;
using Misfits.Trade;
using Misfits.Units;
using Misfits.Work;

namespace Misfits.Views;

/// <summary>How the shelf of the Build layer and the building tree sort the buildings (point 2795, 4168).</summary>
public enum BuildFamily { Morale, Farmland, Industry, Prestige, Quests, Thralls, Others }

public enum SignState
{
    /// <summary>It stands, and no more of it can be built now.</summary>
    Built,
    CanBuild,
    /// <summary>It could be built, but something for it is missing.</summary>
    Short,
    /// <summary>Another building has to stand first, or so much Prestige has to be reached.</summary>
    Locked,
}

/// <param name="Has">What is free of it.</param>
public sealed record PriceView(Holding What, Line Name, Amount HowMuch, bool IsShort, Amount Has);

/// <summary>A building on the shelf or in the tree.</summary>
/// <param name="Tier">None: none of it stands.</param>
/// <param name="Price">Of the building, or of one more room of it. Nothing where no more can be built.</param>
/// <param name="First">Any of these has to stand first, as long as it is locked.</param>
public sealed record SignView(Key<BuildingKind> Building, Line Name, int? Tier, SignState State, Seq<PriceView> Price, Seq<Key<BuildingKind>> First)
{
    /// <summary>When it can be built at all. None: it can.</summary>
    public Line? Opens { get; init; }
    /// <summary>A goal asks for one like it, and of all that would do this is the one: for this person is so good at it. None: no goal means it.</summary>
    public PersonView? GoodFor { get; init; }
}

/// <param name="Signs">All of its buildings: the building tree shows them whatever they need.</param>
/// <param name="IsOnShelf">Something in it can be built now, or the player has built it. What stood there from the first day doesn't count (D-1103 points 4676, 4678).</param>
public sealed record FamilyView(BuildFamily Family, Line Name, Seq<SignView> Signs, bool IsOnShelf)
{
    /// <summary>What can't be built yet isn't spoken of on the shelf (point 4668).</summary>
    public Seq<SignView> OnShelf => Signs.Where(sign => sign.State != SignState.Locked).ToSeq();
    public int CanBuild => Signs.Count(sign => sign.State == SignState.CanBuild);
}

/// <summary>A place that can be opened next: framed above the ground, dug below it.</summary>
public sealed record OpeningView(Spot Where, Seq<PriceView> Price, Line? WhyNot)
{
    public bool IsDug => Where.Floor < Spot.Ground;
}

/// <summary>What can be built and where the fort can grow.</summary>
/// <param name="First">Where the shelf opens until the way to the first quest is built. None: where it was left.</param>
public sealed record BuildView(Seq<FamilyView> Families, Seq<OpeningView> Openings, BuildFamily? First)
{
    public SignView Sign(Key<BuildingKind> building) => Families.SelectMany(family => family.Signs).First(sign => sign.Building == building);
}

/// <summary>What a place of the fort says to what is in the player's hand there.</summary>
/// <param name="Does">None: it can't come here.</param>
public sealed record ChoiceOfPlace(Spot Where, Command? Does, Line? WhyNot);

/// <summary>The goods that come with a tier.</summary>
public sealed record TierGoods(int Tier, Seq<Named<Good>> Goods);

/// <summary>A row of the content with its name.</summary>
public sealed record Named<T>(Key<T> Key, Line Name);

/// <summary>Who of the company is the best with a skill of a building (D-1103 point 4612).</summary>
/// <param name="Highest">None: nobody has it.</param>
/// <param name="MostStars">None: the same person.</param>
public sealed record BestWithView(Named<Skill> Skill, WorkerThere? Highest, WorkerThere? MostStars);

/// <summary>What the player reads before building it.</summary>
/// <param name="About">What it does, in a sentence.</param>
/// <param name="Best">What is worked with there, and who is the best at it.</param>
/// <param name="Goods">What it makes; where nothing is made, what it uses up.</param>
/// <param name="Missing">Nobody of the company has this skill, so nobody could work there (point 2963).</param>
/// <param name="Places">Every empty place. None: it can't be built now.</param>
/// <param name="Buys">In gold: what it lacks is bought on the Market with it, wherever it is put. None: it lacks nothing, or that can't be bought.</param>
/// <param name="NewPlaces">It could be built, but on none of the open places: one of these has to be opened first. Empty: there is a place, or it can't be built now.</param>
public sealed record BuildingToBuildView(SignView Sign, Line About, Seq<BestWithView> Best, Seq<TierGoods> Goods, Named<Skill>? Missing, Seq<ChoiceOfPlace> Places, Amount? Buys, Seq<Spot> NewPlaces);

/// <summary>A room that was lifted to stand elsewhere.</summary>
/// <param name="Places">All other places. Onto another building, the two change places.</param>
/// <param name="Demolish">None: it stays for good.</param>
public sealed record LiftedRoomView(Spot From, Key<BuildingKind> Building, Line Name, Seq<ChoiceOfPlace> Places, Command? Demolish);

/// <summary>An empty place that was pressed.</summary>
/// <param name="WhyNot">What can't stand here for its place alone, and why.</param>
/// <param name="Close">None: something hangs on it.</param>
public sealed record EmptyPlaceView(Spot Where, Seq<(Key<BuildingKind> Building, Line Why)> WhyNot, Command? Close);

public static class BuildShown
{
    /// <summary>The one meant to be built first comes first.</summary>
    private static readonly Seq<(BuildFamily Family, Seq<Key<BuildingKind>> Buildings)> Shelf =
    [
        (BuildFamily.Morale, Keys("dormitory", "mess-hall", "tavern", "bathhouse", "infirmary", "laundry", "common-room")),
        (BuildFamily.Farmland, Keys("farm", "kitchen", "tailor", "pasture", "brewery", "apothecary", "alchemy-lab", "scriptorium")),
        (BuildFamily.Industry, Keys("work-yard", "hunter-s-lodge", "workshop", "mine", "smithy", "shrine", "mage-tower", "atelier")),
        (BuildFamily.Prestige, Keys("gate", "library", "garden", "museum", "tournament-grounds", "guild-hall", "salon", "armory", "port", "zoo", "colosseum")),
        (BuildFamily.Quests, Keys("war-room", "contracts-office", "arsenal")),
        (BuildFamily.Thralls, Keys("prison", "training-pit", "torture-chamber", "pillory-hall", "watchtower", "thrall-mess", "captive-yard", "discipline-yard", "captive-market", "broker-s-hall")),
        (BuildFamily.Others, Keys("market", "inn", "reliquary", "training-ground", "warehouse", "embassy", "holiday-room", "mail-room")),
    ];

    private static readonly Derived<TheGame, BuildView> All = new("what can be built", (reading, _) => new(
        Shelf.Select(family => FamilyOf(reading, family.Family, family.Buildings.Select(building => SignOf(reading, building)).ToSeq())).ToSeq(),
        (reading.WhyNotGrow() is null ? reading.Openable() : []).Select(where => new OpeningView(where, Price(reading, reading.CostOf(new OpenPlace(where))), reading.Refuse(new OpenPlace(where))?.Why)).ToSeq(),
        reading.Able<OpensBoard>().Count == 0 ? BuildFamily.Quests : null));

    /// <summary>What can't change as the game goes on.</summary>
    private static readonly Derived<Key<BuildingKind>, Seq<TierGoods>> GoodsByTier = new("goods of a building by tier", (reading, building) =>
    {
        (int Tier, Key<Good> Good)[] made = [.. reading.Defs<Recipe>().Where(recipe => recipe.Building == building).OrderBy(recipe => recipe.Order)
            .Select(recipe => (Tier: recipe.UnlockedBy is { } by ? reading.Def(by).Tier : 1, Good: reading.GoodOf(recipe.Makes)?.Key)).Where(recipe => recipe.Good is not null).Select(recipe => (recipe.Tier, recipe.Good!.Value))];
        if (made.Length == 0) made = [.. reading.Defs<UpgradeKind>().Where(upgrade => upgrade.Building == building && upgrade.IsToggle && upgrade.Good is not null).Select(upgrade => (upgrade.Tier, upgrade.Good!.Value))];
        HashSet<Key<Good>> named = [];
        return made.OrderBy(one => one.Tier).Where(one => named.Add(one.Good)).GroupBy(one => one.Tier).Select(tier => new TierGoods(tier.Key, tier.Select(one => new Named<Good>(one.Good, reading.NameOf(one.Good))).ToSeq())).ToSeq();
    });

    public static BuildView BuildView(this Reading reading) => reading.Get(All);

    /// <summary>Where it lies on the shelf.</summary>
    internal static BuildFamily FamilyOf(Key<BuildingKind> building) => Shelf.First(family => family.Buildings.Contains(building)).Family;

    public static BuildingToBuildView ToBuild(this Reading reading, Key<BuildingKind> building)
    {
        BuildingKind kind = reading.Def(building);
        SignView sign = reading.BuildView().Sign(building);
        (Seq<ChoiceOfPlace> places, Amount? buys) = PlacesToBuild(reading, building, sign.State);
        return new(sign, reading.WordOf(building, "about"), kind.Jobs.Where(job => reading.SeatsNowOrAtFirst(building, job) > 0).Select(job => job.Skill).OfType<Key<Skill>>().Distinct().Select(skill => reading.BestWith(skill)).ToSeq(), reading.Get(GoodsByTier, building),
            reading.Standing(building) is null && reading.MissingSkill(building) is { } nobodys ? new(nobodys, reading.NameOf(nobodys)) : null,
            places, buys, sign.State == SignState.CanBuild ? NewPlacesFor(reading, building, places) : []);
    }

    internal static BestWithView BestWith(this Reading reading, Key<Skill> skill)
    {
        WorkerThere[] all = [.. from person in reading.Roster() from own in person.Skills where own.Skill == skill orderby person.Unit select new WorkerThere(person, own)];
        WorkerThere? highest = all.OrderByDescending(one => one.Skill!.Own).ThenByDescending(one => one.Skill!.Star.Halves).FirstOrDefault();
        WorkerThere? stars = all.OrderByDescending(one => one.Skill!.Star.Halves).ThenByDescending(one => one.Skill!.Own).FirstOrDefault();
        return new(new(skill, reading.NameOf(skill)), highest, stars?.Skill!.Star.Halves > highest?.Skill!.Star.Halves ? stars : null);
    }

    private static Seq<Spot> NewPlacesFor(Reading reading, Key<BuildingKind> building, Seq<ChoiceOfPlace> places) =>
        places.All(place => place.Does is null) ? reading.BuildView().Openings.Select(opening => opening.Where).Where(where => reading.Suits(building, where)).ToSeq() : [];

    private static (Seq<ChoiceOfPlace>, Amount? Buys) PlacesToBuild(Reading reading, Key<BuildingKind> building, SignState state)
    {
        if (state is not (SignState.CanBuild or SignState.Short)) return ([], null);
        Amount? buys = null;
        List<ChoiceOfPlace> places = [];
        foreach (Spot where in Empty(reading))
        {
            Command puts = Putting(reading, building, where);
            if (state == SignState.Short && reading.BuysMissing(puts) is { } missing) (puts, buys) = (missing.Does, missing.Gold);
            places.Add(Choice(reading, where, puts));
        }
        return state == SignState.Short && buys is null ? ([], null) : (places.ToSeq(), buys);
    }

    public static LiftedRoomView Lifted(this Reading reading, Spot from)
    {
        Key<BuildingKind> building = reading.BuildingAt(from) ?? throw new ArgumentOutOfRangeException(nameof(from), $"Nothing stands at {from}.");
        return new(from, building, reading.BuildingName(building), reading.OpenPlaces().Where(where => where != from).Select(where => Choice(reading, where, new MoveBuilding(from, where))).ToSeq(),
            IfPossible(reading, new Demolish(from)));
    }

    public static EmptyPlaceView EmptyPlace(this Reading reading, Spot where) => new(where,
        reading.BuildView().Families.SelectMany(family => family.Signs).Where(sign => sign.State is SignState.CanBuild or SignState.Short && !reading.PlacesFor(sign.Building).Contains(where))
            .Select(sign => (sign.Building, reading.Refuse(Putting(reading, sign.Building, where))!.Why)).ToSeq(),
        IfPossible(reading, new ClosePlace(where)));

    private static FamilyView FamilyOf(Reading reading, BuildFamily family, Seq<SignView> signs)
    {
        Seq<Key<BuildingKind>> stoodThere = reading.Scenario().Buildings;
        return new(family, NameOf(family), signs, signs.Any(sign => sign.State is SignState.CanBuild or SignState.Short || sign.State == SignState.Built && !stoodThere.Contains(sign.Building)));
    }

    private static SignView SignOf(Reading reading, Key<BuildingKind> building)
    {
        int? tier = reading.Standing(building)?.Tier;
        Line name = reading.BuildingName(building);
        Seq<Key<BuildingKind>> first = tier is null && reading.Def(building).Needs.FirstOrDefault(anyOf => !anyOf.Any(one => reading.Standing(one) is not null)) is { Count: > 0 } missing ? missing : [];
        if (tier is null && reading.ClosedUntil(building) is { } until) return new(building, name, tier, SignState.Locked, [], []) { Opens = until };
        if (first.Count > 0) return new(building, name, tier, SignState.Locked, [], first);
        if (tier is not null && (!reading.MayGetRoom(building) || reading.WhyNotGrow() is not null)) return new(building, name, tier, SignState.Built, [], []);
        Seq<PriceView> price = Price(reading, reading.CostOf(Putting(reading, building, default)));
        return new(building, name, tier, price.Any(one => one.IsShort) ? SignState.Short : SignState.CanBuild, price, []) { GoodFor = reading.HintOfTheGoals() is { } hint && hint.Building == building ? hint.Who : null };
    }

    /// <summary>It doesn't stand, and neither another building nor the Prestige is missing for it.</summary>
    internal static bool CanComeNext(this Reading reading, Key<BuildingKind> building) =>
        reading.Standing(building) is null && reading.ClosedUntil(building) is null && reading.Def(building).Needs.All(anyOf => anyOf.Any(one => reading.Standing(one) is not null));

    private static Command Putting(Reading reading, Key<BuildingKind> building, Spot where) => reading.Standing(building) is null ? new Build(building, where) : new AddRoom(building, where);

    private static IEnumerable<Spot> Empty(Reading reading) => reading.OpenPlaces().Where(where => reading.BuildingAt(where) is null);

    private static ChoiceOfPlace Choice(Reading reading, Spot where, Command does) => reading.Refuse(does) is { } no ? new(where, null, no.Why) : new(where, does, null);

    private static Command? IfPossible(Reading reading, Command does) => reading.Refuse(does) is null ? does : null;

    internal static Seq<PriceView> Price(Reading reading, Cost cost)
    {
        HashSet<Holding> lacks = [.. reading.Lacks(cost).Select(one => one.What)];
        return cost.Pays.Concat(cost.Holds).Where(price => price.HowMuch > Amount.Zero).Select(price => new PriceView(price.What, reading.NameOf(price.What), price.HowMuch, lacks.Contains(price.What), reading.Free(price.What))).ToSeq();
    }

    /// <summary>The same with what it lacks bought first. None: it lacks nothing, or something keeps it from being done even so.</summary>
    internal static BuysMissingView? BuysMissing(this Reading reading, Command does)
    {
        BuyMissing missing = new(does);
        return reading.Refuse(missing) is null ? new(missing, reading.StallPrice(reading.MissingFor(does))) : null;
    }

    private static Line NameOf(BuildFamily family) => family switch
    {
        BuildFamily.Morale => Line.Of("fort-page/build/morale"),
        BuildFamily.Farmland => Line.Of("fort-page/build/farmland"),
        BuildFamily.Industry => Line.Of("fort-page/build/industry"),
        BuildFamily.Prestige => Line.Of("fort-page/build/prestige"),
        BuildFamily.Quests => Line.Of("fort-page/build/quests"),
        BuildFamily.Thralls => Line.Of("fort-page/build/thralls"),
        _ => Line.Of("fort-page/build/others"),
    };

    private static Seq<Key<BuildingKind>> Keys(params ReadOnlySpan<string> names)
    {
        List<Key<BuildingKind>> keys = [];
        foreach (string name in names) keys.Add(new(name));
        return keys.ToSeq();
    }
}
