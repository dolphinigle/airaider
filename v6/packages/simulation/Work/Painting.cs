using System.Collections.Immutable;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Stock;

namespace Misfits.Work;

/// <summary>A building that makes this good stands.</summary>
public sealed record CanBeMade(Key<Good> Good) : Condition;

/// <summary>What the player wants made: the paint on the tiles, and what a building may choose by itself.</summary>
public static class Paintings
{
    private static readonly Index<Key<BuildingKind>, Recipe> ByBuilding = new("recipes by building", reading => reading.Defs<Recipe>().OrderBy(recipe => recipe.Order), recipe => recipe.Building);

    public static Painting PaintingOf(this Reading reading, Key<BuildingKind> building) => reading.Row(WorkState.Paintings.Table, building) ?? AsBuilt(reading, building);

    public static Limits LimitsOf(this Painting painting, Holding what) => painting.Limits.GetValueOrDefault(what, Limits.None);

    /// <summary>All recipes that this building knows by now; of those for the same, the first one first.</summary>
    public static Seq<Recipe> Unlocked(this Reading reading, Key<BuildingKind> building) => reading.At(ByBuilding, building).Where(reading.IsUnlocked).ToSeq();

    internal static bool IsUnlocked(this Reading reading, Recipe recipe) => recipe.UnlockedBy is not { } by || reading.HasUpgrade(by);

    /// <summary>The level somebody needs to make it. Only goods ask for one.</summary>
    public static int LevelFor(this Reading reading, Holding what) => reading.GoodOf(what) is { } good ? reading.The<WorkNumbers>().LevelForTier[good.Tier - 1] : 1;

    internal static void Add(Registry to)
    {
        to.Command<Paint>(WhyNotPaint, (change, paint) => PutOn(change, paint.Building, paint.Tile, paint.Recipe));
        to.Command<SetAuto>((reading, set) => WhyNotAuto(reading, set.Building, step: 1), (change, set) => Set(change, set.Building, painting => painting with { IsAuto = set.IsAuto }));
        to.Command<AutoMay>((reading, may) => WhyNotAuto(reading, reading.Def(may.Recipe).Building, step: 1), (change, may) =>
            Set(change, change.Now.Def(may.Recipe).Building, painting => painting with { Never = [.. painting.Never.Where(recipe => recipe != may.Recipe), .. may.May ? Array.Empty<Key<Recipe>>() : [may.Recipe]] }));
        to.Command<MakeUntil>((reading, make) => WhyNotAuto(reading, make.Building, AutoPainter.WithLimits) ?? WhyNotLimit(reading, make.Building, make.What, make.Until ?? Amount.Zero),
            (change, make) => Limit(change, make.Building, make.What, limits => limits with { Until = make.Until }));
        to.Command<LowerLimit>((reading, limit) => WhyNotAuto(reading, limit.Building, AutoPainter.WithLimits) ?? WhyNotLimit(reading, limit.Building, limit.What, limit.AtLeast),
            (change, limit) => Limit(change, limit.Building, limit.What, limits => limits with { AtLeast = limit.AtLeast }));
        to.Command<Prioritize>((reading, first) => WhyNotAuto(reading, first.Building, AutoPainter.WithLimits) ?? WhyNotLimit(reading, first.Building, first.What, Amount.Zero)
                ?? (first.Priority < Limits.None.Priority || first.Priority > reading.The<WorkNumbers>().HighestPriority ? Refusal.Because("work/no-such-priority") : null),
            (change, first) => Limit(change, first.Building, first.What, limits => limits with { Priority = first.Priority }));
        to.Offer<Key<BuildingKind>>((reading, building) => reading.Standing(building) is null || !reading.Def(building).HasTiles ? [] :
        [
            new SetAuto(building, !reading.PaintingOf(building).IsAuto),
            .. from number in Enumerable.Range(0, reading.Tiles(building))
               from recipe in reading.Unlocked(building)
               where reading.PaintingOf(building).Tiles.GetValueOrDefault(number) != recipe.Key
               select new Paint(building, number, recipe.Key),
        ]);
        to.Hear<TilesBought>((change, bought) =>
        {
            int tiles = change.Now.Tiles(bought.Building);
            if (PaintOfNew(change.Now, bought.Building) is not { } recipe) return;
            for (int number = tiles - bought.HowMany; number < tiles; number++) PutOn(change, bought.Building, number, recipe);
        });
        to.Hear<AutoBought>((change, bought) => Set(change, bought.Building, painting => painting with { IsAuto = true }));
        to.Condition<CanBeMade>((reading, asked, _) => reading.Buildings().Any(building => reading.At(ByBuilding, building.Kind).Any(recipe => recipe.Makes == Holdings.Of(asked.Good))));
    }

