using Godot;
using Misfits.Calendar;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Game.Playback;
using Misfits.Items;
using Misfits.Quests;
using Misfits.Views;

namespace Misfits.Game.Board;

/// <summary>A notice's place on the board, with room for its pin and its glow.</summary>
internal sealed partial class NoticeSlot : Control
{
    private const float Above = 14;
    public static readonly float High = NoticeCard.Whole.Y + Above;

    private readonly WordButton _opens;

    /// <param name="opens">Over the picture of the one that is picked.</param>
    public NoticeSlot(NoticeCard card, WordButton opens)
    {
        (Card, _opens, MouseFilter) = (card, opens, MouseFilterEnum.Pass);
        AddChild(card);
        AddChild(opens);
        Resized += () =>
        {
            card.Position = new(MathF.Round((Size.X - card.Size.X) / 2), Above);
            opens.Size = opens.CustomMinimumSize;
            opens.Position = card.Position + new Vector2(MathF.Round((card.Size.X - opens.Size.X) / 2), 122);
        };
    }

    public NoticeCard Card { get; }

    public void Show(QuestNotice notice, Key<Season> season, QuestChance? chance, bool isPlanned, Func<Key<Units.Skill>, Line> nameOf, float sharpness)
    {
        _opens.Visible = isPlanned;
        Card.Show(notice, season, chance, isPlanned, nameOf, sharpness);
    }
}

/// <summary>A coloured plate with something on it.</summary>
internal sealed partial class Plate(Color ground) : Control
{
    public override void _Draw()
    {
        StyleBoxFlat look = new() { BgColor = ground, BorderColor = Colours.Card with { A = .8f }, AntiAliasing = true };
        look.SetBorderWidthAll(2);
        look.SetCornerRadiusAll((int)Math.Min(Size.Y / 2, 17));
        DrawStyleBox(look, new(Vector2.Zero, Size));
    }

    public override void _Ready() => MouseFilter = MouseFilterEnum.Ignore;
}

/// <summary>A place for each of the squad, filled as they are picked.</summary>
internal sealed partial class Seats(int all, int filled) : Control
{
    public override void _Ready() => MouseFilter = MouseFilterEnum.Ignore;

    public override void _Draw()
    {
        StyleBoxFlat look = new() { BgColor = Colours.Plate, AntiAliasing = true };
        look.SetCornerRadiusAll(17);
        DrawStyleBox(look, new(Vector2.Zero, Size));
        for (int seat = 0; seat < all; seat++)
        {
            Vector2 middle = new(19 + seat * 26, Size.Y / 2);
            DrawCircle(middle, 9.5f, seat < filled ? Colours.Lit : Colours.Dark, antialiased: true);
            DrawArc(middle, 9.5f, 0, MathF.Tau, 24, Colours.Gilt, 2.2f, true);
        }
    }
}

/// <summary>Red wax for the chance to win.</summary>
internal sealed partial class WaxSeal : Control
{
    private static readonly Color Wax = new("#a3211c"), Deep = new("#6f120f"), Light = new("#cf4038");

    public override void _Ready() => MouseFilter = MouseFilterEnum.Ignore;

    public override void _Draw()
    {
        Vector2 middle = Size / 2;
        float round = Size.X / 2 - 3;
        Vector2[] edge = [.. Enumerable.Range(0, 48).Select(step => step * MathF.Tau / 48).Select(angle => middle + Vector2.FromAngle(angle) * round * (1 + .045f * MathF.Sin(angle * 7) + .025f * MathF.Sin(angle * 11 + 1)))];
        DrawColoredPolygon([.. edge.Select(point => point + new Vector2(1, 4))], Colours.Shadow);
        DrawColoredPolygon(edge, Wax);
        DrawPolyline([.. edge, edge[0]], Deep, 2, true);
        DrawArc(middle, round * .78f, 0, MathF.Tau, 40, Deep with { A = .7f }, 2.5f, true);
        DrawArc(middle, round * .86f, MathF.PI * 1.05f, MathF.PI * 1.6f, 20, Light, 3, true);
    }
}

/// <summary>Good for us, or bad.</summary>
internal sealed partial class UpOrDown(bool isGood) : Control
{
    public override void _Ready() => MouseFilter = MouseFilterEnum.Ignore;

    public override void _Draw() => DrawColoredPolygon(isGood ? [new(0, Size.Y), new(Size.X / 2, 0), new(Size.X, Size.Y)] : [Vector2.Zero, new(Size.X, 0), new(Size.X / 2, Size.Y)], isGood ? Colours.Good : Colours.Bad);
}

/// <summary>Something to be won, small: its picture in the colour of its rarity, and how much of it or how many stars.</summary>
internal sealed partial class PrizeTile : Control
{
    public const float Wide = 74, High = 84;
    private readonly Color _rim;

    public PrizeTile(KitTools kit, LootView loot)
    {
        (Size, MouseFilter) = (new(Wide, High), MouseFilterEnum.Ignore);
        _rim = loot.Rarity is Key<Rarity> rarity ? Colours.Rarity(LootSigns.StarsOf(rarity)) : Colours.Gilt;
        AddChild(new Icon(kit, LootSigns.Of(loot), loot.Name) { CustomMinimumSize = Vector2.Zero, Position = new(11, 5), Size = new(52, 52) });
        if (loot.HowMuch is { } amount) AddChild(new Words(Numbers.Rounded(amount), TextSize.Small, Weight.Heavy) { Align = HorizontalAlignment.Center, GivesWay = true, Position = new(4, 57), Size = new(Wide - 8, 24) });
        else if (loot.Star is { } star) AddChild(new StarRow(star) { IsCentred = true, Position = new(6, 58), Size = new(Wide - 12, 20) });
    }

    public override void _Draw()
    {
        StyleBoxFlat look = new() { BgColor = Colours.Card, BorderColor = _rim, AntiAliasing = true };
        look.SetBorderWidthAll(4);
        look.SetCornerRadiusAll(8);
        DrawStyleBox(look, new(Vector2.Zero, Size));
    }
}
