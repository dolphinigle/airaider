using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Inside;

/// <summary>Where a sum comes from, a row each: the work, what makes more of it, and other buildings.</summary>
internal sealed partial class SumRows : Control
{
    private const float Gives = 118, Number = 96, Inside = 16, Side = 42;
    private readonly Seq<SumPart> _parts;
    private readonly float _high;

    /// <param name="sign">Of what it is the sum: "control".</param>
    /// <param name="skill">The sign of the work.</param>
    public SumRows(KitTools kit, Seq<SumPart> parts, string sign, string skill, float high)
    {
        (_parts, _high, MouseFilter) = (parts, high, MouseFilterEnum.Ignore);
        Resized += () => Lay(kit, sign, skill, high);
    }

    public static float HighOf(Seq<SumPart> parts, float high) => parts.Count * high + Inside;

    public override void _Draw()
    {
        DrawStyleBox(Sheet.LookOf(SheetKind.Card), new(Vector2.Zero, Size));
        for (int at = 1; at < _parts.Count; at++) DrawLine(new(Inside, Inside / 2 + at * _high), new(Size.X - Inside, Inside / 2 + at * _high), Colours.Low with { A = .35f }, 1.5f);
    }

    private void Lay(KitTools kit, string of, string skill, float high)
    {
        foreach (Node old in GetChildren()) old.QueueFree();
        foreach ((int at, SumPart part) in _parts.Index())
        {
            float y = Inside / 2 + at * high, end = Size.X - Inside;
            string sign = part switch { { Building: { } building } => "buildings/" + building, { Work: not null } => skill, _ => Signs.Numbers + "effectiveness" };
            Put(new Icon(kit, sign, null), new(Inside, y + (high - Side) / 2, Side, Side));
            Put(new Words(kit, part.Name, TextSize.Strong, Weight.Bold) { GivesWay = true }, new(Inside + Side + 14, y, end - Gives - Number - Inside - Side - 24, high));
            string? number = part switch { { Work: { } work } => Numbers.Exact(work), { Share: { } share } => Numbers.Percent(share), _ => null };
            if (number is not null) Put(new Words(number, TextSize.Strong, Weight.Bold) { Ink = Colours.High, Align = HorizontalAlignment.Right }, new(end - Gives - Number, y, Number - 12, high));
            Put(new Icon(kit, Signs.Numbers + of, null), new(end - Gives + 6, y + (high - 36) / 2, 36, 36));
            Put(new Words(Numbers.Change(part.Gives), TextSize.Strong, Weight.Heavy) { GivesWay = true }, new(end - Gives + 48, y, Gives - 48, high));
        }
    }

    private void Put(Control part, Rect2 where)
    {
        part.CustomMinimumSize = Vector2.Zero;
        (part.Position, part.Size) = (where.Position, where.Size);
        AddChild(part);
    }
}
