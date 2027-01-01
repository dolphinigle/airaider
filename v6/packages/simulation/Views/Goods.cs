using Misfits.Core;
using Misfits.Fort;
using Misfits.Items;
using Misfits.Needs;
using Misfits.Stock;
using Misfits.Trade;
using Misfits.Units;
using Misfits.Week;
using Misfits.Work;

namespace Misfits.Views;

/// <summary>What a good can be used for.</summary>
public enum UseKind { Morale, Terror, Toggle, Made, Quest, Building }

public enum UseState
{
    On,
    /// <summary>Bought and switched off.</summary>
    Off,
    /// <summary>Not bought.</summary>
    NotYet,
}

/// <param name="IsLocked">It can't be made yet and there is none.</param>
/// <param name="UsedFor">What the company has bought for it; of a locked good, all there is.</param>
public sealed record GoodCardView(GoodView Good, int Tier, bool IsLocked, Seq<UseKind> UsedFor)
{
    /// <summary>Nothing makes it and nothing uses it.</summary>
    public bool IsIdle => Good.Change == Amount.Zero && Good.Needed == Amount.Zero;
}

/// <summary>A building and every good that is made there.</summary>
/// <param name="Change">Of all of them in this week.</param>
public sealed record GoodsOfView(Key<BuildingKind> Building, Line Name, bool Stands, Amount Change, Seq<GoodCardView> Goods);

/// <summary>The Goods page: all there are.</summary>
public sealed record GoodsPageView(Seq<GoodsOfView> Makers);

/// <summary>One line of a good's week.</summary>
/// <param name="Where">Whose sign stands before it. None: no building's.</param>
public sealed record WeekLineView(Key<BuildingKind>? Where, Line Says, Amount HowMuch);

/// <param name="Name">Of what it is used for: a need's good, a toggle, another good, a battle item.</param>
/// <param name="Tier">Of the building, from which on it can be had.</param>
/// <param name="Points">Morale or Terror for each.</param>
/// <param name="Helps">Effectiveness.</param>
/// <param name="Item">The key of a battle item.</param>
public sealed record UseView(UseKind Kind, Line Name, Key<BuildingKind> Where, Line WhereName, bool Stands, UseState State, int Tier, Amount? Points = null, Share? Helps = null, string? Item = null, Key<Good>? Into = null)
{
    /// <summary>What it opens. None: it has no popup.</summary>
    public Topic? Is { get; init; }
}

/// <summary>One good goes into another.</summary>
/// <param name="IsUsed">It is being made so.</param>
/// <param name="IsMissing">The first is out or short, and so the second is too.</param>
public sealed record ChainLink(Key<Good> From, Key<Good> To, bool IsUsed, bool IsMissing);

/// <summary>What a good is made from, back to the raw goods, and what it is made into.</summary>
/// <param name="Cards">Of every good in it, the good itself too.</param>
public sealed record ChainView(Key<Good> Of, Seq<ChainLink> From, Seq<ChainLink> Into, Seq<GoodCardView> Cards);

/// <summary>A good's popup. It only informs (point 3658).</summary>
/// <param name="Ways">What it is made of; each way to make it has its own.</param>
/// <param name="Price">What the Market asks for one.</param>
/// <param name="BuildsTiers">The tiers of buildings that cost it.</param>
public sealed record GoodPopupView(GoodCardView Card, Line Flavor, Key<BuildingKind> Maker, Line MakerName, bool MakerStands, Seq<Seq<Named<Good>>> Ways, Seq<WeekLineView> Week, Amount Price, Seq<UseView> Uses, Seq<int> BuildsTiers, ChainView Chain);

