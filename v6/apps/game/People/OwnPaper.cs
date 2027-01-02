using Godot;
using Misfits.Content;
using Misfits.Core;
using Misfits.Epithets;
using Misfits.Game.Asked;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.People;

/// <summary>
/// The paper of somebody's own page (concept-art.md, "A unit's own page"): at the left the whole splash with who they are, in the middle what they can do, at the right how they are, and behind
/// it all a woodcut in the colours of their clothes. What can be pressed on it is the page's.
/// </summary>
internal sealed partial class OwnPaper : PersonPaper
{
    private const float Most = 92, Gap = 8, Foot = 293;
    private readonly OwnPlan _plan;
    private readonly PictureBox _splash;
    private readonly PaperDrawing _drawing;
    private readonly Action<Topic> _asks;
    private readonly Control _spots = new() { MouseFilter = MouseFilterEnum.Ignore };
    private PersonPageView? _page;
    private string? _epithet, _attack;

    /// <param name="asks">Something on it was pressed.</param>
    public OwnPaper(KitTools kit, OwnPlan plan, Action<Topic> asks) : this(kit, plan, asks, new(kit, "icons/" + Signs.Is + "merc", fills: true)) { }

    private OwnPaper(KitTools kit, OwnPlan plan, Action<Topic> asks, PictureBox splash) : base(kit, splash, _ => { })
    {
        (_plan, _splash, _asks, _drawing) = (plan, splash, asks, new(kit));
        AddChild(_drawing);
        MoveChild(_drawing, 0);
        AddChild(_spots);
        (FocusMode, MouseDefaultCursorShape, MouseFilter) = (FocusModeEnum.None, CursorShape.Arrow, MouseFilterEnum.Pass);
    }

    /// <summary>The epithet was pressed. None: it is only read.</summary>
    public Action? PicksEpithet { private get; init; }
    /// <summary>The attribute their main skill goes by, lit for who is compared with others.</summary>
    public Key<AttributeKind>? Lit { private get; set; }

    private bool IsNewcomer => _plan == OwnPlan.Newcomer;

    public void Show(PersonPageView page, Reading game, PeopleWords words)
    {
        (_page, _epithet, _attack) = (page, page.Epithet is { } epithet && !IsNewcomer ? Say(Line.Of("kit/name", ("name", epithet))) : null, page.Attack is null ? null : words.AttackNameOf(game, page.Who.Unit));
        Show(page.Who, Lit is { } lit ? new(SortKind.Attribute, lit.Name) : SortBy.Level, isPicked: false);
        Again();
    }

    public override void _GuiInput(InputEvent happened) { }

    public override void _Draw() { }

    protected override void Lay(PersonView person)
    {
        foreach (Node old in _spots.GetChildren()) old.QueueFree();
        if (_page is not { } page) return;
        Rect2 splash = new(0, 0, _plan.Splash, Size.Y);
        StripPlace = new(splash.End.X, 0, OwnPlan.Strip, Size.Y);
        // Neither picture runs under the strip (D-1103 point 2482).
        (_drawing.Position, _drawing.Size) = (new(splash.End.X + OwnPlan.Strip, 0), new(Size.X - splash.End.X - OwnPlan.Strip, Size.Y));
        _drawing.Show(page);
        Under.Glow = _drawing.Paper with { A = .9f };
        (_splash.Key, _splash.Position, _splash.Size) = ($"people/{person.Look}/splash", splash.Position, splash.Size);
        Stamp(person, splash, corner: new(splash.End.X - 14, Size.Y - Foot - 8));
        Called(page, person);
        Attributes(person, new(_plan.Left, 18, _plan.MiddleWide, 84), isTall: true, isExact: true);
        for (int at = 0; at < page.Skills.Count; at++) Skill(page.Skills[at], at, page.Skills.Count);
        if (page.Attack is { } attack) Attack(attack);
        if (_plan.RightWide == 0) return;
        Health(page, person);
        if (page.Spirits is { } spirits) Spirits(spirits, person);
    }

    protected override void Stands(Topic what, Rect2 where) => _spots.AddChild(new Spot(Kit, () => _asks(what)) { Is = what, Position = where.Position, Size = where.Size });

