using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;
using Type = Misfits.Game.Kit.Type;

namespace Misfits.Game.Fort.Page;

/// <summary>Somebody as a small card in the look of their rarity: face, level, where they work, and the level of the skill the cards are sorted by.</summary>
internal sealed partial class UnitCard : Pressable
{
    public static readonly Vector2 Whole = new(108, 142);
    private static readonly Rect2 Portrait = new(8.5f, 6.5f, 91, 88);
    private const int Rarest = 10;
    private readonly PersonView _card;
    private readonly Texture2D _paper;

    public UnitCard(KitTools kit, SortBy sort, PersonView card, Action does) : base(kit, does)
    {
        (_card, _paper) = (card, Printed.Of("card-" + NameOf(card.Star.Halves)));
        CustomMinimumSize = Size = Whole;
        (PivotOffset, TextureFilter) = (Whole / 2, TextureFilterEnum.LinearWithMipmaps);
        if (card.IsHurt) Material = Colours.Locked;

        Put(new PictureBox(kit, $"people/{card.Look}/face-1", fills: true), Portrait);
        if (card.Place is { } works) Put(new Icon(kit, Signs.Of(works), null), new(Portrait.End - new Vector2(37, 36), new(38, 38)));
        if (SignOf(card) is { } sign) Put(new Icon(kit, Signs.Is + sign, null), new(74, 2, 32, 32));
        Put(new Words(card.Name, TextSize.Small, Weight.Heavy) { Align = HorizontalAlignment.Center, GivesWay = true }, new(7, 94, 94, 24));
        Put(new Icon(kit, Choices.SignOf(sort), null), new(27, 114, 24, 24));
        Put(new Words(card.Lacks(sort) ? "-" : Numbers.Rounded(NumberFor(card, sort)), TextSize.Small, Weight.Heavy), new(56, 113, 40, 24));
        AddChild(new LevelDisc(card.Level) { UseParentMaterial = card.IsHurt });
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
        DrawTextureRect(_paper, new(Vector2.Zero, Whole), false);
        DrawFocus(new(Vector2.Zero, Whole));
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
        { Stamp: { Kind: StampKind.Away } } => "on-a-quest",
        { IsPatient: true } => "in-a-sickbed",
        { IsHurt: true } => "hurt",
        { IsOnVacation: true } => "on-vacation",
        { IsIdle: true } => "idle",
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

    private static string NameOf(int halfStars) => halfStars >= Rarest ? "5" : halfStars % 2 == 0 ? $"{halfStars / 2}" : $"{halfStars / 2}h";

    /// <summary>The level on its small dark disc at the corner.</summary>
    private sealed partial class LevelDisc : Control
    {
        private readonly string _level;

        public LevelDisc(int level) => (_level, MouseFilter) = (Numbers.Rounded(Amount.Of(level)), MouseFilterEnum.Ignore);

        public override void _Draw()
        {
            const int Size = 19;
            Vector2 middle = new(17, 17);
            DrawCircle(middle, 16, Colours.Gilt, antialiased: true);
            DrawCircle(middle, 13.5f, Colours.Plate with { A = 1 }, antialiased: true);
            Font font = Type.Of(Weight.Heavy);
            Vector2 size = font.GetStringSize(_level, fontSize: Size);
            DrawString(font, middle + new Vector2(-size.X / 2, font.GetAscent(Size) - size.Y / 2), _level, fontSize: Size, modulate: Colours.OnDark);
        }
    }
}