public static class GoodsShown
{
    public static GoodsPageView GoodsPage(this Reading reading, Forecast? coming)
    {
        GoodsBook book = new(reading, coming);
        return new(reading.Defs<Recipe>().Where(recipe => reading.GoodOf(recipe.Makes) is not null).GroupBy(recipe => recipe.Makes).Select(ways => (Good: reading.GoodOf(ways.Key)!.Key, First: ways.MinBy(way => (reading.Def(way.Building).Order, way.Order))!))
            .GroupBy(made => made.First.Building).OrderBy(maker => reading.Def(maker.Key).Order)
            .Select(maker =>
            {
                Seq<GoodCardView> goods = maker.OrderBy(made => made.First.Order).Select(made => book.Card(made.Good)).ToSeq();
                return new GoodsOfView(maker.Key, reading.BuildingName(maker.Key), reading.Standing(maker.Key) is not null, goods.Aggregate(Amount.Zero, (all, card) => all + card.Good.Change), goods);
            }).ToSeq());
    }

    public static GoodPopupView GoodPopup(this Reading reading, Key<Good> good, Forecast? coming)
    {
        GoodsBook book = new(reading, coming);
        Recipe[] ways = book.WaysTo(good);
        Key<BuildingKind> maker = ways[0].Building;
        return new(book.Card(good), reading.WordOf(good, "flavor"), maker, reading.BuildingName(maker), reading.Standing(maker) is not null,
            ways.Where(way => way.From.Count > 0).Select(way => way.From.Select(one => new Named<Good>(one, reading.NameOf(one))).ToSeq()).ToSeq(),
            book.Week(good), reading.StallPrice(good, Amount.Of(1)), book.Uses(good).OrderBy(use => use.Kind).ThenBy(use => use.State == UseState.NotYet).ThenBy(use => use.Tier).ToSeq(), book.BuildsTiers(good), book.Chain(good));
    }
}

/// <summary>Every good of the game with all that is known of it, looked up once for a page.</summary>
internal sealed class GoodsBook(Reading reading, Forecast? coming)
{
    private readonly Dictionary<Holding, Outlook> _after = FortPageShown.After(coming);
    private readonly ILookup<Key<Good>, NeedItem> _needs = reading.Defs<NeedItem>().ToLookup(item => item.Good);
    private readonly ILookup<Key<Good>, UpgradeKind> _toggles = reading.Defs<UpgradeKind>().Where(kind => kind is { Group: UpgradeGroup.WorkToggle, Good: not null }).ToLookup(kind => kind.Good!.Value);
    private readonly ILookup<Key<Good>, Recipe> _into = reading.Defs<Recipe>().SelectMany(recipe => recipe.From.Distinct().Select(from => (from, recipe))).ToLookup(one => one.from, one => one.recipe);
    private readonly ILookup<Key<Good>, BattleItem> _items = reading.Defs<BattleItem>().SelectMany(item => item.Goods.Distinct().Select(good => (good, item))).ToLookup(one => one.good, one => one.item);
    private readonly ILookup<Holding, Recipe> _ways = reading.Defs<Recipe>().ToLookup(recipe => recipe.Makes);
    private readonly ILookup<Holding, int> _builds = reading.Defs<BuildingKind>().SelectMany(Costs).ToLookup(cost => cost.What, cost => cost.Tier);
    private readonly SortedDictionary<Key<Need>, Key<BuildingKind>> _served = new(reading.Defs<BuildingKind>().SelectMany(kind => kind.Can.OfType<Serves>().Select(serves => (serves.Need, kind.Key))).ToDictionary(one => one.Need, one => one.Key));
    private readonly HashSet<Key<Recipe>> _painted = [.. reading.Buildings().SelectMany(building => reading.PlanOf(building.Kind)?.Tiles ?? []).Select(tile => tile.Recipe).OfType<Key<Recipe>>()];

    private static readonly Key<BuildingKind> Arsenal = new("arsenal");

    public GoodCardView Card(Key<Good> good)
    {
        bool isLocked = reading.Held(Holdings.Of(good)) <= Amount.Zero && !WaysTo(good).Any(IsOpen);
        Seq<UseKind> used = Kinds(good).Where(use => isLocked || use.IsBought).Select(use => use.Kind).Distinct().Order().ToSeq();
        return new(FortPageShown.Good(reading, good, _after), reading.Def(good).Tier, isLocked, used);
    }

