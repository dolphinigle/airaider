using Misfits.Game.Kit;
using Misfits.Game.Playback;
using Misfits.Views;

namespace Misfits.Game.Paper.Year;

/// <summary>Which woodcut stands for what in the chronicle.</summary>
internal static class YearSigns
{
    private const string Gold = "company-numbers/gold";

    /// <summary>What a quest brought home: an amount where it has one, else its stars.</summary>
    public static IEnumerable<PaperLine> PaidBy(ToldStory.OfQuest quest)
    {
        if (quest.Gold > Core.Amount.Zero) yield return new(Gold, Numbers.Rounded(quest.Gold), null, Colours.Ink);
        foreach (LootView loot in quest.Loot.AsEnumerable()) yield return new(LootSigns.Of(loot), loot.HowMuch is { } many ? Numbers.Rounded(many) : loot.Star is { } star ? star.ToString() : "", null, Colours.Ink);
    }
}
