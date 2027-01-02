using Godot;
using Misfits.Game.Fort.Page;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.WeekEnd;

/// <summary>Somebody on the card of their rarity: a large face, and the name under it. Pressed it opens their page.</summary>
internal sealed partial class NamedCard : Pressable
{
    // In the points of the small unit card, whose paper it is.
    private const float PaperWide = 108, PaperHigh = 142;
    private static readonly Rect2 Portrait = new(8.5f, 6.5f, 91, 100), Under = new(7, 108, 94, 26);
    private readonly Texture2D _paper;

    public NamedCard(KitTools kit, PersonView who, Action opens, float wide) : base(kit, opens)
    {
        float of = wide / PaperWide;
        CustomMinimumSize = Size = SizeFor(wide);
        (_paper, TextureFilter, PivotOffset) = (UnitCard.PaperOf(who.Star), TextureFilterEnum.LinearWithMipmaps, Size / 2);
        this.Meets(kit, who.Unit);
        Put(new FaceBox(kit, who.Unit, who.Look), Portrait);
        Put(new Words(who.Name, wide > 130 ? TextSize.Strong : TextSize.Plain, Weight.Heavy) { Align = HorizontalAlignment.Center, GivesWay = true, Least = 13 }, Under);

        void Put(Control part, Rect2 where)
        {
            (part.CustomMinimumSize, part.MouseFilter) = (Vector2.Zero, MouseFilterEnum.Ignore);
            AddChild(part);
            (part.Position, part.Size) = (where.Position * of, where.Size * of);
        }
    }

    public static Vector2 SizeFor(float wide) => new(wide, MathF.Round(wide * PaperHigh / PaperWide));

    protected override void Changed()
    {
        Scale = State switch { PressState.Under => new(1.05f, 1.05f), PressState.Pressed => new(.98f, .98f), _ => Vector2.One };
        ZIndex = State == PressState.Under ? 1 : 0;
        QueueRedraw();
    }

    public override void _Draw()
    {
        DrawTextureRect(_paper, new(Vector2.Zero, Size), false);
        DrawFocus(new(Vector2.Zero, Size));
    }
}
