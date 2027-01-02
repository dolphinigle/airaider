using Godot;
using Misfits.Core;
using Misfits.Game.Battle;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Items;
using Misfits.Views;

namespace Misfits.Game.Playback;

/// <summary>Something won, or to be won: its picture on a card in the colour of its rarity, its name, and how much there is of it.</summary>
internal sealed partial class LootCard : Control
{
    public static readonly Vector2 Large = new(250, 318), Small = new(150, 190);
    /// <summary>From the largest to the smallest.</summary>
    public static readonly Vector2[] Sizes = [Large, new(200, 254), Small];
    private const float Rim = 5;
    private readonly StyleBoxFlat _paper;

    public LootCard(KitTools kit, LootView loot, Vector2 size)
    {
        (Size, CustomMinimumSize, PivotOffset, MouseFilter) = (size, size, size / 2, MouseFilterEnum.Ignore);
        _paper = new() { BgColor = Colours.Card, BorderColor = loot.Rarity is { } rarity ? Colours.Rarity(LootSigns.StarsOf(rarity)) : Colours.Gilt, AntiAliasing = true, ShadowColor = Colours.Shadow, ShadowSize = 10 };
        _paper.SetBorderWidthAll((int)Rim);
        _paper.SetCornerRadiusAll(14);
        bool isLarge = size.X > 200;
        float side = size.X * .62f, high = isLarge ? 62 : 48;
        AddChild(new Icon(kit, LootSigns.Of(loot), null) { CustomMinimumSize = Vector2.Zero, Position = new((size.X - side) / 2, size.Y * .1f), Size = new(side, side) });
        string name = kit.Book.Say(loot.Name);
        AddChild(new Words(name, isLarge ? TextSize.Plain : TextSize.Small, Weight.Bold) { Align = HorizontalAlignment.Center, Wraps = true, Position = new(12, size.Y - high * 1.75f), Size = new(size.X - 24, high) });
        if (loot.HowMuch is { } amount)
            AddChild(new Words(Numbers.Change(amount), isLarge ? TextSize.Heading : TextSize.Strong, Weight.Heavy) { Align = HorizontalAlignment.Center, Position = new(12, size.Y - high * .85f), Size = new(size.X - 24, high * .75f) });
        else if (loot.Star is { } star)
            AddChild(new StarRow(star) { IsCentred = true, Position = new(12, size.Y - high * .82f), Size = new(size.X - 24, high * .6f) });
    }

    /// <summary>0: not there yet, 1: it lies there.</summary>
    public float In { set => (Scale, Modulate) = (Vector2.One * (.6f + .4f * Curves.Springs(value)), new(1, 1, 1, Math.Min(1, value * 2))); }

    /// <summary>It is lost: grey, and askew.</summary>
    public bool IsLost { set => (Material, Rotation) = (value ? Colours.Locked : null, value ? -.07f : 0); }

    public override void _Draw() => DrawStyleBox(_paper, new(Vector2.Zero, Size));
}

/// <summary>Which woodcut stands for a piece of loot.</summary>
internal static class LootSigns
{
    // The woodcuts are older than the last names of the items.
    private static readonly Dictionary<string, string> Renamed = new()
    {
        ["add-craft-skill"] = "add-a-craft-skill",
        ["add-fighting-skill"] = "add-a-fighting-skill",
        ["attribute-trade"] = "trade-attributes",
        ["book-of-any-skill"] = "skill-training",
        ["book-of-random-skill"] = "random-skill-training",
        ["book-of-skill"] = "skill-training",
        ["forget-skill"] = "remove-a-skill",
        ["raise-any-skill"] = "raise-a-random-skill",
        ["raise-main-skill"] = "raise-the-best-skill",
        ["raise-skill"] = "raise-a-random-skill",
        ["risky-star"] = "risky-star-raise",
        ["star-raise"] = "raise-a-star",
    };

    public static string Of(LootView loot) => loot.Kind switch
    {
        LootKind.Gold => "company-numbers/gold",
        LootKind.Goods => "goods/" + loot.Key,
        LootKind.Item => "prizes-and-items/" + Renamed.GetValueOrDefault(loot.Key, loot.Key),
        LootKind.Relic => "menus-and-layers/relics",
        LootKind.Chest => "prizes-and-items/lootbox",
        LootKind.Recruit => "prizes-and-items/recruit",
        _ => "prizes-and-items/captive",
    };

    /// <summary>Which of the five colours: "epic-plus" has epic's.</summary>
    public static int StarsOf(Key<Rarity> rarity) => rarity.Name.Split('-')[0] switch { "common" => 1, "uncommon" => 2, "rare" => 3, "epic" => 4, _ => 5 };
}