    /// <summary>The ways to make it, those that can be used now before the others.</summary>
    public Recipe[] WaysTo(Key<Good> good) => [.. _ways[Holdings.Of(good)].OrderByDescending(way => _painted.Contains(way.Key)).ThenByDescending(IsOpen).ThenBy(way => reading.Def(way.Building).Order).ThenBy(way => way.Order)];

    public IEnumerable<UseView> Uses(Key<Good> good)
    {
        NeedNumbers numbers = reading.The<NeedNumbers>();
        foreach (NeedItem item in _needs[good])
        {
            Need need = reading.Def(item.Need);
            bool isBought = IsBought(_served[need.Key], item.Upgrade), isServed = isBought && (item.Upgrade is not { } by || reading.Upgrade(by) is { Toggle.Runs: true }) && reading.RuleFor(new(need.Whose, good)).To != ServedTo.Nobody;
            yield return At(need.Whose == Standing.Merc ? UseKind.Morale : UseKind.Terror, reading.NameOf(item), _served[need.Key], isBought, isServed, item.Tier) with { Points = numbers.Of(need.Whose).Points, Is = item.Upgrade is { } bought ? new Topic.OfUpgrade(bought) : new Topic.OfNeed(need.Key) };
        }
        foreach (UpgradeKind toggle in _toggles[good])
        {
            bool isBought = reading.HasUpgrade(toggle.Key);
            // Not bought yet, it says what the weakest step gives.
            int step = reading.Upgrade(toggle.Key)?.Toggle?.Step ?? toggle.Tier;
            yield return At(UseKind.Toggle, reading.UpgradeName(toggle.Key), toggle.Building, isBought, isBought && reading.Upgrade(toggle.Key)!.Toggle!.IsOn, toggle.Tier) with { Helps = reading.The<WorkNumbers>().Toggles.Single(one => one.Step == step).Gives, Is = new Topic.OfUpgrade(toggle.Key) };
        }
        foreach (IGrouping<Holding, Recipe> made in _into[good].GroupBy(recipe => recipe.Makes))
        {
            if (reading.GoodOf(made.Key) is not { } into) continue;
            Recipe way = made.OrderByDescending(IsOpen).First();
            yield return At(UseKind.Made, reading.NameOf(into.Key), way.Building, IsOpen(way), isOn: true, into.Tier) with { Into = into.Key };
        }
        foreach (BattleItem item in _items[good]) yield return At(UseKind.Quest, reading.NameOf(item.Key), Arsenal, IsBought(Arsenal, item.UnlockedBy), isOn: true, item.Tier) with { Item = item.Key.Name, Is = new Topic.OfBattleItem(item.Key) };
    }

    public Seq<int> BuildsTiers(Key<Good> good) => _builds[Holdings.Of(good)].Distinct().Order().ToSeq();

    /// <summary>What still comes in this week, then what goes out, the most first.</summary>
    public Seq<WeekLineView> Week(Key<Good> good)
    {
        if (!_after.TryGetValue(Holdings.Of(good), out Outlook? outlook)) return [];
        Dictionary<Said, Key<BuildingKind>> signs = [];
        foreach (BuildingKind kind in reading.Defs<BuildingKind>()) signs[reading.BuildingName(kind.Key)] = kind.Key;
        foreach ((Key<Need> need, Key<BuildingKind> building) in _served) signs[reading.NameOf(need)] = building;
        foreach (UseView use in Uses(good).Where(use => use.Into is not null)) signs[use.Name] = use.Where;
        // What has come and gone before now is in the stock already.
        List<Entry> left = [];
        Seq<Entry> gone = reading.ThisWeek(Holdings.Of(good)).Entries;
        foreach (Entry entry in outlook.Page.Entries)
        {
            Amount before = gone.Where(one => one.Why == entry.Why && one.Amount > Amount.Zero == entry.Amount > Amount.Zero).Aggregate(Amount.Zero, (sum, one) => sum + one.Amount);
            if (entry.Amount != before) left.Add(entry with { Amount = entry.Amount - before });
        }
        // The line says where by the name of a building, a need or a good.
        return left.OrderByDescending(entry => entry.Amount > Amount.Zero).ThenByDescending(entry => entry.Amount > Amount.Zero ? entry.Amount : -entry.Amount)
            .Select(entry => new WeekLineView(entry.Why.With.Where(slot => signs.ContainsKey(slot.Said)).Select(slot => (Key<BuildingKind>?)signs[slot.Said]).FirstOrDefault(), entry.Why, entry.Amount)).ToSeq();
    }

