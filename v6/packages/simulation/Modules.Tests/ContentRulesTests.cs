using System.Text;
using Misfits.Content;
using Misfits.Core;
using Xunit;

namespace Misfits.Modules.Tests;

/// <summary>The game's own content with one mistake in it: each rule finds its own.</summary>
public sealed class ContentRulesTests
{
    private static readonly ContentFiles Right = ContentFolder.Read(Folder());

    [Theory]
    // Units
    [InlineData("units/traits", "brave", "\"opposite\": \"craven\"", "\"opposite\": \"kind\"", "its opposite kind has another one.")]
    [InlineData("units/bodies", "beefy", "\"ofMan\"", "\"about\"", "about")]
    [InlineData("units/attack/moves", "cleave", "\"reach\": \"front-and-next\"", "\"reach\": \"front\"", "\"hitOnNext\" is for a move")]
    [InlineData("units/attack/styles", "melee/polearm", "\"class\": \"melee\"", "\"class\": \"cooking\"", "cooking is not for fighting.")]
    // Fort
    [InlineData("fort/buildings", "smithy", "\"needs\": [[\"mine\"]]", "\"needs\": [[\"smithy\"]]", "nobody can ever build it")]
    [InlineData("fort/buildings", "infirmary", "\"name\": \"patient\"", "\"name\": \"doctor\"", "two of its jobs have the same name.")]
    [InlineData("fort/buildings", "war-room", "\"fromTiers\": [{\"tier\": 2", "\"fromTiers\": [{\"tier\": 7", "it never reaches tier 7")]
    [InlineData("fort/upgrades", "farm/grain", "\"good\": \"grain\"", "\"good\": null", "it says no good.")]
    [InlineData("fort/upgrades", "farm/grain", "\"tier\": 1", "\"tier\": 5", "farm never reaches one of its tiers.")]
    [InlineData("fort/upgrades", "farm/seat-farmer", "\"copies\": 4", "\"copies\": 3", "it has 4 prices for 3.")]
    [InlineData("fort/upgrades", "farm/seat-farmer", "\"job\": \"farmer\"", "\"job\": \"cook\"", "a seat says at which job of farm")]
    [InlineData("fort/upgrades", "farm/supplies-4", "\"after\": \"farm/supplies-3\"", "\"after\": \"mine/supplies-3\"", "mine/supplies-3 is of another building.")]
    // Needs
    [InlineData("needs/needs", "food", "\"whose\": \"merc\"", "\"whose\": \"captive\"", "only mercs and thralls have needs.")]
    [InlineData("needs/items", "food/bread", "\"tier\": 3", "\"tier\": 2", "is of another tier")]
    [InlineData("needs/comforts", "rugs", "\"key\": \"rugs\"", "\"key\": \"carpets\"", "there is no stock/goods/carpets")]
    // Work
    [InlineData("work/recipes", "alchemy-lab/bombs", "\"building\": \"alchemy-lab\"", "\"building\": \"market\"", "market makes no goods.")]
    [InlineData("work/recipes", "alchemy-lab/bombs", "\"unlockedBy\": \"alchemy-lab/bombs\"", "\"unlockedBy\": \"alchemy-lab/acid\"", "alchemy-lab/acid unlocks something else.")]
    [InlineData("work/recipes", "alchemy-lab/bombs", "\"from\": [\"pottery\", ", "\"from\": [", "it is made of 2 goods and takes 3.")]
    [InlineData("work/recipes", "alchemy-lab/acid/mushrooms", "\"order\": 2", "\"order\": 1", "another recipe has the same turn.")]
    [InlineData("fort/buildings", "market", "{\"SellsGoods\": {}}", "{\"MakesGoods\": {}}", "it can make nothing when it is built.")]
    // Items
    [InlineData("items/items", "attribute-trade", "\"stars\": []", "\"stars\": [1, 2]", "it comes in 2 stars and has 1 worths.")]
    [InlineData("items/battle-items", "blinding-smoke", "\"goods\": [\"dark-essence\", \"bombs\"]", "\"goods\": []", "it takes no goods.")]
    [InlineData("items/battle-items", "blinding-smoke", "\"onlyFor\": \"ranged\"", "\"onlyFor\": \"cooking\"", "cooking is not for fighting.")]
    [InlineData("items/battle-items", "blinding-smoke", "\"tier\": 4", "\"tier\": 3", "is of another tier")]
    [InlineData("fort/upgrades", "arsenal/t5", "\"needsBlueprint\": true", "\"needsBlueprint\": false", "no battle item comes with it.")]
    // Relics
    [InlineData("relics/relics", "alchemy-2-1", "\"star\": 2", "\"star\": 1", "relics have 2 to 5 whole stars.")]
    // Captives
    [InlineData("captives/recovery", "level-5", "\"teacherLevel\": 5", "\"teacherLevel\": 4", "two rows have the same level.")]
    [InlineData("captives/recovery", "level-21", "\"teacherLevel\": 21", "\"teacherLevel\": 23", "the level below is missing.")]
    [InlineData("captives/recovery", "level-21", "\"weeks\": [1, ", "\"weeks\": [0, ", "it needs whole weeks for each of the nine stars.")]
    [InlineData("captives/traits", "brave/merc", "\"becomes\": \"merc\"", "\"becomes\": \"captive\"", "captives become mercs or thralls.")]
    [InlineData("captives/traits", "brave/merc", "\"trait\": \"brave\"", "\"trait\": \"calm\"", "another row says what calm does.")]
    // Relations
    [InlineData("relations/traits", "chaste", "\"trait\": \"chaste\"", "\"trait\": \"calm\"", "another row says what calm does.")]
    public void AMistakeIsFoundInItsRow(string file, string row, string right, string wrong, string says)
    {
        string path = Right.Base.Keys.Single(one => Path.ChangeExtension(one, null) == file);
        Seq<Fault> faults = ContentCheck.Of(With(path, $"\"key\": \"{row}\"", right, wrong), GameModules.All());
        Assert.Contains(faults, fault => fault.File == path && fault.What.Contains(says, StringComparison.Ordinal));
    }

