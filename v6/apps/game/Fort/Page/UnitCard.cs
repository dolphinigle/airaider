using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Fort.Page;

/// <summary>
/// Somebody as a small square card in the look of their rarity (point 4330): the face with level and where they work, or that they are idle (4377), and over its lower edge, in one line, their name and the level of
/// the skill the cards are sorted by. A name too long for that has the line to itself, and the number stands over it. Sorted by level or by when they joined there is no number: the disc says the level (4777).
/// </summary>
internal sealed partial class UnitCard : Pressable
{
    /// <summary>A row may make them a little smaller, so that it ends where the page does.</summary>
    public const float Side = 98;
    public static readonly Vector2 Whole = new(Side, Side);
    private const float Edge = 7, Line = 24, Picture = 21, Works = 32, LeastOfName = .8f;
    private const int Rarest = 10, SmallestName = 10;
    private readonly PersonView _card;
    private readonly Texture2D _paper;

    public UnitCard(KitTools kit, SortBy sort, PersonView card, Action does, float side = Side) : base(kit, does)
    {
        (_card, _paper) = (card, PaperOf(card.Star));
        CustomMinimumSize = Size = new(side, side);
        (PivotOffset, TextureFilter) = (Size / 2, TextureFilterEnum.LinearWithMipmaps);
        if (card.IsHurt) Material = Colours.Locked;
        this.Meets(kit, card.Unit);

        Rect2 face = new Rect2(Vector2.Zero, Size).Grow(-Edge), band = new(face.Position.X, face.End.Y - Line, face.Size.X, Line);
        bool hasNumber = sort.Kind is not (SortKind.Level or SortKind.Joined);
        string number = !hasNumber ? "" : card.Lacks(sort) ? "-" : Numbers.Rounded(NumberFor(card, sort));
        float digits = Words.WidthOf(number, TextSize.Small, Weight.Heavy), stat = hasNumber ? Picture + digits + 5 : 0, free = band.Size.X - stat - 7;
        bool isOneLine = Words.WidthOf(card.Name, TextSize.Small, Weight.Heavy) * LeastOfName <= free;
        Rect2 over = isOneLine ? band : new(band.End.X - stat, band.Position.Y - Line, stat, Line);

        Put(new FaceBox(kit, card.Unit, card.Look), face);
        Put(new ColorRect { Color = Colours.Shade with { A = .8f } }, band);
        if (!isOneLine && hasNumber) Put(new ColorRect { Color = Colours.Shade with { A = .8f } }, over);
        if ((card.Place is { } works ? Signs.Of(works) : card.IsIdle ? Signs.Is + "idle" : null) is { } duty) Put(new Icon(kit, duty, null), new(band.Position - new Vector2(1, Works - 1), new(Works, Works)));
        if (SignOf(card) is { } sign) Put(new Icon(kit, Signs.Is + sign, null), new(side - 34, 2, 30, 30));
        Put(new Words(card.Name, TextSize.Small, Weight.Heavy) { Ink = Colours.OnDark, Align = isOneLine ? HorizontalAlignment.Left : HorizontalAlignment.Center, GivesWay = true, Least = SmallestName }, new(band.Position.X + (isOneLine ? 4 : 2), band.Position.Y, isOneLine ? free : band.Size.X - 4, Line));
        AddChild(new LevelDisc(card.Level) { UseParentMaterial = card.IsHurt });
        if (!hasNumber) return;
        Put(new Icon(kit, sort.Kind == SortKind.Spirits && card.Standing == Units.Standing.Thrall ? Signs.Numbers + "terror" : Choices.SignOf(sort), null), new(band.End.X - stat + 1, over.Position.Y + (Line - Picture) / 2, Picture, Picture));
        Put(new Words(number, TextSize.Small, Weight.Heavy) { Ink = Colours.OnDark }, new(band.End.X - digits - 2, over.Position.Y, digits, Line));
    }

    protected override void Changed()
    {
        // It comes a little towards the player; the cards beside it stay where they are.
        Scale = State switch { PressState.Under => new(1.06f, 1.06f), PressState.Pressed => new(.98f, .98f), _ => Vector2.One };
        ZIndex = State == PressState.Under ? 1 : 0;
        QueueRedraw();
    }

    public override void _Draw()
    {
        DrawPaper(this, _paper, Size);
        DrawFocus(new(Vector2.Zero, Size));
    }

    private void Put(Control part, Rect2 where)
    {
        part.CustomMinimumSize = Vector2.Zero;
        (part.Position, part.Size, part.UseParentMaterial) = (where.Position, where.Size, _card.IsHurt);
        part.MouseFilter = MouseFilterEnum.Ignore;
        AddChild(part);
    }

    /// <summary>The one thing that counts most, if it isn't their work: a small card has room for one.</summary>
    private static string? SignOf(PersonView card) => card switch
    {
        { Stamp: { Kind: StampKind.OnQuest or StampKind.OnLoan or StampKind.Away } } => "on-a-quest",
        { IsPatient: true } => "in-a-sickbed",
        { IsHurt: true } => "hurt",
        { IsOnVacation: true } => "on-vacation",
        { Standing: Units.Standing.Thrall } => "thrall",
        _ => null,
    };

    private static Amount NumberFor(PersonView card, SortBy sort) => sort.Kind switch
    {
        SortKind.Skill => card.Skills.First(skill => skill.Skill.Name == sort.Of).Now,
        SortKind.Attribute => card.Attributes.First(attribute => attribute.Attribute.Name == sort.Of).Now,
        SortKind.Spirits => card.Spirits ?? Amount.Zero,
        _ => Amount.Of(card.Level),
    };

    /// <summary>The printed paper has one height: its upper and its lower part are laid together at the card's own, and the seam is under the face.</summary>
    public static void DrawPaper(CanvasItem on, Texture2D paper, Vector2 size)
    {
        Vector2 half = new(size.X, size.Y / 2), print = new(paper.GetWidth(), Math.Min(paper.GetWidth() * half.Y / half.X, paper.GetHeight() / 2f));
        on.DrawTextureRectRegion(paper, new(Vector2.Zero, half), new(Vector2.Zero, print));
        on.DrawTextureRectRegion(paper, new(new(0, half.Y), half), new(new(0, paper.GetHeight() - print.Y), print));
    }

    /// <summary>A card's paper in the look of their rarity.</summary>
    public static Texture2D PaperOf(Star star) => Printed.Of("card-" + NameOf(star.Halves));

    private static string NameOf(int halfStars) => halfStars >= Rarest ? "5" : halfStars % 2 == 0 ? $"{halfStars / 2}" : $"{halfStars / 2}h";
}
