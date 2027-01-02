using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Units;
using Misfits.Views;
using Type = Misfits.Game.Kit.Type;

namespace Misfits.Game.People;

/// <summary>
/// One person on paper: what a card, a row and the open sheet have in common, so that the same fact looks the same on all three. It is made once and filled
/// anew while a list scrolls.
/// </summary>
internal abstract partial class PersonPaper : Pressable
{
    protected const float StripWide = 28;
    /// <summary>From here on an attribute is something to be glad of, and down here it isn't.</summary>
    private const int High = 12, Low = 7;
    private static readonly string[] Rarities = ["common", "uncommon", "rare", "epic", "legendary"];

    private readonly Action<PersonView> _picks;
    private readonly List<Icon> _icons = [];
    private readonly Control _signs = new() { MouseFilter = MouseFilterEnum.Ignore };
    private readonly Carving _strip;
    private int _used;
    private bool _isLaid;

    /// <param name="picture">What stands under the icons: a face, a room, a splash.</param>
    protected PersonPaper(KitTools kit, Control picture, Action<PersonView> picks) : base(kit, () => { })
    {
        _picks = picks;
        _strip = new(kit, StripOf(Units.Standing.Merc, Star.Lowest), StripWide, isMirrored: false);
        foreach (Control part in new[] { _strip, Under, picture, Between, _signs, Over }) AddChild(part);
        Resized += () => { if (Person is not null) Fill(); };
        // Whoever got their size before they came in hears of no new one.
        Ready += () => { if (!_isLaid) Again(); };
        this.Opens(kit, () => { if (Person is { } person) kit.Meets(person.Unit); });
    }

    protected internal PersonView? Person { get; private set; }
    /// <summary>What the list is sorted by: it stands out on every one.</summary>
    protected SortBy Sort { get; private set; } = SortBy.Level;
    protected bool IsPicked { get; private set; }
    /// <summary>Yellow, and dark on whoever is yellow all over.</summary>
    private Color Sorted => IsPicked ? Colours.Ink : Colours.Picked;

    /// <summary>On the paper; over the picture, under the icons; and over everything.</summary>
    protected Printing Under { get; } = new();
    protected Printing Between { get; } = new();
    protected Printing Over { get; } = new();

    protected Rect2 StripPlace { set => (_strip.Position, _strip.Size) = (value.Position, value.Size); }

    /// <param name="isOther">What it shows beside the person is another now.</param>
    public void Show(PersonView person, SortBy sort, bool isPicked, bool isOther = false)
    {
        if (!isOther && person == Person && sort == Sort && isPicked == IsPicked) return;
        (Person, Sort, IsPicked) = (person, sort, isPicked);
        _strip.Of = StripOf(person.Standing, person.Star);
        Tip = person.Stamp is { } stamp ? new(stamp.Why) : null;
        Modulate = person.Lacks(sort) ? new(1, 1, 1, .5f) : Colors.White;
        if (Size.X > 0) Fill();
        QueueRedraw();
    }

    /// <summary>Something beside the person is another now that the paper shows too.</summary>
    public void Again()
    {
        if (Person is not null && Size.X > 0) Fill();
        QueueRedraw();
    }

    protected override void Act() => _picks(Person!);

    /// <summary>Lays out who is shown.</summary>
    protected abstract void Lay(PersonView person);

    /// <summary>Here stands something that has a popup. On a card and in a row a press is for the person, so there it is nothing.</summary>
    protected virtual void Stands(Topic what, Rect2 where) { }

    protected string Say(Line line) => Kit.Book.Say(line);

    protected void Sign(string key, Line? name, Rect2 where)
    {
        bool isNew = _used == _icons.Count;
        if (isNew) _icons.Add(new(Kit, key, null));
        Icon icon = _icons[_used++];
        icon.Key = key.StartsWith("relics/", StringComparison.Ordinal) ? key : "icons/" + key;
        (icon.Says, icon.Visible, icon.CustomMinimumSize, icon.Position, icon.Size) = (name, true, Vector2.Zero, where.Position, where.Size);
        // Only when it has its own picture: the loader would look for another first.
        if (isNew) _signs.AddChild(icon);
    }