    /// <summary>Over the foot of the splash: what they are called and are like.</summary>
    private void Called(PersonPageView page, PersonView person)
    {
        const float Edge = 24, Kind = 74;
        float from = Size.Y - Foot;
        Color shade = Colours.Shade with { A = .78f };
        Between.Fade(new(0, from - 90, _plan.Splash, 130), shade);
        Between.Frame(new(0, from + 40, _plan.Splash, Foot - 40), shade, Colors.Transparent, 0, 0);
        Sign(Signs.Is + person.Standing switch { Units.Standing.Merc => "merc", Units.Standing.Captive => "captive", _ => "thrall" }, null, new(Edge - 6, from + 20, Kind, Kind));
        if (person.Captive is null) Over.Disc(LevelOf(person), new(Edge + Kind + 34, from + 58), 34);
        float words = person.Captive is null ? Edge + Kind + 84 : Edge + Kind + 12;
        float wide = Between.Text(person.Name, new(words, from + 8, 400, 62), 54, Colours.OnDark);
        Between.Stars(new(words + wide + 18, from + 22), 34, person.Star);
        if (page.IsLoveInterest) Sign("bonds/lovers", Line.Of("people/love-interest"), new(_plan.Splash - Edge - 44, from + 16, 44, 44));
        if (_epithet is not null)
        {
            float says = Between.Text($"“{_epithet}”", new(words, from + 68, _plan.Splash - words - Edge, 34), 26, Colours.Picked, Weight.Bold);
            if (PicksEpithet is { } picks) _spots.AddChild(new Spot(Kit, picks) { Is = _page!.Epithet is OwnEpithet own ? new Topic.OfEpithet(own.Epithet) : null, Position = new(words - 4, from + 66), Size = new(says + 8, 38) });
        }
        float row = from + 108;
        Sign(Signs.Of(person.People), Line.Of($"units/peoples/{person.People}/name"), new(Edge, row, 34, 34), new Topic.OfPeople(person.People));
        Stands(new Topic.OfPeople(person.People), new(Edge, row, 34, 34));
        Sign(Signs.Of(person.Gender), person.Gender == Units.Gender.Man ? Line.Of("people/man") : Line.Of("people/woman"), new(Edge + 38, row, 34, 34));
        float tall = Between.Text(Say(Line.Of("people/height", ("centimetres", Amount.Of(page.Height)), ("body", page.Body))), new(Edge + 82, row, 250, 34), 21, Colours.OnDark, Weight.Bold);
        if (page.Since is { } since) Between.Text(Say(since), new(Edge + 82 + tall + 26, row, _plan.Splash - 2 * Edge - 108 - tall - _plan.Figure, 34), 21, Colours.OnDark, Weight.Bold);
        Named(person, new(Edge, row + 46, _plan.Splash - 2 * Edge - _plan.Figure, Size.Y - row - 58), Between);
    }

    /// <summary>A framed row: sign, name and stars over how far it is, and the level with what it is raised by.</summary>
    private void Skill(SkillLine line, int at, int count)
    {
        float each = Math.Min(Most + Gap, _plan.SkillsHigh / count), high = each - Gap;
        Rect2 row = new(_plan.Left, OwnPlan.SkillsFrom + at * each, _plan.MiddleWide, high);
        SkillView of = line.Skill;
        Color rarity = Colours.Rarity(of.Star.Whole);
        // An outline and no ground: the drawing runs through (D-1103 point 2485).
        Under.Lines("row-frame", row, at == 0 ? rarity.Lerp(Colours.Ink, .25f) : Colours.Low);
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
        float from = _plan.AttackFrom;
        Texture2D line = Printed.Of("page-line");
        float high = _plan.MiddleWide * line.GetHeight() / line.GetWidth();
        Under.Picture(line, new(_plan.Left, from - 14 - high / 2, _plan.MiddleWide, high));
        Sign(Signs.Of(attack.Class), Line.Of($"units/skills/{attack.Class}/name"), new(_plan.Left + 6, from + 8, 84, 84));
        Under.Text(_attack ?? Say(attack.Name), new(_plan.Left + 106, from + 2, _plan.MiddleWide - 110, 36), 28, Colours.Ink);
        Under.Text(Say(Line.Of("people/hits", ("hit", attack.Hit), ("every", attack.Every), ("second", attack.ASecond))), new(_plan.Left + 106, from + 38, _plan.MiddleWide - 110, 28), 20, Colours.Ink, Weight.Bold);
        Stands(new Topic.OfMove(attack.Move), new(_plan.Left, from, _plan.MiddleWide, 66));
        // What it is called in the rules, if it has a name of its own, and what changes it: each can be asked about.
        float x = _plan.Left + 106;
        foreach ((Topic thing, Line name) in attack.Mods.Select(mod => ((Topic)new Topic.OfChange(mod.Key), mod.Name)).Prepend((new Topic.OfMove(attack.Move), attack.Name)).Skip(_attack is null ? 1 : 0))
        {
            float wide = Math.Min(WidthAt(Say(name), 19) + 4, _plan.Left + _plan.MiddleWide - x);
            if (wide < 30) break;
            Under.Text(Say(name), new(x, from + 68, wide, 26), 19, Colours.Faint, Weight.Bold);
            Stands(thing, new(x - 4, from + 68, wide + 6, 27));
            x += wide + 18;
        }
    }

