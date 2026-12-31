using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.People;

/// <summary>The one picked in a list, large at its right: the splash, and every fact with its bonus. The way to their page. What is done with a captive is the business of the page this lies on.</summary>
internal sealed partial class PersonSheet : PersonPaper
{
    public const float Wide = 620;
    private const float Broad = 48, Foot = 66, Shape = 4 / 3f;
    private readonly PictureBox _splash;
    private readonly WordButton _open;

    public PersonSheet(KitTools kit, Action<PersonView> opens) : this(kit, new(kit, "icons/" + Signs.Is + "merc", fills: true), opens) { }

    private PersonSheet(KitTools kit, PictureBox splash, Action<PersonView> opens) : base(kit, splash, _ => { })
    {
        _splash = splash;
        _open = new(kit, Line.Of("people/open"), () => opens(Person!), Deed.Main);
        AddChild(_open);
        // It isn't pressed itself: only what stands on it is.
        (FocusMode, MouseDefaultCursorShape, MouseFilter, CustomMinimumSize) = (FocusModeEnum.None, CursorShape.Arrow, MouseFilterEnum.Pass, new(Wide, 0));
    }

    public override void _GuiInput(InputEvent happened) { }

    public override void _Draw() => DrawRect(new(Vector2.Zero, Size), Colours.Paper);

    protected override void Lay(PersonView person)
    {
        StripPlace = new(0, 0, Broad, Size.Y);
        // As much of the splash as the facts below leave: at 1080 all of it but its lowest edge.
        const float Facts = 316;
        Rect2 splash = new(Broad, 0, Size.X - Broad, Math.Min((Size.X - Broad) * Shape, Size.Y - Facts));
        (_splash.Key, _splash.Position, _splash.Size) = ($"people/{person.Look}/splash", splash.Position, splash.Size);
        Stamp(person, splash);

        const float Band = 122;
        Rect2 band = new(splash.Position.X, splash.End.Y - Band, splash.Size.X, Band);
        Between.Frame(band, Colours.Shade with { A = .74f }, Colors.Transparent, 0, 0);
        Over.Disc(LevelOf(person), band.Position + new Vector2(52, 52), 34);
        float left = band.Position.X + 102;
        float name = Between.Text(person.Name, new(left, band.Position.Y + 8, 300, 50), 40, Colours.OnDark);
        Between.Stars(new(left + name + 14, band.Position.Y + 20), 28, person.Star);
        Sign(Signs.Of(person.People), null, new(left, band.Position.Y + 62, 32, 32));
        Sign(Signs.Of(person.Gender), null, new(left + 36, band.Position.Y + 62, 32, 32));
        Between.Text(Say(Line.Of("people/who", ("people", Line.Of($"units/peoples/{person.People}/name")), ("gender", person.Gender == Units.Gender.Man ? Line.Of("people/man") : Line.Of("people/woman")))), new(left + 76, band.Position.Y + 62, 330, 32), 22, Colours.OnDark, Weight.Bold);
        Between.Ruler(new(left, band.Position.Y + 101, splash.End.X - left - 28, 10), person.ToNext, Colours.Rarity(5));
        if (person.IsHurt) Sign(Signs.Is + "hurt", Line.Of("people/hurt"), new(splash.End.X - 62, band.Position.Y - 60, 50, 50));

        float x = Broad + 18, wide = Size.X - Broad - 36, y = splash.End.Y + 10;
        Attributes(person, new(x, y, wide, 38), isTall: false, isExact: true);
        Skills(person, new(x, y + 48, wide, 82), 76, isExact: true);
        Named(person, new(x, y + 140, wide, 84));

        Rect2 foot = new(x, Size.Y - Foot - 8, wide, Foot);
        _open.Visible = person.Captive is null;
        if (person.Captive is { } captive)
        {
            Sign(Signs.Numbers + "gold", Line.Of("people/price"), new(foot.Position, 40, 40));
            Under.Text(Numbers.Rounded(captive.Price), new(foot.Position.X + 46, foot.Position.Y, 110, 40), 28, Colours.Ink);
            Obeying(captive, 21, new(foot.Position.X + 170, foot.Position.Y + 4, wide - 170, 32));
            return;
        }
        Spirits(person, new(foot.Position, 104, 40));
        Relic(person, new(foot.Position.X + 114, foot.Position.Y - 4, 56, 56), Under, hasEmpty: true);
        Place(person, new(foot.Position.X + 184, foot.Position.Y + 6, wide - 184 - 160, 36), 20);
        (_open.Position, _open.Size) = (new(foot.End.X - 150, foot.Position.Y - 6), new(150, 56));
    }

    /// <summary>Each trait with its word, as many beside each other as there is room for.</summary>
    private void Named(PersonView person, Rect2 where)
    {
        const float Gap = 6, Inside = 7;
        // Smaller until all of them are in.
        for (float high = 38; high >= 18; high -= 2)
        {
            List<Rect2> places = [];
            int size = (int)(high * .5f);
            Vector2 at = where.Position;
            foreach (MarkView mark in person.Marks)
            {
                float wide = high + 3 + WidthAt(Say(mark.Name), size, Weight.Bold) + 2 * Inside;
                if (at.X + wide > where.End.X && at.X > where.Position.X) at = new(where.Position.X, at.Y + high + Gap);
                places.Add(new(at, wide, high));
                at.X += wide + Gap;
            }
            if (places.Count > 0 && places[^1].End.Y > where.End.Y && high > 18) continue;
            for (int i = 0; i < places.Count; i++)
            {
                Rect2 place = places[i];
                Under.Frame(place, Colours.Card, Colours.Ink.Lerp(Colours.Card, .45f), 1.5f, 8);
                Sign(Signs.Of(person.Marks[i], person.Gender), null, new(place.Position + new Vector2(Inside - 3, 2), high - 4, high - 4));
                Under.Text(Say(person.Marks[i].Name), new(place.Position.X + Inside + high, place.Position.Y, place.Size.X - high - Inside - 2, high), size, Colours.Ink, Weight.Bold);
            }
            return;
        }
    }
}
