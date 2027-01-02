using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.People;

/// <summary>
/// The one card of every list of people (point 4173): a merc's registration form, a thrall's work card, a captive's writ of sale. The kinds differ in their
/// paper, their corner and their last line; everything else is where it is on all of them. No heading says what it is: the paper does.
/// </summary>
internal sealed partial class PersonCard : PersonPaper
{
    public const float High = 304;
    private readonly RoomScene _scene;

    /// <summary>What a kind of paper leaves free.</summary>
    /// <param name="Photo">The picture, as far as the sides of the card.</param>
    /// <param name="Right">What isn't written on at the right.</param>
    /// <param name="Corner">How far from the right the corner's own things are: a work card has its eyelet there.</param>
    private sealed record Paper(string Name, Rect2 Photo, float Right, float Top, float Bottom, float Corner);

    private static readonly Paper Form = new("merc", new(48, 22, 190, 260), 24, 22, 284, 26), WorkCard = new("thrall", new(42, 18, 196, 248), 24, 20, 266, 74), Writ = new("captive", new(48, 22, 188, 258), 28, 24, 282, 26);

    public PersonCard(KitTools kit, Action<PersonView> picks) : this(kit, new RoomScene(kit), picks) { }

    private PersonCard(KitTools kit, RoomScene scene, Action<PersonView> picks) : base(kit, scene, picks) => (_scene, TextureFilter) = (scene, TextureFilterEnum.LinearWithMipmaps);

    public override void _Draw()
    {
        if (Person is not { } person) return;
        Rect2 sheet = new(StripWide - 4, 0, Size.X - StripWide + 4, Size.Y);
        if (IsPicked) DrawStyleBox(Glow, new(Vector2.Zero, Size));
        DrawTextureRect(Printed.Of("paper-" + PaperOf(person).Name), sheet, false, IsPicked ? Colours.PickedCard : State == PressState.Under ? Colors.White : new(.975f, .97f, .96f));
        DrawFocus(new Rect2(Vector2.Zero, Size).Grow(-2));
    }

    protected override void Lay(PersonView person)
    {
        Paper paper = PaperOf(person);
        StripPlace = new(0, 0, StripWide, Size.Y);
        (_scene.Position, _scene.Size) = (paper.Photo.Position, paper.Photo.Size);
        _scene.Show(person);
        Photo(person, paper.Photo);

        float left = paper.Photo.End.X + 12, wide = Size.X - paper.Right - left, corner = 86, beside = wide - corner - (paper.Corner - paper.Right) - 6, y = paper.Top;
        Called(person, new(left, y, beside, 36), 29);
        Who(person, new(left, y + 40, beside, 28));
        if (person.Captive is null) Place(person, new(left, y + 72, beside, 27), 19);
        else Obeying(person.Captive, 18, new(left, y + 72, beside, 27));
        Corner(person, new(Size.X - paper.Corner - corner, y - 4, corner, 104));

        // What is left below is shared out evenly, whatever the paper is.
        const float Traits = 38, Points = 33;
        float down = y + 104, tiles = person.Captive is null ? 76 : 70, free = (paper.Bottom - down - Traits - Points - tiles) / 2;
        Marks(person, new(left, down, wide, Traits), Traits, 9);
        Attributes(person, new(left - 2, down + Traits + free, wide, Points), isTall: false);
        Skills(person, new(left, paper.Bottom - tiles, wide, tiles), 72);
    }

    /// <summary>Round the one that is picked.</summary>
    internal static StyleBoxFlat Glow { get; } = MadeGlow();

    private void Photo(PersonView person, Rect2 photo)
    {
        Between.Frame(photo.Grow(3), Colors.Transparent, Colours.Ink, 2, 2);
        Between.Frame(photo.Grow(1), Colors.Transparent, Colors.White, 5, 1);
        Stamp(person, photo);
        Over.Disc(LevelOf(person), photo.Position + new Vector2(28, 28), 23);
        if (person.IsHurt) Sign(Signs.Is + "hurt", Line.Of("people/hurt"), new(photo.End.X - 48, photo.Position.Y + 8, 40, 40));
        Relic(person, new(photo.Position.X + 9, photo.End.Y - 65, 56, 56), Between, hasEmpty: false);
        // The clip doesn't sit at the same place on any two.
        if (person.Standing == Units.Standing.Merc) Over.Picture(Printed.Of("clip"), new(photo.Position.X + 74 + person.Unit.Number * 7 % 36, photo.Position.Y - 26, 24, 66), (person.Unit.Number * 5 % 9) - 4);
    }

    /// <summary>The workplace stamped on it, and the spirits; on a writ the seal with the price.</summary>
    private void Corner(PersonView person, Rect2 where)
    {
        float middle = where.GetCenter().X, turned = person.Unit.Number * 11 % 17 - 8;
        if (person.Captive is { } captive)
        {
            Rect2 seal = new(middle - 39, where.Position.Y - 2, 78, 94);
            Under.Picture(Printed.Of("seal"), seal);
            Sign(Signs.Numbers + "gold", Line.Of("people/price"), new(middle - 15, seal.Position.Y + 9, 30, 30));
            Between.Text(Numbers.Rounded(captive.Price), new(middle - 27, seal.Position.Y + 37, 54, 24), 20, Colours.Card, align: HorizontalAlignment.Center);
            return;
        }
        bool isMerc = person.Standing == Units.Standing.Merc;
        Under.Picture(Printed.Of(isMerc ? "ring" : "square"), new(middle - 35, where.Position.Y, 70, 68), turned);
        string sign = person.Place is { } place ? Signs.Of(place) : Signs.Is + (person.IsPatient ? "in-a-sickbed" : person.IsOnVacation ? "on-vacation" : "idle");
        Sign(sign, null, new(middle - 24, where.Position.Y + 10, 48, 48));
        Spirits(person, new(where.Position.X, where.Position.Y + 73, where.Size.X, 30));
    }

    private static Paper PaperOf(PersonView person) => person.Standing switch { Units.Standing.Merc or Units.Standing.Retired => Form, Units.Standing.Captive => Writ, _ => WorkCard };

    private static StyleBoxFlat MadeGlow()
    {
        StyleBoxFlat glow = new() { BgColor = Colours.Picked, ShadowColor = Colours.Picked with { A = .8f }, ShadowSize = 9 };
        glow.SetExpandMarginAll(5);
        glow.SetCornerRadiusAll(6);
        return glow;
    }
}