    /// <summary>XP, and under what makes their spirits: the relic, health, wage and where they work.</summary>
    private void Health(PersonPageView page, PersonView person)
    {
        if (person.Captive is null)
        {
            Sign(Signs.Numbers + "experience", Line.Of("people/to-next"), new(_plan.Right, _plan.Top, 42, 42));
            Under.Carved(new(_plan.Right + 50, _plan.Top + 6, _plan.RightWide - 50, 30), person.ToNext, Colours.Rarity(3));
        }
        else if (_plan == OwnPlan.Popup)
        {
            Obeying(person.Captive, 20, new(_plan.Right, _plan.Top, _plan.RightWide, 42));
            Sign(Signs.Numbers + "gold", Line.Of("people/price"), new(_plan.Right, _plan.Top + 60, 42, 42));
            Under.Text(Numbers.Rounded(person.Captive.Price), new(_plan.Right + 52, _plan.Top + 60, 200, 42), 28, Colours.Ink);
        }
        const float Chip = 46;
        float below = _plan.Below;
        if (person.Captive is null) Relic(person, new(_plan.Right, below - 8, 108, 108), Under, hasEmpty: true);
        float x = _plan.Right + 130;
        foreach ((string sign, Line name, Amount? many) in new[] { ("hp", Line.Of("people/health"), page.Hp), ("wages", Line.Of("people/wage"), page.Wage) })
        {
            if (many is not { } number) continue;
            string says = Numbers.Rounded(number);
            float wide = Chip + WidthAt(says, 24) + 14;
            Under.Frame(new(x, below, wide, Chip), Colours.Card, Colours.Low);
            Sign(Signs.Numbers + sign, name, new(x + 5, below + 5, Chip - 10, Chip - 10));
            Under.Text(says, new(x + Chip, below, wide - Chip, Chip), 24, Colours.Ink);
            x += wide + 12;
        }
        if (person.Captive is null) Place(person, new(_plan.Right + 130, below + 56, _plan.RightWide - 130, 44), 22);
        float y = below + 112;
        if (page.Recovers is { } recovers)
        {
            Sign("time/weeks-left", Line.Of("people/recovers", ("weeks", Amount.Of(recovers.Weeks))), new(_plan.Right, y, 28, 28));
            Under.Text(Say(Line.Of("people/recovering", ("weeks", Amount.Of(recovers.Weeks)), ("lost", Numbers.Percent(-recovers.WorkLost)))), new(_plan.Right + 36, y, _plan.RightWide - 36, 28), 20, Colours.Ink, Weight.Bold);
            y += 32;
        }
        foreach (WoundLine wound in page.Wounds.Take(page.Recovers is null ? 3 : 2))
        {
            Stands(wound.Is, new(_plan.Right - 4, y - 1, _plan.RightWide + 4, 31));
            Sign(Signs.Is + "hurt", Line.Of("people/hurt"), new(_plan.Right, y, 28, 28));
            float name = Under.Text(Say(wound.Name), new(_plan.Right + 36, y, 260, 28), 20, Colours.Bad, Weight.Bold);
            Under.Stars(new(_plan.Right + 46 + name, y + 4), 19, wound.Star);
            y += 32;
        }
    }

    /// <summary>Morale or Terror toward what their level needs, and on their page each thing that gives or takes.</summary>
    private void Spirits(SpiritsPageView spirits, PersonView person)
    {
        const float Row = 36;
        float from = _plan.Top + 54, list = from + 54;
        SpiritsSign(person, new(_plan.Right, from, 42, 42));
        Rect2 bar = new(_plan.Right + 50, from + 4, _plan.RightWide - 50, 34);
        Under.Carved(bar, spirits.Needed > Amount.Zero ? (spirits.Now / spirits.Needed).AsShare() : Share.All, spirits.Now >= spirits.Needed ? Colours.Good : Colours.Bad);
        Over.Text(Say(Line.Of("people/of-needed", ("has", Whole(spirits.Now)), ("needed", Whole(spirits.Needed)))), bar, 20, Colours.Ink, align: HorizontalAlignment.Center);
        if (_plan != OwnPlan.Page) return;
        float half = (_plan.RightWide - 20) / 2;
        int most = 2 * (int)((_plan.Below - 16 - list) / Row);
        foreach ((int at, SpiritsReason reason) in spirits.Why.Take(most).Index())
        {
            Vector2 where = new(_plan.Right + at % 2 * (half + 20), list + at / 2 * Row);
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
