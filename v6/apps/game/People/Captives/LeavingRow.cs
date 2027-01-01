using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.People.Captives;

/// <summary>Along the foot of the captive list: whom the week's end takes away, face by face, and the gold for them.</summary>
internal sealed partial class LeavingRow : Control
{
    private const float Head = 32, Inside = 9, Gap = 8, GoldWide = 170;
    private readonly KitTools _kit;
    private CaptivesView? _of;

    public LeavingRow(KitTools kit)
    {
        (_kit, MouseFilter) = (kit, MouseFilterEnum.Ignore);
        Resized += () => { if (_of is { } of) Lay(of); };
    }

    public void Show(CaptivesView of)
    {
        if (_of?.Leaving == of.Leaving && _of.Gold == of.Gold) return;
        _of = of;
        Lay(of);
    }

    public override void _Draw() => DrawStyleBox(Sheet.LookOf(SheetKind.Card, null), new(0, Head, Size.X, Size.Y - Head));

    private void Lay(CaptivesView of)
    {
        if (Size.X <= 0) return;
        foreach (Node old in GetChildren()) old.QueueFree();
        Put(new Words(_kit, Line.Of("people/leaving"), TextSize.Plain, Weight.Bold), new(4, 0, Size.X, Head - 2));
        float face = Size.Y - Head - 2 * Inside, top = Head + Inside;
        if (of.Leaving.Count == 0)
        {
            Put(new Words(_kit, Line.Of("people/nobody-leaves"), TextSize.Plain) { Ink = Colours.Faint }, new(16, top, Size.X, face));
            return;
        }
        // All of them: with many they stand closer, one over the other.
        float room = Size.X - GoldWide - 2 * Inside, step = Math.Min(face + Gap, (room - face) / Math.Max(1, of.Leaving.Count - 1));
        for (int i = 0; i < of.Leaving.Count; i++)
            Put(new PictureBox(_kit, $"people/{of.Leaving[i].Look}/face-1", fills: true), new(Inside + i * step, top, face, face));
        if (of.Gold <= Amount.Zero) return;
        Put(Icon.OfPicture(_kit, "icons/" + Signs.Numbers + "gold", Line.Of("people/price"), default), new(Size.X - GoldWide, top + (face - 44) / 2, 44, 44));
        Put(new Words(Numbers.Change(of.Gold), TextSize.Heading, Weight.Heavy) { Ink = Colours.High, GivesWay = true }, new(Size.X - GoldWide + 52, top, GoldWide - 60, face));
    }

    private void Put(Control part, Rect2 where)
    {
        part.CustomMinimumSize = Vector2.Zero;
        AddChild(part);
        (part.Position, part.Size) = (where.Position, where.Size);
    }
}
