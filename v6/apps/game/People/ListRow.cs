using Godot;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.People;

/// <summary>
/// The one row of every list of people (points 3714, 4117): strip, face, name and workplace, traits, attributes. These columns stand on the same places on
/// every screen (E-0773); what comes after them is the list's own.
/// </summary>
internal abstract partial class ListRow : PersonPaper
{
    public const float High = 92;
    /// <summary>Where a list's own columns begin, and how far they are from the edge above and below.</summary>
    protected const float From = 629, Inset = 6;
    private static readonly Rect2 Face = new(34, 3, 85, 86);
    private readonly PictureBox _face;

    protected ListRow(KitTools kit, Action<PersonView> picks) : this(kit, new(kit, "icons/" + Signs.Is + "merc", fills: true), picks) { }

    private ListRow(KitTools kit, PictureBox face, Action<PersonView> picks) : base(kit, face, picks) => (_face, face.Position, face.Size) = (face, Face.Position, Face.Size);

    public override void _Draw()
    {
        Rect2 all = new(Vector2.Zero, Size);
        StyleBoxFlat look = Sheet.LookOf(SheetKind.Card, IsPicked ? Colours.Picked : null);
        look.BgColor = IsPicked ? Colours.PickedCard : State == PressState.Under ? Colours.Under.Ground : Colours.Card;
        if (IsPicked) look.SetBorderWidthAll(4);
        DrawStyleBox(look, all);
        DrawFocus(all.Grow(-5));
    }

    protected sealed override void Lay(PersonView person)
    {
        StripPlace = new(2, 2, StripWide, Size.Y - 4);
        _face.Key = $"people/{person.Look}/face-1";
        Between.Frame(Face.Grow(1), Colors.Transparent, Colours.Ink, 2, 4);
        Stamp(person, Face);
        Over.Disc(LevelOf(person), Face.Position + new Vector2(17, Face.Size.Y - 17), 17);
        if (person.IsHurt) Sign(Signs.Is + "hurt", Core.Line.Of("people/hurt"), new(Face.End.X - 30, Face.Position.Y + 2, 28, 28));

        Called(person, new(125, 4, 176, 32), 25);
        Who(person, new(125, 37, 174, 24));
        Place(person, new(125, 63, 176, 25), 17);
        Marks(person, new(307, 10, 138, 76), 36, 4);
        Attributes(person, new(451, 10, 172, 72), isTall: true);
        LayOwn(person);
    }

    /// <summary>The list's own columns.</summary>
    protected abstract void LayOwn(PersonView person);
}
