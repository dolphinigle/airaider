using Misfits.Core;
using Misfits.Fort;
using Misfits.Stock;
using Misfits.Week;
using Misfits.Work;

namespace Misfits.Views;

public enum TileState
{
    Empty,
    Worked,
    /// <summary>What it is made of is made this week, before it is its turn.</summary>
    Comes,
    /// <summary>Nobody works on it: nobody is here, or their work is used up.</summary>
    Rests,
    /// <summary>There is as much of it as the player wants.</summary>
    Full,
    OutOfSeason,
    /// <summary>Something it is made of is missing.</summary>
    Short,
    /// <summary>Nobody here has the level for it.</summary>
    NeedsLevel,
}

/// <summary>A tile of a building.</summary>
/// <param name="Brush">What it is painted with, among the brushes. None: nothing.</param>
/// <param name="Filled">How much of a week's work it gets.</param>
/// <param name="Missing">What it lacks.</param>
/// <param name="Level">What it asks for, where nobody has it.</param>
public sealed record TileView(int Number, int? Brush, TileState State, Share Filled, Amount Makes, Seq<Named<Good>> Missing, int? Level)
{
    public bool IsStopped => State is TileState.Short or TileState.NeedsLevel;
}

/// <summary>A way to make something here: the brush for its tiles, and how its good stands.</summary>
/// <param name="Way">A good made in several ways has one brush for each; counted from 1.</param>
/// <param name="From">What it is made of.</param>
/// <param name="AFullTile">What a tile of it gives in a week.</param>
/// <param name="Good">Its stock and the week's change.</param>
/// <param name="Auto">What the building may choose by itself. None: it can't yet.</param>
public sealed record BrushView(string Recipe, int Way, Seq<Named<Good>> From, Amount AFullTile, GoodView Good, AutoGoodView Auto);

/// <param name="May">Auto may choose it.</param>
/// <param name="Until">It isn't made when there is so much of it.</param>
/// <param name="AtLeast">It is made before the others while there is less.</param>
/// <param name="Priority">The highest goes first among those that are short.</param>
public sealed record AutoGoodView(bool May, Amount? Until, Amount AtLeast, int Priority);

/// <param name="Level">How much of it is bought: 1 paints by itself, 2 knows limits.</param>
/// <param name="Does">Switches it. None: it isn't bought, and <paramref name="Buy"/> says what it costs.</param>
public sealed record AutoView(int Level, bool IsOn, Command? Does, UpgradeView? Buy, int HighestPriority);

/// <summary>The tiles of a building, whatever is made on them.</summary>
/// <param name="Ghosts">So many more tiles the work of its people would fill.</param>
/// <param name="Price">Of one more tile.</param>
/// <param name="Buys">None: there is too little gold.</param>
/// <param name="Recipes">The brushes.</param>
public sealed record GridView(Key<BuildingKind> Building, Seq<TileView> Tiles, int Ghosts, PriceView Price, Command? Buys, Seq<Key<Recipe>> Recipes)
{
    /// <param name="brush">None: the tile is emptied.</param>
    public Command Paint(int tile, int? brush) => new Paint(Building, tile, brush is { } with ? Recipes[with] : null);
}

/// <summary>The sheet of a building that makes goods.</summary>
/// <param name="Uses">What its goods are made of and it doesn't make itself.</param>
public sealed record TilesView(GridView Grid, Seq<BrushView> Brushes, Seq<GoodView> Uses, AutoView Auto)
{
    public Key<BuildingKind> Building => Grid.Building;
    public Seq<TileView> Tiles => Grid.Tiles;

    public Command May(int brush, bool may) => new AutoMay(new(Brushes[brush].Recipe), may);
    public Command Until(int brush, Amount? until) => new MakeUntil(Building, WhatOf(brush), until);
    public Command AtLeast(int brush, Amount atLeast) => new LowerLimit(Building, WhatOf(brush), atLeast);
    public Command First(int brush, int priority) => new Prioritize(Building, WhatOf(brush), priority);

    private Holding WhatOf(int brush) => Holdings.Of(Brushes[brush].Good.Good);
}

