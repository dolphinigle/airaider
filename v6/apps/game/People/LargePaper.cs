using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.People;

/// <summary>Somebody large at the right of a list: the broad strip, and their splash with the head of every such sheet across its foot. What is under it is the sheet's own.</summary>
internal abstract partial class LargePaper : PersonPaper
{
    public const float Wide = 620;
    protected const float Broad = 48;
    private readonly PictureBox _splash;

    protected LargePaper(KitTools kit) : this(kit, new(kit, "icons/" + Signs.Is + "merc", fills: true)) { }

    private LargePaper(KitTools kit, PictureBox splash) : base(kit, splash, _ => { })
    {
        _splash = splash;
        // It isn't pressed itself: only what stands on it is.
        (FocusMode, MouseDefaultCursorShape, MouseFilter, CustomMinimumSize) = (FocusModeEnum.None, CursorShape.Arrow, MouseFilterEnum.Pass, new(Wide, 0));
    }

    public override void _GuiInput(InputEvent happened) { }

    public override void _Draw() => DrawRect(new(Vector2.Zero, Size), Colours.Paper);

    /// <summary>The splash, and across its foot who they are: level, name, stars, people, and how far to the next level.</summary>
    /// <param name="splash">Its place. Where that is lower than the picture would be, the whole picture stands smaller in its middle: nobody is cut off (D-1103 point 4363).</param>
    /// <param name="hasPlace">Where they work in the place of what their people are called.</param>
    protected void Head(PersonView person, Rect2 splash, bool hasPlace = false)
    {
        const float Band = 122, Shape = 4 / 3f;
        StripPlace = new(0, 0, Broad, Size.Y);
        (_splash.Key, _splash.Position, _splash.Size) = ($"people/{person.Look}/splash", splash.Position, splash.Size);
        if (splash.Size.X * Shape > splash.Size.Y)
        {
            Under.Frame(splash, Colours.Dark, Colors.Transparent, 0, 0);
            _splash.Size = new(MathF.Round(splash.Size.Y / Shape), splash.Size.Y);
            _splash.Position = splash.Position + new Vector2(MathF.Round((splash.Size.X - _splash.Size.X) / 2), 0);
        }
        Stamp(person, splash);
        Rect2 band = new(splash.Position.X, splash.End.Y - Band, splash.Size.X, Band);
        Between.Frame(band, Colours.Shade with { A = .74f }, Colors.Transparent, 0, 0);
        Over.Disc(LevelOf(person), band.Position + new Vector2(52, 52), 34);
        float left = band.Position.X + 102;
        float name = Between.Text(person.Name, new(left, band.Position.Y + 8, 300, 50), 40, Colours.OnDark);
        Between.Stars(new(left + name + 14, band.Position.Y + 20), 28, person.Star);
        Rect2 signs = new(left, band.Position.Y + 62, 32, 32), words = new(left + 76, signs.Position.Y, 330, 32);
        Sign(Signs.Of(person.People), null, signs);
        Sign(Signs.Of(person.Gender), null, new(signs.Position + new Vector2(36, 0), signs.Size));
        if (hasPlace && person.Captive is null) Place(person, words, 22, on: Between, light: true);
        else Between.Text(Say(Line.Of("people/who", ("people", Line.Of($"units/peoples/{person.People}/name")), ("gender", person.Gender == Units.Gender.Man ? Line.Of("people/man") : Line.Of("people/woman")))), words, 22, Colours.OnDark, Weight.Bold);
        Between.Ruler(new(left, band.Position.Y + 101, splash.End.X - left - 28, 10), person.ToNext, Colours.Rarity(5));
        if (person.IsHurt) Sign(Signs.Is + "hurt", Line.Of("people/hurt"), new(splash.End.X - 62, band.Position.Y - 60, 50, 50));
    }

    /// <summary>Attributes, skills and traits, each with its bonus or its word.</summary>
    protected void Facts(PersonView person, Rect2 where)
    {
        const float Points = 38, Tiles = 82, Apart = 10;
        Attributes(person, new(where.Position, where.Size.X, Points), isTall: false, isExact: true);
        Skills(person, new(where.Position.X, where.Position.Y + Points + Apart, where.Size.X, Tiles), 76, isExact: true);
        float down = Points + Tiles + 2 * Apart;
        Named(person, new(where.Position.X, where.Position.Y + down, where.Size.X, where.Size.Y - down), Under);
    }
}