    public ChainView Chain(Key<Good> good)
    {
        List<ChainLink> from = [];
        List<Key<Good>> seen = [good];
        for (int at = 0; at < seen.Count; at++)
        {
            Key<Good> one = seen[at];
            Recipe way = WaysTo(one)[0];
            foreach (Key<Good> part in way.From.Distinct())
            {
                from.Add(Link(part, one, way));
                if (!seen.Contains(part)) seen.Add(part);
            }
        }
        Seq<ChainLink> into = Uses(good).Where(use => use.Into is not null).OrderBy(use => use.State == UseState.NotYet).ThenBy(use => use.Tier)
            .Select(use => Link(good, use.Into!.Value, _into[good].Where(recipe => recipe.Makes == Holdings.Of(use.Into.Value)).OrderByDescending(recipe => _painted.Contains(recipe.Key)).First())).ToSeq();
        return new(good, from.ToSeq(), into, seen.Concat(into.Select(link => link.To)).Distinct().Select(Card).ToSeq());

        ChainLink Link(Key<Good> part, Key<Good> whole, Recipe way) => new(part, whole, _painted.Contains(way.Key), _painted.Contains(way.Key) && IsTroubled(part) && IsTroubled(whole));
    }

    private bool IsTroubled(Key<Good> good) => FortPageShown.Good(reading, good, _after) is { } view && (view.IsOut || view.IsShort);

    /// <summary>As <see cref="Uses"/>, only what it is for: asked of every good at once.</summary>
    private IEnumerable<(UseKind Kind, bool IsBought)> Kinds(Key<Good> good) =>
    [
        .. _needs[good].Select(item => (reading.Def(item.Need).Whose == Standing.Merc ? UseKind.Morale : UseKind.Terror, IsBought(_served[item.Need], item.Upgrade))),
        .. _toggles[good].Select(toggle => (UseKind.Toggle, reading.HasUpgrade(toggle.Key))),
        .. _into[good].Select(recipe => (UseKind.Made, IsOpen(recipe))),
        .. _items[good].Select(item => (UseKind.Quest, IsBought(Arsenal, item.UnlockedBy))),
        .. _builds[Holdings.Of(good)].Select(_ => (UseKind.Building, true)),
    ];

    private UseView At(UseKind kind, Line name, Key<BuildingKind> where, bool isBought, bool isOn, int tier) =>
        new(kind, name, where, reading.BuildingName(where), reading.Standing(where) is not null, !isBought ? UseState.NotYet : isOn ? UseState.On : UseState.Off, tier);

    private bool IsOpen(Recipe way) => IsBought(way.Building, way.UnlockedBy);
    private bool IsBought(Key<BuildingKind> building, Key<UpgradeKind>? by) => reading.Standing(building) is not null && (by is not { } upgrade || reading.HasUpgrade(upgrade));

    private static IEnumerable<(Holding What, int Tier)> Costs(BuildingKind kind) =>
        kind.Build.Pays.Select(price => (price.What, 1)).Concat(kind.Raise.SelectMany((cost, at) => cost.Pays.Select(price => (price.What, at + 2))));
}
