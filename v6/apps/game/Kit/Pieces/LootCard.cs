using Godot;
using Misfits.Core;
using Misfits.Game.Battle;
using Misfits.Game.People;

namespace Misfits.Game.Kit.Pieces;

/// <summary>What stands on a loot card. Whoever gives it says how it looks; the card itself knows neither quests nor goals.</summary>
/// <param name="Sign">The name of its picture.</param>
/// <param name="Rim">The colour of its rarity, or gold for what has none.</param>
/// <param name="HowMuch">None: it is one thing, and its stars stand there if it has any.</param>
internal sealed record Gain(string Sign, Line Name, Color Rim, Amount? HowMuch, Star? Star);

/// <summary>Whatever the player gets or can get, everywhere (D-1103 point 4604): its picture on a card with the rim of its rarity, its name, and how much there is of it.</summary>
internal sealed partial class LootCard : Control
{
    public static readonly Vector2 Large = new(250, 318), Small = new(150, 190);
    /// <summary>From the largest to the smallest.</summary>
    public static readonly Vector2[] Sizes = [Large, new(200, 254), Small];
    private const float Rim = 5, NamedFrom = 110;
    private readonly StyleBoxFlat _paper;

    /// <param name="size">Too small for its name, it has only its picture and how much; whoever shows it says the name under the pointer.</param>
    public LootCard(KitTools kit, Gain gain, Vector2 size)
    {
        (Size, CustomMinimumSize, PivotOffset, MouseFilter) = (size, size, size / 2, MouseFilterEnum.Ignore);
        _paper = new() { BgColor = Colours.Card, BorderColor = gain.Rim, AntiAliasing = true, ShadowColor = Colours.Shadow, ShadowSize = 10 };
        _paper.SetBorderWidthAll((int)Rim);
        _paper.SetCornerRadiusAll(14);
        bool isLarge = size.X > 200, isNamed = size.X >= NamedFrom;
        // From the foot up: how much, room for a name of two lines or as many as it has, and the picture in what is left.
        float high = isLarge ? 62 : isNamed ? 48 : 40, foot = gain.HowMuch is null && gain.Star is null ? Rim + 5 : high * .85f;
        Words name = new(kit, gain.Name, isLarge ? TextSize.Plain : TextSize.Small, Weight.Bold) { Align = HorizontalAlignment.Center, Wraps = true };
        float says = isNamed ? Math.Max(high, name.HighAt(size.X - 24)) : 0, room = size.Y - foot - says - Rim - 4, side = Math.Min(size.X * (isNamed ? .62f : .8f), room - 4);
        AddChild(new PictureBox(kit, gain.Sign) { Position = new((size.X - side) / 2, Rim + 4 + (room - side) / 2), Size = new(side, side) });
        (name.Position, name.Size) = (new(12, size.Y - foot - says), new(size.X - 24, says));
        if (isNamed) AddChild(name);
        else name.Free();
        if (gain.HowMuch is { } amount)
            AddChild(new Words(Numbers.Change(amount), isLarge ? TextSize.Heading : isNamed ? TextSize.Strong : TextSize.Plain, Weight.Heavy) { Align = HorizontalAlignment.Center, Position = new(12, size.Y - high * .85f), Size = new(size.X - 24, high * .75f) });
        else if (gain.Star is { } star)
            AddChild(new StarRow(star) { IsCentred = true, Position = new(12, size.Y - high * .82f), Size = new(size.X - 24, high * .6f) });
    }

    /// <summary>0: not there yet, 1: it lies there.</summary>
    public float In { set => (Scale, Modulate) = (Vector2.One * (.6f + .4f * Curves.Springs(value)), new(1, 1, 1, Math.Min(1, value * 2))); }

    /// <summary>It is lost: grey, and askew.</summary>
    public bool IsLost { set => (Material, Rotation) = (value ? Colours.Locked : null, value ? -.07f : 0); }

    public override void _Draw() => DrawStyleBox(_paper, new(Vector2.Zero, Size));
}
