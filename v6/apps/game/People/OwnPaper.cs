using Godot;
using Misfits.Core;
using Misfits.Game.Asked;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.People;

/// <summary>
/// The paper of somebody's own page (concept-art.md, "A unit's own page"): at the left the whole splash with who they are, in the middle what they can do, at the right how they are. What can be
/// pressed on it is the page's.
/// </summary>
internal sealed partial class OwnPaper : PersonPaper
{
    public const float SplashWide = 697, SplashHigh = 929, Strip = 50, Left = 772, MiddleWide = 516, Right = 1316, RightWide = 456;
    /// <summary>What the figure of somebody who waits for a word covers of the splash's foot.</summary>
    public const float FigureWide = 200;
    private const float Most = 92, Gap = 8, SkillsFrom = 122, SkillsHigh = 430;
    private readonly PictureBox _splash;
    private readonly Action<Topic> _asks;
    private readonly Control _spots = new() { MouseFilter = MouseFilterEnum.Ignore };
    private PersonPageView? _page;
    private string? _epithet, _attack;

    /// <param name="asks">Something on it was pressed.</param>
    public OwnPaper(KitTools kit, Action<Topic> asks) : this(kit, asks, new(kit, "icons/" + Signs.Is + "merc", fills: true)) { }

    private OwnPaper(KitTools kit, Action<Topic> asks, PictureBox splash) : base(kit, splash, _ => { })
    {
        (_splash, _asks) = (splash, asks);
        AddChild(_spots);
        (FocusMode, MouseDefaultCursorShape, MouseFilter) = (FocusModeEnum.None, CursorShape.Arrow, MouseFilterEnum.Pass);
    }

    /// <summary>Somebody who isn't ours yet (Who stays): the splash fills the whole height, their figure stands at its foot, and there is nothing at the right.</summary>
    public bool IsNewcomer { get; init; }
    /// <summary>The epithet was pressed. None: it is only read.</summary>
    public Action? PicksEpithet { private get; init; }
    /// <summary>The attribute their main skill goes by, lit for who is compared with others.</summary>
    public Key<AttributeKind>? Lit { private get; set; }

    /// <summary>So wide it is without what stands at the right of it.</summary>
    public const float WithoutRight = Left + MiddleWide;

    private float High => IsNewcomer ? Size.Y : SplashHigh;

    /// <param name="attack">What their attack is called. None: it has no name of its own.</param>
    public void Show(PersonPageView page, string? epithet, string? attack)
    {
        (_page, _epithet, _attack) = (page, epithet, attack);
        Show(page.Who, Lit is { } lit ? new(SortKind.Attribute, lit.Name) : SortBy.Level, isPicked: false);
        Again();
    }

    public override void _GuiInput(InputEvent happened) { }

    public override void _Draw() => DrawRect(new(Vector2.Zero, Size), Colours.Paper);

    protected override void Lay(PersonView person)
    {
        foreach (Node old in _spots.GetChildren()) old.QueueFree();
        if (_page is not { } page) return;
        Rect2 splash = new(0, 0, SplashWide, High);
        StripPlace = new(SplashWide, 0, Strip, High);
        (_splash.Key, _splash.Position, _splash.Size) = ($"people/{person.Look}/splash", splash.Position, splash.Size);
        Stamp(person, splash);
        Called(page, person);
        Attributes(person, new(Left, 18, MiddleWide, 84), isTall: true, isExact: true);
        for (int at = 0; at < page.Skills.Count; at++) Skill(page.Skills[at], at, page.Skills.Count);
        if (page.Attack is { } attack) Attack(attack);
        // Whoever retired has nothing that only somebody here has.
        if (IsNewcomer || person.Standing == Units.Standing.Retired) return;
        Health(page, person);
        if (page.Spirits is { } spirits) Spirits(spirits, person);
    }

    protected override void Stands(Topic what, Rect2 where) => _spots.AddChild(new Spot(Kit, () => _asks(what)) { Position = where.Position, Size = where.Size });