    /// <summary>People and gender, how far to the next level, and how long until they have recovered.</summary>
    protected void Who(PersonView person, Rect2 where)
    {
        float high = where.Size.Y, end = where.End.X;
        Sign(Signs.Of(person.People), Line.Of($"units/peoples/{person.People}/name"), new(where.Position, high, high));
        Sign(Signs.Of(person.Gender), person.Gender == Gender.Man ? Line.Of("people/man") : Line.Of("people/woman"), new(where.Position.X + high + 3, where.Position.Y, high, high));
        if (person.Recovers is { } weeks)
        {
            Sign("time/weeks-left", Line.Of("people/recovers", ("weeks", Amount.Of(weeks))), new(end - high - 22, where.Position.Y, high, high));
            Under.Text($"{weeks}", new(end - 20, where.Position.Y, 20, high), (int)(high * .75f), Colours.Bad);
            end -= high + 28;
        }
        float from = where.Position.X + 2 * high + 10;
        Under.Ruler(new(from, where.Position.Y + high * .3f, end - from, high * .4f), person.ToNext, Colours.Rarity(5));
    }

    /// <summary>Where they work, or in red that they don't.</summary>
    /// <param name="on">None: on the paper.</param>
    /// <param name="light">It stands on dark.</param>
    protected void Place(PersonView person, Rect2 where, int size, bool hasIcon = true, Printing? on = null, bool light = false)
    {
        (string sign, Line says) = PlaceOf(person);
        Color ink = light ? Colours.OnDark : person is { Place: null, IsPatient: false, IsOnVacation: false } ? Colours.Bad : Colours.Ink;
        float high = where.Size.Y;
        if (hasIcon) Sign(sign, null, new(where.Position, high, high));
        float from = hasIcon ? high + 5 : 0;
        (on ?? Under).Text(Say(says), new(where.Position.X + from, where.Position.Y, where.Size.X - from, high), size, ink, Weight.Bold);
    }

    /// <summary>The sign and the name of where they work, or of what they do instead.</summary>
    protected static (string Sign, Line Says) PlaceOf(PersonView person) => person switch
    {
        { Place: { } place } => (Signs.Of(place), Line.Of($"fort/buildings/{place}/tier-{person.Scene.Tier}")),
        { IsPatient: true } => (Signs.Is + "in-a-sickbed", Line.Of("people/patient")),
        { IsOnVacation: true } => (Signs.Is + "on-vacation", Line.Of("people/on-vacation")),
        _ => (Signs.Is + "idle", Line.Of("people/no-job")),
    };

    /// <summary>The name, and beside it the hammock of who is on vacation (point 4154).</summary>
    protected void Called(PersonView person, Rect2 where, int size)
    {
        float hammock = person.IsOnVacation ? where.Size.Y * .95f : 0;
        float wide = Under.Text(person.Name, new(where.Position, where.Size.X - hammock, where.Size.Y), size, Colours.Ink);
        if (person.IsOnVacation) Sign(Signs.Is + "on-vacation", Line.Of("people/on-vacation"), new(where.Position.X + wide + 5, where.Position.Y, hammock, hammock));
    }

    /// <summary>What they are, in rows of this many. They get smaller when there are too many.</summary>
    protected void Marks(PersonView person, Rect2 where, float size, int columns)
    {
        int rows = Math.Max(1, (int)(where.Size.Y / size)), most = Math.Max(columns, (person.Marks.Count + rows - 1) / rows);
        float step = Math.Min(size + 2, where.Size.X / most);
        for (int i = 0; i < person.Marks.Count; i++)
            Sign(Signs.Of(person.Marks[i], person.Gender), person.Marks[i].Name, new(where.Position + new Vector2(i % most * step, i / most * (step + 1)), step - 2, step - 2));
    }

