using Godot;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Inside;

/// <summary>A card in a building's crew (point 2749): face, level and the work they do. Their name stands under the pointer.</summary>
internal sealed partial class WorkerCard : Pressable
{
    public static readonly Vector2 Whole = new(138, 182);
    private static readonly Rect2 Portrait = new(11, 8, 116, 118), Number = new(8, 130, 122, 42);
    private readonly Texture2D _paper;
    private readonly bool _isAway;

    /// <param name="number">What stands under the face. Null: nothing can be counted.</param>
    /// <param name="sign">Of what the number is.</param>
    /// <param name="at">Where they work now, if that isn't here.</param>
    public WorkerCard(KitTools kit, PersonView who, Amount? level, string sign, string? number, Color ink, bool isAway, Line says, Key<BuildingKind>? at, Action does) : base(kit, does)
    {
        (_paper, _isAway) = (UnitCard.PaperOf(who.Star), isAway);
        CustomMinimumSize = Size = Whole;
        TextureFilter = TextureFilterEnum.LinearWithMipmaps;
        Tip = new(Line.Of("kit/name", ("name", who.Name)), says);
        if (isAway) Material = Colours.Locked;
        Put(new PictureBox(kit, $"people/{who.Look}/face-1", fills: true), Portrait);
        if (at is { } works) Put(new Icon(kit, Signs.Of(works), null), new(Portrait.End - new Vector2(44, 44), new(44, 44)));
        AddChild(new LevelDisc(level is { } own ? (int)own.Hundredths / 100 : who.Level) { Position = new(2, 2), Scale = new(1.15f, 1.15f), UseParentMaterial = isAway });
        if (isAway) Put(new Icon(kit, Signs.Is + "on-a-quest", null), new(Number.GetCenter() - new Vector2(21, 21), new(42, 42)));
        else if (number is not null)
        {
            const float Sign = 36;
            float wide = Words.WidthOf(number, TextSize.Strong, Weight.Heavy), left = Number.Position.X + (Number.Size.X - Sign - 3 - wide) / 2;
            Put(new Icon(kit, sign, null), new(left, Number.Position.Y + 3, Sign, Sign));
            Put(new Words(number, TextSize.Strong, Weight.Heavy) { Ink = ink }, new(left + Sign + 3, Number.Position.Y, wide, Number.Size.Y));
        }
    }

    public override void _Draw()
    {
        DrawTextureRect(_paper, new(Vector2.Zero, Whole), false);
        if (State == PressState.Under) DrawRect(new(Vector2.Zero, Whole), Colors.White with { A = .18f });
        DrawFocus(new Rect2(Vector2.Zero, Whole).Grow(-3));
    }

    private void Put(Control part, Rect2 where)
    {
        part.CustomMinimumSize = Vector2.Zero;
        (part.Position, part.Size, part.UseParentMaterial, part.MouseFilter) = (where.Position, where.Size, _isAway, MouseFilterEnum.Ignore);
        AddChild(part);
    }
}

/// <summary>A place in the crew where nobody is: free, a bed, or one that can be bought.</summary>
internal sealed partial class EmptyPlace : Pressable
{
    /// <param name="forSale">What it costs. None: it is there.</param>
    public EmptyPlace(KitTools kit, Line name, bool isBed, UpgradeView? forSale, Action does) : base(kit, does)
    {
        CustomMinimumSize = Size = WorkerCard.Whole;
        Tip = new(name);
        if (forSale is { Does: null, WhyNot: { } why }) WhyNot = [why];
        if (isBed) Put(new Icon(kit, "states-of-things-and-buildings/patient-s-place", null), new(34, 50, 70, 70));
        else Put(new PlusSign { Color = Colours.Faint }, new(44, forSale is null ? 66 : 34, 50, 50));
        if (forSale is null) return;
        VBoxContainer prices = Build.Prices.Column(kit, forSale.Price, 30, TextSize.Plain);
        Put(prices, new(0, 92, WorkerCard.Whole.X, 82));
    }

    public override void _Draw()
    {
        Rect2 box = new Rect2(Vector2.Zero, Size).Grow(-3);
        DrawRect(box, State is PressState.Under or PressState.Pressed ? Colours.PickedCard : Colours.Card with { A = .7f });
        Dashed.Draw(this, box, State == PressState.Impossible ? Colours.Faint : Colours.Focus, 3);
        DrawFocus(box.Grow(-3));
    }

    private void Put(Control part, Rect2 where)
    {
        if (part is not BoxContainer) part.CustomMinimumSize = Vector2.Zero;
        (part.Position, part.Size, part.MouseFilter) = (where.Position, where.Size, MouseFilterEnum.Ignore);
        AddChild(part);
    }
}

/// <summary>A plain plus: here something can be added.</summary>
internal sealed partial class PlusSign : Control
{
    public Color Color { get; init; } = Colours.Faint;

    public override void _Draw()
    {
        Vector2 middle = Size / 2;
        float half = Math.Min(Size.X, Size.Y) * .36f, thick = half * .34f;
        DrawLine(middle - new Vector2(half, 0), middle + new Vector2(half, 0), Color, thick);
        DrawLine(middle - new Vector2(0, half), middle + new Vector2(0, half), Color, thick);
    }
}
