using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.Paper.Old;
using Misfits.Views;

namespace Misfits.Game.Paper.Calendar;

/// <summary>A week of the calendar: its number, and the picture of what was, or the sign of what is to come.</summary>
internal sealed partial class WeekCell : Control
{
    private const float Number = 48, Corner = 8, PlateHigh = 40, Rim = .74f;

    public WeekCell(KitTools kit, PaperOfWeekView week, bool isNow, Action<int> opens, Vector2 size)
    {
        (Size, MouseFilter) = (size, MouseFilterEnum.Ignore);
        Snapshot? was = week.Week is { } paper ? new(kit, week, isNow, () => opens(paper), size) : null;
        if (was is not null) AddChild(was);
        else if (week.Brings is { } brings) Bring(kit, brings, size);
        PrintedBox disc = new("disc", Number) { Position = new(Corner, Corner), Size = new(Number, Number) };
        disc.AddChild(new Words(Numbers.Rounded(Amount.Of(week.OfYear)), TextSize.Plain, Weight.Heavy) { Align = HorizontalAlignment.Center, GivesWay = true, Size = new(Number, Number) });
        AddChild(disc);
        if (!isNow || was is null) return;
        Vector2 now = new(112, 38);
        PrintedBox pennant = new("pennant", now.Y) { CustomMinimumSize = Vector2.Zero, Size = now, Position = new(was.Position.X + was.Size.X - now.X + Number / 3, was.Position.Y - Corner) };
        pennant.AddChild(new Words(kit, Line.Of("calendar/now"), TextSize.Plain, Weight.Heavy) { Ink = Colours.OnDark, Align = HorizontalAlignment.Center, Size = now });
        AddChild(pennant);
    }

    private void Bring(KitTools kit, ComingView brings, Vector2 size)
    {
        float round = size.Y - PlateHigh - 3 * Corner, wide = size.X - 2 * Number;
        PrintedBox rim = new("medallion", round) { Size = new(round, round), Position = new((size.X - round) / 2, 2 * Corner) };
        float inside = round * Rim;
        rim.AddChild(new SignDisc(kit, PaperSigns.Of(brings.What), brings.Says, inside) { Position = Vector2.One * (round - inside) / 2 });
        AddChild(rim);
        NinePatchRect plate = new() { Texture = Printed.Of("plate"), PatchMarginLeft = 60, PatchMarginRight = 60, PatchMarginTop = 40, PatchMarginBottom = 40, MouseFilter = MouseFilterEnum.Ignore, TextureFilter = TextureFilterEnum.LinearWithMipmaps };
        float scale = PlateHigh / plate.Texture.GetHeight();
        (plate.Scale, plate.Size) = (new(scale, scale), new Vector2(wide, PlateHigh) / scale);
        Vector2 at = new((size.X - wide) / 2, size.Y - PlateHigh - Corner / 2);
        plate.Position = at;
        AddChild(plate);
        AddChild(new Words(kit, brings.Says, TextSize.Small, Weight.Heavy) { Ink = Colours.OnDark, Align = HorizontalAlignment.Center, GivesWay = true, Position = at + new Vector2(14, 0), Size = new(wide - 28, PlateHigh) });
    }
}

/// <summary>The picture of a week that has been, pinned up a little askew. This week's is framed in gold. A press opens its paper.</summary>
internal sealed partial class Snapshot : Pressable
{
    private const float Shape = 1.45f, Around = 14, Border = 7, Most = 2.4f;
    private readonly bool _isNow;
    private readonly PictureBox _picture;

    public Snapshot(KitTools kit, PaperOfWeekView week, bool isNow, Action opens, Vector2 room) : base(kit, opens)
    {
        _isNow = isNow;
        float high = room.Y - 2 * Around;
        Size = new Vector2(high * Shape, high).Round();
        Position = ((room - Size) / 2 + new Vector2(Around, 0)).Round();
        PivotOffset = Size / 2;
        // Each a little otherwise, and always the same way.
        if (!isNow) RotationDegrees = Most * MathF.Sin(week.OfYear * 2.4f);
        AddChild(_picture = new(kit, PaperInSlot.PictureOf(kit, week), fills: true) { Position = new(Border, Border), Size = Size - 2 * new Vector2(Border, Border) });
    }

    protected override string PressSound => "confirm";

    public override void _Draw()
    {
        Rect2 whole = new(Vector2.Zero, Size);
        DrawRect(new(new(3, 5), Size), Colours.Ink with { A = .35f });
        DrawRect(whole, State == PressState.Under ? Colours.PickedCard : Colours.Card);
        if (_isNow) DrawRect(whole.Grow(1), Colours.Picked, false, 2 * Border, true);
        DrawRect(whole.Grow(_isNow ? Border + 1 : 0), Colours.Ink, false, 2, true);
        DrawFocus(whole);
    }
}