public static class TilesShown
{
    /// <returns>None: no goods are made there.</returns>
    public static TilesView? TilesView(this Reading reading, Key<BuildingKind> building, UpgradesView upgrades, Forecast? coming)
    {
        if (reading.PlanOf(building) is null) return null;
        Painting painting = reading.PaintingOf(building);
        Recipe[] recipes = [.. reading.Unlocked(building).Where(recipe => reading.GoodOf(recipe.Makes) is not null).GroupBy(recipe => recipe.Makes).SelectMany(ways => ways)];
        if (recipes.Length == 0) return null;
        Dictionary<Holding, Outlook> after = FortPageShown.After(coming);
        HashSet<Key<Good>> own = [.. recipes.Select(recipe => reading.GoodOf(recipe.Makes)!.Key)];
        return new(reading.GridView(building, recipes, coming),
            recipes.Select(recipe => BrushOf(reading, recipe, painting, after)).ToSeq(),
            recipes.SelectMany(recipe => recipe.From).Distinct().Where(good => !own.Contains(good)).Select(good => FortPageShown.Good(reading, good, after)).ToSeq(),
            new(reading.Standing(building)!.AutoLevel, painting.IsAuto, reading.Refuse(new SetAuto(building, !painting.IsAuto)) is null ? new SetAuto(building, !painting.IsAuto) : null,
                upgrades.Tiers.SelectMany(tier => tier.Upgrades).FirstOrDefault(upgrade => upgrade.Sort == UpgradeSort.Auto && upgrade.State != UpgradeState.Bought), reading.The<WorkNumbers>().HighestPriority));
    }

    /// <param name="building">It has tiles.</param>
    internal static GridView GridView(this Reading reading, Key<BuildingKind> building, Recipe[] recipes, Forecast? coming)
    {
        HashSet<Holding>? starved = coming is null ? null : [.. coming.Told.OfType<TileStarved>().Where(told => told.Building == building).Select(told => told.What)];
        BuyTiles one = new([new(building, 1)]);
        return new(building, reading.PlanOf(building)!.Tiles.Select(tile => TileOf(reading, tile, recipes, starved)).ToSeq(), reading.MissingTiles(building), BuildShown.Price(reading, reading.CostOf(one))[0], reading.Refuse(one) is null ? one : null,
            recipes.Select(recipe => recipe.Key).ToSeq());
    }

    private static BrushView BrushOf(Reading reading, Recipe recipe, Painting painting, Dictionary<Holding, Outlook> after)
    {
        Limits limits = painting.LimitsOf(recipe.Makes);
        return new(recipe.Key.Name, recipe.Order, recipe.From.Select(good => new Named<Good>(good, reading.NameOf(good))).ToSeq(), reading.FullTile(recipe), FortPageShown.Good(reading, reading.GoodOf(recipe.Makes)!.Key, after),
            new(!painting.Never.Contains(recipe.Key), limits.Until, limits.AtLeast, limits.Priority));
    }

    private static TileView TileOf(Reading reading, TileWeek tile, Recipe[] recipes, HashSet<Holding>? starved)
    {
        int brush = tile.Recipe is { } painted ? Array.FindIndex(recipes, recipe => recipe.Key == painted) : -1;
        if (brush < 0) return new(tile.Number, null, TileState.Empty, Share.None, Amount.Zero, [], null);
        bool isShort = tile.Stop == TileStop.GoodsShort && starved?.Contains(recipes[brush].Makes) != false;
        TileState state = tile.Stop switch
        {
            TileStop.OutOfSeason => TileState.OutOfSeason,
            _ when isShort => TileState.Short,
            TileStop.NobodyAble => TileState.NeedsLevel,
            TileStop.GoodsShort => TileState.Comes,
            _ when tile.Makes > Amount.Zero => TileState.Worked,
            TileStop.Reached => TileState.Full,
            _ => TileState.Rests,
        };
        return new(tile.Number, brush, state, tile.Filled, tile.Makes, isShort ? tile.Missing.Select(good => new Named<Good>(good, reading.NameOf(good))).ToSeq() : [], state == TileState.NeedsLevel ? reading.LevelFor(recipes[brush].Makes) : null);
    }
}