    /// <summary>Over the foot of the splash: what they are called and are like.</summary>
    private void Called(PersonPageView page, PersonView person)
    {
        const float Foot = 293, Edge = 24, Words = 128;
        float from = High - Foot;
        Between.Frame(new(0, from, SplashWide, Foot), Colours.Shade with { A = .7f }, Colors.Transparent, 0, 0);
        if (person.Captive is null) Over.Disc(LevelOf(person), new(72, from + 58), 42);
        float wide = Between.Text(person.Name, new(Words, from + 8, 400, 62), 54, Colours.OnDark);
        Between.Stars(new(Words + wide + 18, from + 22), 34, person.Star);
        if (page.IsLoveInterest) Sign("bonds/lovers", Line.Of("people/love-interest"), new(SplashWide - Edge - 44, from + 16, 44, 44));
        if (_epithet is not null)
        {
            float says = Between.Text($"“{_epithet}”", new(Words, from + 68, SplashWide - Words - Edge, 34), 26, Colours.Picked, Weight.Bold);
            if (PicksEpithet is { } picks) _spots.AddChild(new Spot(Kit, picks) { Position = new(Words - 4, from + 66), Size = new(says + 8, 38) });
        }
        float row = from + 108;
        Sign(Signs.Of(person.People), Line.Of($"units/peoples/{person.People}/name"), new(Edge, row, 34, 34));
        Stands(new Topic.OfPeople(person.People), new(Edge, row, 34, 34));
        Sign(Signs.Of(person.Gender), person.Gender == Units.Gender.Man ? Line.Of("people/man") : Line.Of("people/woman"), new(Edge + 38, row, 34, 34));
        Between.Text(Say(Line.Of("people/height", ("centimetres", Amount.Of(page.Height)), ("body", page.Body))), new(Edge + 82, row, 250, 34), 21, Colours.OnDark, Weight.Bold);
        if (page.Since is { } since) Between.Text(Say(since), new(SplashWide - Edge - 330, row, 330, 34), 21, Colours.OnDark, Weight.Bold, HorizontalAlignment.Right);
        Named(person, new(Edge, row + 46, SplashWide - 2 * Edge - (IsNewcomer ? FigureWide : 0), High - row - 58), Between);
    }

    /// <summary>A framed row: sign, name and stars over how far it is, and the level with what it is raised by.</summary>
    private void Skill(SkillLine line, int at, int count)
    {
        float each = Math.Min(Most + Gap, SkillsHigh / count), high = each - Gap;
        Rect2 row = new(Left, SkillsFrom + at * each, MiddleWide, high);
        SkillView of = line.Skill;
        Color rarity = Colours.Rarity(of.Star.Whole);
        Under.Frame(row, Colours.Card.Lerp(rarity, .12f), at == 0 ? rarity.Lerp(Colours.Ink, .25f) : Colours.Low, at == 0 ? 3 : 2);
        Stands(new Topic.OfSkill(of.Skill), row);
        float sign = high - 14, from = row.Position.X + sign + 18, number = 150, words = row.End.X - number - from - 10;
        Sign(Signs.Of(of.Skill), Line.Of($"units/skills/{of.Skill}/name"), new(row.Position.X + 9, row.Position.Y + 7, sign, sign));
        int size = (int)Math.Min(26, high * .34f);
        float name = Under.Text(Say(Line.Of($"units/skills/{of.Skill}/name")), new(from, row.Position.Y + high * .1f, words - 100, high * .44f), size, Colours.Ink);
        Under.Stars(new(from + name + 10, row.Position.Y + high * .2f), high * .26f, of.Star);
        Under.Ruler(new(from, row.Position.Y + high * .62f, words, high * .2f), line.ToNext, rarity);
        string own = Numbers.Rounded(Amount.Of(of.Own)), cap = line.Cap is { } most ? $"/{most}" : "";
        string bonus = of.Bonus < Amount.Of(1) && of.Bonus > -Amount.Of(1) ? "" : Numbers.Change(of.Bonus);
        float large = Under.Text(own, new(row.End.X - number, row.Position.Y, 62, high), (int)(high * .48f), of.IsAtCap ? Colours.Bad : Colours.Ink);
        float small = Under.Text(cap, new(row.End.X - number + large + 1, row.Position.Y + high * .1f, 46, high), (int)(high * .25f), Colours.Faint);
        if (bonus != "") Under.Text(bonus, new(row.End.X - number + large + small + 6, row.Position.Y + high * .1f, number - large - small - 12, high), (int)(high * .25f), of.Bonus > Amount.Zero ? Colours.High : Colours.Bad);
    }

    private void Attack(AttackView attack)
    {
        const float From = 574;
        Under.Frame(new(Left, From - 10, MiddleWide, 2), Colours.Low with { A = .6f }, Colors.Transparent, 0, 0);
        Sign(Signs.Of(attack.Class), Line.Of($"units/skills/{attack.Class}/name"), new(Left + 6, From + 8, 84, 84));
        Under.Text(_attack ?? Say(attack.Name), new(Left + 106, From + 2, MiddleWide - 110, 36), 28, Colours.Ink);
        Under.Text(Say(Line.Of("people/hits", ("hit", attack.Hit), ("every", attack.Every), ("second", attack.ASecond))), new(Left + 106, From + 38, MiddleWide - 110, 28), 20, Colours.Ink, Weight.Bold);
        Stands(new Topic.OfMove(attack.Move), new(Left, From, MiddleWide, 66));
        // What it is called in the rules, if it has a name of its own, and what changes it: each can be asked about.
        float x = Left + 106;
        foreach ((Topic thing, Line name) in attack.Mods.Select(mod => ((Topic)new Topic.OfChange(mod.Key), mod.Name)).Prepend((new Topic.OfMove(attack.Move), attack.Name)).Skip(_attack is null ? 1 : 0))
        {
            float wide = Math.Min(WidthAt(Say(name), 19) + 4, Left + MiddleWide - x);
            if (wide < 30) break;
            Under.Text(Say(name), new(x, From + 68, wide, 26), 19, Colours.Faint, Weight.Bold);
            Stands(thing, new(x - 4, From + 68, wide + 6, 27));
            x += wide + 18;
        }
    }