    /// <summary>What a tile gets when it is bought: the same as the last painted one, else the first thing the building could ever make, if it chooses that itself.</summary>
    private static Key<Recipe>? PaintOfNew(Reading reading, Key<BuildingKind> building) =>
        reading.PaintingOf(building).Tiles is { Count: > 0 } tiles ? tiles.Values.Last() : FromStart(reading, building).Select(recipe => (Key<Recipe>?)recipe.Key).FirstOrDefault();

    /// <summary>As if so many more tiles had been bought.</summary>
    internal static Painting PaintingWith(this Reading reading, Key<BuildingKind> building, int moreTiles)
    {
        Painting painting = reading.PaintingOf(building);
        if (moreTiles == 0 || PaintOfNew(reading, building) is not { } recipe) return painting;
        return painting with { Tiles = painting.Tiles.SetItems(Enumerable.Range(reading.Tiles(building), moreTiles).Select(number => KeyValuePair.Create(number, recipe))) };
    }

    /// <summary>The building's own paint, or by the player's hand.</summary>
    private static void PutOn(Change change, Key<BuildingKind> building, int tile, Key<Recipe>? recipe)
    {
        Set(change, building, painting => painting with { Tiles = recipe is { } painted ? painting.Tiles.SetItem(tile, painted) : painting.Tiles.Remove(tile) });
        change.Tell(new TilePainted(building, tile, recipe));
    }

    /// <summary>What a building that paints by itself has chosen this week.</summary>
    internal static void PutPaint(this Change change, Key<BuildingKind> building, TilePlan plan)
    {
        Painting painting = change.Now.PaintingOf(building);
        foreach (TileWeek tile in plan.Tiles)
            if ((painting.Tiles.TryGetValue(tile.Number, out Key<Recipe> before) ? before : (Key<Recipe>?)null) != tile.Recipe) PutOn(change, building, tile.Number, tile.Recipe);
    }

    /// <summary>The first tiles take in turn what the building can make from the start, each in its first way.</summary>
    private static Painting AsBuilt(Reading reading, Key<BuildingKind> building)
    {
        Recipe[] first = FromStart(reading, building);
        int tiles = first.Length == 0 || !reading.Def(building).HasTiles ? 0 : reading.The<FortNumbers>().Tiles.FromStart;
        return new(Enumerable.Range(0, tiles).ToImmutableSortedDictionary(number => number, number => first[number % first.Length].Key), IsAuto: false, Never: [], ImmutableSortedDictionary<Holding, Limits>.Empty);
    }

    private static Recipe[] FromStart(Reading reading, Key<BuildingKind> building) => reading.Def(building).Can.OfType<MakesGoods>().Any(makes => makes.StartsEmpty) ? [] :
        [.. reading.At(ByBuilding, building).Where(recipe => recipe.UnlockedBy is null).DistinctBy(recipe => recipe.Makes)];

    private static void Set(Change change, Key<BuildingKind> building, Func<Painting, Painting> to) => change.Put(WorkState.Paintings, building, to(change.Now.PaintingOf(building)));

    private static void Limit(Change change, Key<BuildingKind> building, Holding what, Func<Limits, Limits> to) =>
        Set(change, building, painting => painting with { Limits = to(painting.LimitsOf(what)) is var limits && limits == Limits.None ? painting.Limits.Remove(what) : painting.Limits.SetItem(what, limits) });

    private static Refusal? WhyNotPaint(Reading reading, Paint paint)
    {
        if (paint.Tile < 0 || paint.Tile >= reading.Tiles(paint.Building)) return Refusal.Because("work/no-such-tile");
        if (reading.PaintingOf(paint.Building).IsAuto) return Refusal.Because("work/paints-by-itself");
        if (paint.Recipe is not { } key) return null;
        return reading.Def(key) is var recipe && recipe.Building == paint.Building && reading.IsUnlocked(recipe) ? null : CantMake(reading, recipe.Makes);
    }

    private static Refusal? WhyNotAuto(Reading reading, Key<BuildingKind> building, int step)
    {
        if (reading.Standing(building) is not { } standing) return Refusal.Because("fort/not-built");
        return standing.AutoLevel < step ? Refusal.Because("work/auto-not-bought") : null;
    }

    private static Refusal? WhyNotLimit(Reading reading, Key<BuildingKind> building, Holding what, Amount limit)
    {
        if (reading.Standing(building) is null) return Refusal.Because("fort/not-built");
        if (!reading.Unlocked(building).Any(recipe => recipe.Makes == what)) return CantMake(reading, what);
        return limit < Amount.Zero ? Refusal.Because("work/less-than-nothing") : null;
    }

    private static Refusal CantMake(Reading reading, Holding what) => Refusal.Because("work/cant-make", ("good", reading.NameOf(what)));
}
