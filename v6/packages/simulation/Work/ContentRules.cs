using Misfits.Core;
using Misfits.Fort;
using Misfits.Stock;

namespace Misfits.Work;

/// <summary>What must be true of recipes, beyond their form.</summary>
internal static class ContentRules
{
    public static void Add(Registry to)
    {
        to.Check<Recipe>(OfRecipe);
        to.Check<UpgradeKind>((reading, upgrade) =>
            upgrade.Group == UpgradeGroup.Makes && !reading.Defs<Recipe>().Any(recipe => recipe.UnlockedBy == upgrade.Key) ? ["no recipe comes with it."] : []);
        to.Check<BuildingKind>((reading, building) =>
            building.Can.OfType<MakesGoods>().Any() && !reading.Defs<Recipe>().Any(recipe => recipe.Building == building.Key && recipe.UnlockedBy is null) ? ["it can make nothing when it is built."] : []);
    }

    private static IEnumerable<string> OfRecipe(Reading reading, Recipe recipe)
    {
        if (!reading.Def(recipe.Building).Can.OfType<MakesGoods>().Any()) yield return $"{recipe.Building} makes no goods.";
        if (reading.KindOf(recipe.Makes) is null) yield return $"there can be no amount of {recipe.Makes}.";
        if (recipe.Takes.Count != recipe.From.Count) yield return $"it is made of {recipe.From.Count} goods and takes {recipe.Takes.Count}.";
        if (recipe.Work <= Share.None) yield return "it takes no work.";
        if (recipe.UnlockedBy is { } by && reading.Def(by) is var upgrade && (upgrade.Group != UpgradeGroup.Makes || upgrade.Building != recipe.Building || upgrade.Good is not { } good || Holdings.Of(good) != recipe.Makes))
            yield return $"{by} unlocks something else.";
        if (reading.Defs<Recipe>().Any(other => other != recipe && other.Building == recipe.Building && other.Makes == recipe.Makes && other.Order == recipe.Order)) yield return "another recipe has the same turn.";
    }
}