    /// <summary>XP, and under what makes their spirits: the relic, health, wage and where they work.</summary>
    private void Health(PersonPageView page, PersonView person)
    {
        if (person.Captive is null)
        {
            Sign(Signs.Numbers + "experience", Line.Of("people/to-next"), new(Right, 20, 42, 42));
            Under.Ruler(new(Right + 54, 30, RightWide - 54, 22), person.ToNext, Colours.Rarity(3));
        }
        const float Below = 556, Chip = 46;
        if (person.Captive is null) Relic(person, new(Right, Below - 8, 108, 108), Under, hasEmpty: true);
        float x = Right + 130;
        foreach ((string sign, Line name, Amount? many) in new[] { ("hp", Line.Of("people/health"), page.Hp), ("wages", Line.Of("people/wage"), page.Wage) })
        {
            if (many is not { } number) continue;
            string says = Numbers.Rounded(number);
            float wide = Chip + WidthAt(says, 24) + 14;
            Under.Frame(new(x, Below, wide, Chip), Colours.Card, Colours.Low);
            Sign(Signs.Numbers + sign, name, new(x + 5, Below + 5, Chip - 10, Chip - 10));
            Under.Text(says, new(x + Chip, Below, wide - Chip, Chip), 24, Colours.Ink);
            x += wide + 12;
        }
        if (person.Captive is null) Place(person, new(Right + 130, Below + 56, RightWide - 130, 44), 22);
        float y = Below + 112;
        if (page.Recovers is { } recovers)
        {
            Sign("time/weeks-left", Line.Of("people/recovers", ("weeks", Amount.Of(recovers.Weeks))), new(Right, y, 28, 28));
            Under.Text(Say(Line.Of("people/recovering", ("weeks", Amount.Of(recovers.Weeks)), ("lost", Numbers.Percent(-recovers.WorkLost)))), new(Right + 36, y, RightWide - 36, 28), 20, Colours.Ink, Weight.Bold);
            y += 32;
        }
        foreach (WoundLine wound in page.Wounds.Take(page.Recovers is null ? 3 : 2))
        {
            Stands(wound.Is, new(Right - 4, y - 1, RightWide + 4, 31));
            Sign(Signs.Is + "hurt", Line.Of("people/hurt"), new(Right, y, 28, 28));
            float name = Under.Text(Say(wound.Name), new(Right + 36, y, 260, 28), 20, Colours.Bad, Weight.Bold);
            Under.Stars(new(Right + 46 + name, y + 4), 19, wound.Star);
            y += 32;
        }
    }

    /// <summary>Morale or Terror toward what their level needs, and each thing that gives or takes.</summary>
    private void Spirits(SpiritsPageView spirits, PersonView person)
    {
        const float From = 74, List = 128, Row = 36;
        SpiritsSign(person, new(Right, From, 42, 42));
        Rect2 bar = new(Right + 54, From + 8, RightWide - 54, 26);
        Under.Ruler(bar, spirits.Needed > Amount.Zero ? (spirits.Now / spirits.Needed).AsShare() : Share.All, spirits.Now >= spirits.Needed ? Colours.Good : Colours.Bad);
        Over.Text(Say(Line.Of("people/of-needed", ("has", Whole(spirits.Now)), ("needed", Whole(spirits.Needed)))), bar, 20, Colours.Ink, align: HorizontalAlignment.Center);
        float half = (RightWide - 20) / 2;
        int most = 2 * (int)((540 - List) / Row);
        foreach ((int at, SpiritsReason reason) in spirits.Why.Take(most).Index())
        {
            Vector2 where = new(Right + at % 2 * (half + 20), List + at / 2 * Row);
            string points = Numbers.Change(reason.Points);
            float number = WidthAt(points, 20) + 2;
            if (reason.Is is { } thing) Stands(thing, new(where - new Vector2(4, 2), new(half + 8, 34)));
            Sign(reason.Is is { } own ? TopicSigns.Of(own, reason.Points > Amount.Zero) : Signs.Numbers + "morale", reason.Why, new(where, 30, 30));
            Under.Text(Say(reason.Why), new(where + new Vector2(36, 0), new(half - 40 - number, 30)), 19, Colours.Ink, Weight.Bold);
            Under.Text(points, new(where.X + half - number, where.Y, number, 30), 20, reason.Points > Amount.Zero ? Colours.High : Colours.Bad);
        }
    }

    /// <summary>Hundredths of Morale are of no use to anybody here.</summary>
    private static Amount Whole(Amount of) => Amount.Of((int)(of.Hundredths / 100));

    /// <summary>What lies over something printed that can be pressed: a light when the pointer is on it.</summary>
    internal sealed partial class Spot(KitTools kit, Action asks) : Pressable(kit, asks)
    {
        public override void _Draw()
        {
            Rect2 box = new(Vector2.Zero, Size);
            if (State is PressState.Under or PressState.Pressed) DrawRect(box, Colours.Picked with { A = .28f });
            DrawFocus(box.Grow(-2));
        }
    }
}