    [Theory]
    [InlineData("\"wood\": 368", "\"wool-sock\": 368", "which is neither gold, prestige nor a good.")]
    [InlineData("\"wood\": 368", "\"wood\": 0", "it costs 0.00 wood.")]
    public void APriceNobodyCanPayIsFound(string right, string wrong, string says) =>
        Assert.Contains(ContentCheck.Of(With(ContentFiles.Balance, "\"fort/buildings/farm\"", right, wrong), GameModules.All()), fault => fault.Row == "farm" && fault.What.Contains(says, StringComparison.Ordinal));

    [Theory]
    [InlineData("work/recipes.json", "\"unlockedBy\": \"alchemy-lab/bombs\"", "\"unlockedBy\": null", "alchemy-lab/bombs", "no recipe comes with it.")]
    [InlineData("relics/relics.jsonl", "\"effect\": \"alchemy\", \"star\": 2", "\"effect\": \"alchemy\", \"star\": 3", "alchemy", "there is no relic for it at 2 stars.")]
    public void WhatIsMissingIsSaidWhereItIsMissed(string file, string right, string wrong, string row, string says)
    {
        string before = Encoding.UTF8.GetString(Right.Base[file].Span);
        Assert.Contains(right, before);
        Assert.Contains(ContentCheck.Of(With(file, before.Replace(right, wrong)), GameModules.All()), fault => fault.Row == row && fault.What == says);
    }

    /// <summary>The line of one row, changed.</summary>
    private static ContentFiles With(string file, string row, string right, string wrong)
    {
        string[] lines = Encoding.UTF8.GetString(Right.Base[file].Span).Split('\n');
        int at = Array.FindIndex(lines, line => line.Contains(row, StringComparison.Ordinal));
        Assert.True(at >= 0, $"{row} is not in {file}.");
        Assert.Contains(right, lines[at]);
        lines[at] = lines[at].Replace(right, wrong);
        return With(file, string.Join('\n', lines));
    }

    private static ContentFiles With(string file, string text) =>
        Right with { Base = new Dictionary<string, ReadOnlyMemory<byte>>(Right.Base) { [file] = Encoding.UTF8.GetBytes(text) } };

    private static string Folder()
    {
        DirectoryInfo? here = new(AppContext.BaseDirectory);
        while (here is not null && !File.Exists(Path.Combine(here.FullName, "Misfits.sln"))) here = here.Parent;
        return Path.Combine(here!.FullName, "content");
    }
}