    /// <summary>Each trait with its word, as many beside each other as there is room for.</summary>
    /// <param name="on">What they are printed on.</param>
    protected void Named(PersonView person, Rect2 where, Printing on)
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
                on.Frame(place, Colours.Card, Colours.Ink.Lerp(Colours.Card, .45f), 1.5f, 8);
                Stands(new Topic.OfMark(person.Marks[i].Kind, person.Marks[i].Key, person.Gender), place);
                Sign(Signs.Of(person.Marks[i], person.Gender), null, new(place.Position + new Vector2(Inside - 3, 2), high - 4, high - 4));
                on.Text(Say(person.Marks[i].Name), new(place.Position.X + Inside + high, place.Position.Y, place.Size.X - high - Inside - 2, high), size, Colours.Ink, Weight.Bold);
            }
            return;
        }
    }

    /// <param name="isTall">The number under its sign. Otherwise beside it.</param>
    /// <param name="isExact">What they were born with, and what else there is: 11 + 3.</param>
    protected void Attributes(PersonView person, Rect2 where, bool isTall, bool isExact = false)
    {
        float wide = where.Size.X / person.Attributes.Count;
        for (int i = 0; i < person.Attributes.Count; i++)
        {
            AttributeView of = person.Attributes[i];
            Rect2 own = new(where.Position.X + i * wide, where.Position.Y, wide, where.Size.Y);
            float sign = isTall ? own.Size.Y * .55f : own.Size.Y;
            if (Sort is { Kind: SortKind.Attribute } sort && sort.Of == of.Attribute.Name) Under.Frame(own.Grow(-1), Colours.PickedCard, Sorted, 3, 6);
            Sign(Signs.Of(of.Attribute), Line.Of($"units/attributes/{of.Attribute}/name"), new(own.Position.X + (isTall ? (wide - sign) / 2 : 2), own.Position.Y, sign, sign));
            Stands(new Topic.OfAttribute(of.Attribute), own);
            Rect2 number = isTall ? new(own.Position.X, own.Position.Y + sign, wide, own.Size.Y - sign) : new(own.Position.X + sign + 5, own.Position.Y, wide - sign - 7, own.Size.Y);
            int size = (int)(isTall ? number.Size.Y * .72f : number.Size.Y * .76f);
            if (isExact) Exact(of.Born, of.Bonus, number, size);
            else Under.Text(Numbers.Rounded(of.Now), number, size, of.Now >= Amount.Of(High) ? Colours.High : of.Now <= Amount.Of(Low) ? Colours.Low : Colours.Ink, align: isTall ? HorizontalAlignment.Center : HorizontalAlignment.Left);
        }
    }

    /// <summary>Framed in the colour of its stars, and red when they carry it no further.</summary>
    protected void Skills(PersonView person, Rect2 where, float widest, bool isExact = false)
    {
        const float Gap = 4;
        int count = person.Skills.Count;
        float wide = Math.Min(widest, (where.Size.X - (count - 1) * Gap) / count), high = where.Size.Y;
        for (int i = 0; i < count; i++)
        {
            SkillView of = person.Skills[i];
            Color rarity = of.IsAtCap ? Colours.Bad : Colours.Rarity(of.Star.Whole);
            bool isSorted = Sort is { Kind: SortKind.Skill } sort && sort.Of == of.Skill.Name;
            Rect2 number = SkillTile(of, new(where.Position.X + i * (wide + Gap), where.Position.Y, wide, high), Line.Of($"units/skills/{of.Skill}/name"),
                Colours.Card.Lerp(rarity, of.IsAtCap ? .22f : .15f), rarity.Lerp(Colours.Ink, .25f), isSorted);
            if (isExact) Exact(Amount.Of(of.Own), of.Bonus, number, NumberIn(high), HorizontalAlignment.Center);
            else Under.Text(Numbers.Rounded(of.Now), number, NumberIn(high), of.IsAtCap ? Colours.Bad : Colours.Ink, align: HorizontalAlignment.Center);
        }
    }

    /// <summary>The paper of one skill, with its sign over the number and its stars under it.</summary>
    /// <param name="says">What the pointer is told.</param>
    /// <param name="isSorted">A ring round it: the list goes by it.</param>
    /// <returns>Where its number stands.</returns>
    protected Rect2 SkillTile(SkillView of, Rect2 tile, Line says, Color ground, Color line, bool isSorted)
    {
        float high = tile.Size.Y, wide = tile.Size.X, sign = Math.Min(high * .45f, wide - 6);
        if (isSorted) Under.Frame(tile.Grow(3), Sorted, Sorted, 0, 10);
        Under.Frame(tile, ground, line);
        Sign(Signs.Of(of.Skill), says, new(tile.Position.X + (wide - sign) / 2, tile.Position.Y + 3, sign, sign));
        Under.Stars(new Rect2(tile.Position.X + 3, tile.Position.Y + high * .765f, wide - 6, high * .19f), of.Star);
        return new(tile.Position.X + 2, tile.Position.Y + high * .46f, wide - 4, high * .31f);
    }

    /// <summary>How large the number in a tile of this height is.</summary>
    protected static int NumberIn(float high) => (int)(high * .27f);

    /// <summary>Morale or Terror; of a captive the price.</summary>
    /// <param name="isTall">The number under its sign. Otherwise beside it.</param>
    protected void Spirits(PersonView person, Rect2 where, bool isTall = false)
    {
        if (person.Spirits is not { } spirits) return;
        float high = where.Size.Y;
        string number = Numbers.Rounded(spirits);
        if (isTall)
        {
            float half = high / 2;
            if (Sort.Kind == SortKind.Spirits) Under.Frame(where.Grow(2), Colours.PickedCard, Sorted, 3, 6);
            SpiritsSign(person, new(where.Position.X + (where.Size.X - half) / 2, where.Position.Y, half, half));
            Under.Text(number, new(where.Position.X, where.Position.Y + half, where.Size.X, half), (int)(half * .78f), Colours.Ink, align: HorizontalAlignment.Center);
            return;
        }
        int size = (int)(high * .78f);
        float wide = high + 4 + Words.WidthOf(number, TextSize.Plain, Weight.Heavy) * size / (float)TextSize.Plain, from = where.Position.X + Math.Max(0, (where.Size.X - wide) / 2);
        if (Sort.Kind == SortKind.Spirits) Under.Frame(where.Grow(2), Colours.PickedCard, Sorted, 3, 6);
        SpiritsSign(person, new(from, where.Position.Y, high, high));
        Under.Text(number, new(from + high + 4, where.Position.Y, where.End.X - from - high - 4, high), size, Colours.Ink);
    }

    /// <summary>The smile of a merc, the broken chain of a thrall.</summary>
    protected void SpiritsSign(PersonView person, Rect2 where)
    {
        bool isMerc = person.Standing == Units.Standing.Merc;
        Sign(Signs.Numbers + (isMerc ? "morale" : "terror"), isMerc ? Line.Of("people/morale") : Line.Of("people/terror"), where);
    }

    /// <summary>How far a captive's will is broken, and when they obey.</summary>
    protected void Obeying(CaptiveView captive, int size, Rect2 where)
    {
        const float Bar = .42f;
        Under.Ruler(new(where.Position.X, where.Position.Y + 6, where.Size.X * Bar, where.Size.Y - 12), captive.Obedience, Colours.Good);
        Line says = captive.IsTrained ? Line.Of("people/obeys") : captive.Weeks is { } weeks ? Line.Of("people/trained-in", ("weeks", Amount.Of(weeks))) : Line.Of("people/waits");
        Under.Text(Say(says), new(where.Position.X + where.Size.X * Bar + 8, where.Position.Y, where.Size.X * (1 - Bar) - 8, where.Size.Y), size, captive.IsTrained ? Colours.High : Colours.Ink, Weight.Bold);
    }

    /// <summary>Framed in its rarity, or an empty place.</summary>
    protected void Relic(PersonView person, Rect2 where, Printing on, bool hasEmpty)
    {
        if (person.Relic is { } relic)
        {
            Color rarity = Colours.Rarity(relic.Star.Whole);
            on.Frame(where, Colours.Card.Lerp(rarity, .2f), rarity.Lerp(Colours.Ink, .2f), 3);
            Sign("relics/" + relic.Thing, Line.Of("people/relic"), where.Grow(-5));
            Stands(new Topic.OfRelic(relic.Relic, relic.Thing), where);
        }
        else if (hasEmpty)
        {
            on.Frame(where, Colours.Card with { A = .4f }, Colours.Low with { A = .5f }, 2);
            on.Text(Say(Line.Of("people/no-relic")), where.Grow(-4), (int)(where.Size.X * .2f), Colours.Faint, Weight.Bold, HorizontalAlignment.Center);
        }
    }

    /// <summary>Whoever isn't to be had is pale under a red stamp.</summary>
    /// <param name="corner">The stamp is small and ends here, off the face (D-1103 point 4683). None: it goes over the whole picture.</param>
    protected void Stamp(PersonView person, Rect2 picture, Vector2? corner = null)
    {
        if (person.Stamp is not { } stamp) return;
        Between.Frame(picture, Colours.Card with { A = .5f }, Colors.Transparent, 0, 0);
        string word = Say(stamp.Kind switch
        {
            StampKind.OnQuest => Line.Of("people/stamp/quest"),
            StampKind.OnLoan => Line.Of("people/stamp/loan"),
            StampKind.Busy => Line.Of("people/stamp/busy"),
            StampKind.Sold => Line.Of("people/stamp/sold"),
            StampKind.Leaves => Line.Of("people/stamp/leaves"),
            StampKind.Retires => Line.Of("people/stamp/retires"),
            _ => Line.Of("people/stamp/away"),
        });
        string? weeks = stamp.Weeks is { } many ? Say(Line.Of("people/stamp/weeks", ("weeks", Amount.Of(many)))) : null;
        if (corner is { } ends) Over.StampAt(word, weeks, ends);
        else Over.Stamp(word, weeks, picture);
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

    protected static string LevelOf(PersonView person) => Numbers.Rounded(Amount.Of(person.Level));

    private void Fill()
    {
        foreach (Printing printing in new[] { Under, Between, Over }) printing.Clear();
        (_used, _isLaid) = (0, true);
        Lay(Person!);
        for (int i = _used; i < _icons.Count; i++) _icons[i].Visible = false;
    }

    private void Exact(Amount own, Amount bonus, Rect2 where, int size, HorizontalAlignment align = HorizontalAlignment.Left)
    {
        // Less than one isn't worth a number here; where it comes from says all of it.
        string first = Numbers.Rounded(own), second = bonus < Amount.Of(1) && bonus > -Amount.Of(1) ? "" : Numbers.Change(bonus);
        float one = WidthAt(first, size), two = WidthAt(second, size * 3 / 4), fits = Math.Min(1, where.Size.X / (one + two + 1));
        float from = where.Position.X + (align == HorizontalAlignment.Center ? (where.Size.X - (one + two) * fits) / 2 : 0);
        Under.Text(first, new(from, where.Position.Y, one * fits + 1, where.Size.Y), size, Colours.Ink);
        if (second != "") Under.Text(second, new(from + one * fits + 1, where.Position.Y, two * fits + 1, where.Size.Y), size * 3 / 4, bonus > Amount.Zero ? Colours.High : Colours.Bad);
    }

    protected static float WidthAt(string text, int size, Weight weight = Weight.Heavy) => text == "" ? 0 : Type.Of(weight).GetStringSize(text, fontSize: size).X;

    internal static CarvingOf StripOf(Units.Standing standing, Star star) =>
        new($"carvings/units/{standing switch { Units.Standing.Merc or Units.Standing.Retired => "merc", Units.Standing.Captive => "captive", _ => "thrall" }}-{Rarities[star.Whole - 1]}{(star.IsHalf ? "-half" : "")}");
}
