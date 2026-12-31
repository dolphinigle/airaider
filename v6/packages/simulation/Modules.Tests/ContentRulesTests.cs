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
    public void AMistakeIsFoundInItsRow(string file, string row, string right, string wrong, string says)
    {
        Seq<Fault> faults = ContentCheck.Of(With($"{file}.json", $"\"key\": \"{row}\"", right, wrong), GameModules.All());
        Assert.Contains(faults, fault => fault.File == $"{file}.json" && fault.What.Contains(says, StringComparison.Ordinal));
    }

    [Theory]
    [InlineData("\"wood\": 368", "\"wool-sock\": 368", "which is neither gold, prestige nor a good.")]
    [InlineData("\"wood\": 368", "\"wood\": 0", "it costs 0.00 wood.")]
    public void APriceNobodyCanPayIsFound(string right, string wrong, string says) =>
        Assert.Contains(ContentCheck.Of(With(ContentFiles.Balance, "\"fort/buildings/farm\"", right, wrong), GameModules.All()), fault => fault.Row == "farm" && fault.What.Contains(says, StringComparison.Ordinal));

    /// <summary>The line of one row, changed.</summary>
    private static ContentFiles With(string file, string row, string right, string wrong)
    {
        string[] lines = Encoding.UTF8.GetString(Right.Base[file].Span).Split('\n');
        int at = Array.FindIndex(lines, line => line.Contains(row, StringComparison.Ordinal));
        Assert.True(at >= 0, $"{row} is not in {file}.");
        Assert.Contains(right, lines[at]);
        lines[at] = lines[at].Replace(right, wrong);
        return Right with { Base = new Dictionary<string, ReadOnlyMemory<byte>>(Right.Base) { [file] = Encoding.UTF8.GetBytes(string.Join('\n', lines)) } };
    }

    private static string Folder()
    {
        DirectoryInfo? here = new(AppContext.BaseDirectory);
        while (here is not null && !File.Exists(Path.Combine(here.FullName, "Misfits.sln"))) here = here.Parent;
        return Path.Combine(here!.FullName, "content");
    }
}
