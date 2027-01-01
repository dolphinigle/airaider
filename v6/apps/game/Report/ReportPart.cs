using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;

namespace Misfits.Game.Report;

/// <summary>A part of the report. What is in it has its place from the beginning: a week that is over doesn't change.</summary>
internal abstract partial class ReportPart : Control
{
    protected ReportPart(KitTools kit) => (Kit, MouseFilter) = (kit, MouseFilterEnum.Ignore);

    protected KitTools Kit { get; }

    protected TPiece Put<TPiece>(TPiece piece, float x, float y, float wide, float high) where TPiece : Control
    {
        piece.CustomMinimumSize = Vector2.Zero;
        (piece.Position, piece.Size) = (new(x, y), new(wide, high));
        AddChild(piece);
        return piece;
    }

    protected void Write(string text, TextSize size, Rect2 where, HorizontalAlignment align = HorizontalAlignment.Left, Color? ink = null, Weight weight = Weight.Heavy) =>
        Put(new Words(text, size, weight) { Align = align, GivesWay = true, Ink = ink ?? Colours.Ink }, where.Position.X, where.Position.Y, where.Size.X, where.Size.Y);

    /// <param name="name">What it says under the pointer.</param>
    protected void Sign(string icon, Line? name, float x, float y, float side) => Put(new Icon(Kit, icon, name), x, y, side, side);

    /// <summary>So much more or less than the week before, its right end at this place.</summary>
    protected void Change(Amount change, TextSize size, float right, float y, float high, bool isMoreGood = true)
    {
        if (change == Amount.Zero) return;
        ChangeMark mark = new(change, size, isMoreGood);
        Put(mark, right - mark.Wide, y, mark.Wide, high);
    }

    protected static Share PartOf(Amount of, Amount whole) => whole <= Amount.Zero || of <= Amount.Zero ? Share.None : of >= whole ? Share.All : (of / whole).AsShare();

    /// <summary>"38.3 /45": how much there is, large, and how much is needed.</summary>
    /// <returns>Where it ends.</returns>
    protected float OutOf(Amount held, Amount? needed, TextSize size, TextSize small, float x, float y, float high, Color? ink = null)
    {
        string has = Numbers.Rounded(held);
        float wide = Words.WidthOf(has, size, Weight.Heavy);
        Write(has, size, new(x, y, wide, high), ink: ink);
        if (needed is not { } of) return x + wide;
        string lacks = "/" + Numbers.Rounded(of);
        float rest = Words.WidthOf(lacks, small, Weight.Heavy), down = ((int)size - (int)small) * .3f;
        Write(lacks, small, new(x + wide + 5, y + down, rest, high));
        return x + wide + 5 + rest;
    }
}

/// <summary>An arrow up or down, and by how much.</summary>
internal sealed partial class ChangeMark : Control
{
    private const float ArrowShare = .62f, Near = 5;
    private readonly string _much;
    private readonly TextSize _size;
    private readonly bool _isUp;
    private readonly Color _ink;

    public ChangeMark(Amount change, TextSize size, bool isMoreGood = true)
    {
        _isUp = change > Amount.Zero;
        (_much, _size, MouseFilter) = (Numbers.Rounded(_isUp ? change : Amount.Zero - change), size, MouseFilterEnum.Ignore);
        _ink = _isUp == isMoreGood ? Colours.Good : Colours.Bad;
        AddChild(new Words(_much, size, Weight.Heavy) { Ink = _ink, Position = new(Arrow + Near, 0) });
    }

    public float Wide => Arrow + Near + Words.WidthOf(_much, _size, Weight.Heavy);
    private float Arrow => (int)_size * ArrowShare;

    /// <summary>Whoever is given a size before they are on the screen isn't told of it.</summary>
    public override void _Ready() => GetChild<Words>(0).Size = new(Size.X - Arrow - Near, Size.Y);

    public override void _Draw() => Arrows.Draw(this, new(0, (Size.Y - Arrow * 1.15f) / 2, Arrow, Arrow * 1.15f), _isUp ? Vector2.Up : Vector2.Down, _ink);
}

internal static class Arrows
{
    private const float Head = .54f, Stem = .42f, Edge = 1.6f;

    /// <param name="to">The side it points to.</param>
    public static void Draw(CanvasItem on, Rect2 where, Vector2 to, Color ink)
    {
        Vector2 across = new(-to.Y, to.X), middle = where.GetCenter(), half = where.Size / 2;
        float along = Math.Abs(to.Dot(half)), wide = Math.Abs(across.Dot(half)), neck = along - 2 * along * Head;
        Vector2[] shape = [At(along, 0), At(neck, wide), At(neck, wide * Stem), At(-along, wide * Stem), At(-along, -wide * Stem), At(neck, -wide * Stem), At(neck, -wide)];
        on.DrawColoredPolygon(shape, ink);
        on.DrawPolyline([.. shape, shape[0]], Colours.Ink, Edge, true);

        Vector2 At(float forward, float aside) => middle + to * forward + across * aside;
    }
}

/// <summary>"This for that": a small arrow to the right.</summary>
internal sealed partial class GivesArrow : Control
{
    public GivesArrow() => MouseFilter = MouseFilterEnum.Ignore;
    public override void _Draw() => Arrows.Draw(this, new(Vector2.Zero, Size), Vector2.Right, Colours.Gilt);
}

/// <summary>The last weeks as one line, this one marked at its end.</summary>
internal sealed partial class WeekGraph : Control
{
    private const float Side = 8, Top = 14, Bottom = 12, Line = 4, Dot = 5, Last = 8;
    private readonly float[] _weeks;
    private readonly Color _ink;

    public WeekGraph(Seq<Amount> weeks, Color ink) => (_weeks, _ink, MouseFilter) = ([.. weeks.Select(week => (float)week.Hundredths)], ink, MouseFilterEnum.Ignore);

    public override void _Draw()
    {
        if (_weeks.Length < 2) return;
        float least = _weeks.Min(), most = Math.Max(_weeks.Max(), least + 1);
        Vector2[] line = [.. _weeks.Select((week, i) => new Vector2(Side + i * (Size.X - 2 * Side) / (_weeks.Length - 1), Size.Y - Bottom - (week - least) / (most - least) * (Size.Y - Bottom - Top)))];
        DrawColoredPolygon([new(line[0].X, Size.Y), .. line, new(line[^1].X, Size.Y)], _ink with { A = .2f });
        DrawPolyline(line, _ink, Line, true);
        foreach (Vector2 week in line[..^1]) DrawCircle(week, Dot, _ink, antialiased: true);
        DrawCircle(line[^1], Last, _ink, antialiased: true);
        DrawCircle(line[^1], Last - 3, Colours.Card, antialiased: true);
    }
}

/// <summary>A few letters on a plate of their own: "Lv 8", "MVP".</summary>
internal sealed partial class Tag : Control
{
    private const float Side = 8;
    private readonly StyleBoxFlat _plate;

    public Tag(string says, Color ground, Color ink)
    {
        _plate = new() { BgColor = ground, BorderColor = Colours.Ink, AntiAliasing = true };
        _plate.SetCornerRadiusAll(6);
        _plate.SetBorderWidthAll(2);
        (Size, MouseFilter) = (new(Words.WidthOf(says, TextSize.Small, Weight.Heavy) + 2 * Side, 28), MouseFilterEnum.Ignore);
        AddChild(new Words(says, TextSize.Small, Weight.Heavy) { Ink = ink, Align = HorizontalAlignment.Center, Size = Size });
    }

    public override void _Draw() => DrawStyleBox(_plate, new(Vector2.Zero, Size));
}
