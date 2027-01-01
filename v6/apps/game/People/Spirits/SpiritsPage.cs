using Godot;
using Misfits.Core;
using Misfits.Game.Fort.Page;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Fort.Page.Inside;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.Screens;
using Misfits.Units;
using Misfits.Views;
using Misfits.Week;

namespace Misfits.Game.People.Spirits;

/// <summary>
/// Morale, or Terror (concept-art.md): on top how much there is and what level it carries, below it every good of every need by tier, at the right the people, who
/// is held back first. A good that is pressed shows there who gets it.
/// </summary>
internal sealed partial class SpiritsPage : Control, IOpenPage
{
    private const float Edge = 30, Head = 62, HeadHigh = 78, Grid = 156, NeedsWide = 1290, NameWide = 236, People = 1352, PeopleWide = 540, Gap = 7, BannerHigh = 46;
    private const float LeastPlate = 62, MostPlate = 100;
    private readonly KitTools _kit;
    private readonly Playing _playing;
    private readonly Units.Standing _whose;
    private readonly Action<Id<Unit>> _opens;
    private readonly TopBar _bar;
    private readonly Control _top = new() { MouseFilter = MouseFilterEnum.Ignore }, _needs = new() { MouseFilter = MouseFilterEnum.Ignore };
    private readonly LongSheet _people = new();
    private readonly HoldBlock _hold;
    private readonly Toggle _eye;
    private readonly Words _locked = new("", TextSize.Strong, Weight.Heavy) { GivesWay = true };
    private CompanySpiritsView? _shown;
    private WhoGets? _who;
    private (Key<Needs.Need> Need, int Tier, Line Name)? _asked;

    /// <param name="opens">Opens somebody's own page.</param>
    public SpiritsPage(KitTools kit, Playing playing, Units.Standing whose, Action<Id<Unit>> opens, Action<Goes> goes, Action closes)
    {
        (_kit, _playing, _whose, _opens) = (kit, playing, whose, opens);
        _bar = new(kit, goes);
        _hold = new(kit, playing.Inside) { Visible = false };
        _eye = new(kit, "states-of-things-and-buildings/locked", Line.Of("spirits/hides"), () => { _eye!.IsOn = !_eye.IsOn; LayNeeds(); }) { HasEdge = true };
        Lie(this, _top, new(Edge, Head, 1660, HeadHigh));
        Lie(this, _hold, new(Edge, Grid, NeedsWide, HoldBlock.High));
        Lie(this, _needs, new(Edge, Grid, NeedsWide, 1080 - Grid - 14));
        Lie(this, _people, new(People, Grid, PeopleWide, 1080 - Grid - 14));
        Lie(this, _eye, new(1700, Head + 12, 50, 50));
        Lie(this, _locked, new(1754, Head + 12, 76, 50));
        Lie(this, new SignButton(kit, "cross", Line.Of("kit/close"), closes, 50), new(1842, Head + 12, 50, 50));
        AddChild(_bar);
    }

    public Units.Standing Whose => _whose;

    private bool IsMorale => _whose == Units.Standing.Merc;
    private string Sign => Signs.Numbers + (IsMorale ? "morale" : "terror");
    private Color Ink => IsMorale ? Colours.Good : Colours.Bad;

    public override void _Ready()
    {
        Resized += Lay;
        Lay();
    }

    public override void _Draw()
    {
        DrawRect(new(Vector2.Zero, Size), Colours.Paper);
        DrawRect(new(People - 16, Grid, 2, Size.Y - Grid - 20), Colours.Low with { A = .5f });
    }

    public void Show(FortPageView fort, Forecast? coming)
    {
        _bar.Show(fort.Bar);
        CompanySpiritsView? view = _playing.Game()?.CompanySpirits(_whose, IsMorale ? fort.Bar.Morale : fort.Bar.Terror);
        if (view == _shown && view is not null) return;
        _shown = view;
        _kit.Turns.Forget(this);
        LayTop();
        LayNeeds();
        LayPeople();
        ShowWho();
    }

    public bool StepBack()
    {
        if (_asked is null) return false;
        _asked = null;
        ShowWho();
        return true;
    }

    /// <summary>For the trial: who gets the first good that is there.</summary>
    internal void AskFirst()
    {
        if (_shown?.Needs.Where(row => row.Page is not null).SelectMany(row => row.Page!.Plates.Where(plate => plate.State == PlateState.On).Select(plate => (row, plate))).FirstOrDefault() is { row: { } row, plate: { } plate }) Press(row, plate);
    }

    private void LayTop()
    {
        foreach (Node old in _top.GetChildren()) old.QueueFree();
        if (_shown is not { } view)
        {
            Lie(_top, new Words(_kit, IsMorale ? Line.Of("spirits/no-mercs") : Line.Of("spirits/no-thralls"), TextSize.Heading), new(0, 0, 900, HeadHigh));
            return;
        }
        Lie(_top, new Icon(_kit, Sign, IsMorale ? Line.Of("people/morale") : Line.Of("people/terror")), new(0, 4, 68, 68));
        Lie(_top, new Words(Numbers.Rounded(view.Now), TextSize.Title, Weight.Heavy) { Align = HorizontalAlignment.Right, Ink = Colours.Faint }, new(70, 8, 92, 60));
        Lie(_top, new Arrow(), new(170, 26, 40, 26));
        Lie(_top, new Words(Numbers.Rounded(view.After), TextSize.Key, Weight.Heavy) { Ink = view.After < view.Now ? Colours.Bad : Colours.High }, new(218, 2, 120, 72));
        Lie(_top, new LevelRuler(view, Ink), new(350, 12, 1000, 60));
        float x = 1380;
        foreach ((string sign, Line says, Amount points) in new[] { ("company-numbers/good-mood", Line.Of("spirits/adds"), view.Adds), ("company-numbers/bad-mood", Line.Of("spirits/takes"), view.Takes) })
        {
            if (points == Amount.Zero) continue;
            Lie(_top, new Icon(_kit, sign, says), new(x, 14, 46, 46));
            Lie(_top, new Words(Numbers.Change(points), TextSize.Heading, Weight.Heavy) { Ink = points > Amount.Zero ? Colours.High : Colours.Bad }, new(x + 52, 12, 80, 50));
            x += 138;
        }
    }

    /// <summary>A row a need, its goods under the banners of their tiers. Where all the tiers are there, a need has two lines.</summary>
    private void LayNeeds()
    {
        foreach (Node old in _needs.GetChildren()) old.QueueFree();
        _hold.Visible = _shown?.Hold is not null;
        if (_shown is not { } view) return;
        if (view.Hold is { } hold) _hold.Show(hold);
        _locked.Text = $"{view.Needs.Sum(row => row.Page?.Plates.Count(plate => plate.State is PlateState.Locked or PlateState.ForSale) ?? 0)}";
        float top = view.Hold is null ? 0 : HoldBlock.High + 6, high = (_needs.Size.Y - top - BannerHigh) / view.Needs.Count;
        // What is far away is no use to anybody yet: V is seen from the first building at IV, VI from the first at V.
        int farthest = Math.Max(4, view.Needs.Max(row => row.Page is null ? 0 : row.Tier) + 1);
        NeedPlateView[] Of(NeedRowView row) => [.. (row.Page?.Plates ?? []).Where(plate => plate.Tier <= farthest && !(_eye.IsOn && plate.State is PlateState.Locked or PlateState.ForSale))];
        int[] tiers = [.. view.Needs.SelectMany(Of).Select(plate => plate.Tier).Distinct().Order()];
        int lines = 1;
        while (lines < 2 && Columns(lines).Sum() * (LeastPlate + Gap) > NeedsWide - NameWide) lines++;
        int[] columns = Columns(lines);
        float wide = Math.Min(MostPlate, (NeedsWide - NameWide + Gap) / Math.Max(1, columns.Sum()) - Gap), tall = Math.Min(MostPlate, (high - 8) / lines - 4);

        float x = NameWide;
        for (int i = 0; i < tiers.Length; i++)
        {
            Lie(_needs, new TierBanner(tiers[i], 30), new(x + (columns[i] * (wide + Gap) - Gap - 30) / 2, top, 30, BannerHigh));
            x += columns[i] * (wide + Gap);
        }
        foreach ((int at, NeedRowView row) in view.Needs.Index())
        {
            float y = top + BannerHigh + at * high;
            _kit.Turns.Take(this, () => LayRow(row, y));
        }

        int[] Columns(int of) => [.. tiers.Select(tier => view.Needs.Max(row => (Of(row).Count(plate => plate.Tier == tier) + of - 1) / of))];

        void LayRow(NeedRowView row, float y)
        {
            Lie(_needs, new ColorRect { Color = Colours.Low with { A = .4f }, MouseFilter = MouseFilterEnum.Ignore }, new(0, y, NeedsWide, 1));
            float side = Math.Min(76, high - 16);
            SignButton place = SignButton.WithIcon(_kit, Signs.Of(row.Building), row.Name, () => _playing.Inside(row.Building), side);
            if (row.Page is null) place.WhyNot = [Line.Of("spirits/not-built")];
            Lie(_needs, place, new(4, y + (high - side) / 2, side, side));
            Lie(_needs, new Words(_kit, row.Name, TextSize.Strong, Weight.Heavy) { GivesWay = true, Least = 14 }, new(side + 14, y + high / 2 - 38, NameWide - side - 20, 36));
            Lie(_needs, row.Page is null ? new Words(_kit, Line.Of("spirits/not-built"), TextSize.Small, Weight.Bold) { GivesWay = true, Ink = Colours.Faint }
                : row.Page.IsFree ? new Words(_kit, Line.Of("spirits/free"), TextSize.Small, Weight.Bold) { GivesWay = true, Ink = Colours.High }
                : new Words(Numbers.Change(row.Gives), TextSize.Heading, Weight.Heavy) { Ink = row.Gives > Amount.Zero ? Colours.High : Colours.Bad }, new(side + 14, y + high / 2 - 2, NameWide - side - 20, 40));
            float left = NameWide;
            for (int i = 0; i < tiers.Length; i++)
            {
                foreach ((int nth, NeedPlateView plate) in Of(row).Where(one => one.Tier == tiers[i]).Index())
                    Lie(_needs, new MoodPlate(_kit, plate, row.Page!.People, new(wide, tall), () => Press(row, plate)), new(left + nth % columns[i] * (wide + Gap), y + (high - lines * (tall + 4) + 4) / 2 + nth / columns[i] * (tall + 4), wide, tall));
                left += columns[i] * (wide + Gap);
            }
        }
    }

    private void Press(NeedRowView row, NeedPlateView plate)
    {
        if (plate.State is PlateState.Locked or PlateState.ForSale)
        {
            _playing.Inside(row.Building);
            return;
        }
        _asked = (row.Page!.Need, plate.Tier, plate.Name);
        ShowWho();
    }

    private void LayPeople()
    {
        Seq<CarriedView> people = _shown?.People ?? [];
        float wide = LongSheet.WideIn(PeopleWide);
        List<Control> parts = [];
        CarriedView[] held = [.. people.Where(one => one.IsHeld)], others = [.. people.Where(one => !one.IsHeld)];
        if (held.Length > 0) parts.Add(new Words(_kit, Line.Of("spirits/held-back", ("many", Amount.Of(held.Length))), TextSize.Plain, Weight.Heavy) { Ink = Colours.Bad, Size = new(wide, 36) });
        parts.AddRange(held.Select(one => new HeldRow(_kit, one, Ink, wide, () => _opens(one.Who.Unit))));
        if (held.Length > 0 && others.Length > 0) parts.Add(new Control { Size = new(wide, 14) });
        parts.AddRange(others.Chunk(FaceLine.InARow).Select(line => new FaceLine(_kit, line, who => _opens(who.Unit)) { Size = new(wide, FaceLine.High) }));
        // The woodcut stands in the empty space under them.
        string scene = IsMorale ? "scene-tavern" : "scene-yard";
        float scenic = InkPiece.HighAt(scene, wide), free = _people.Size.Y - parts.Sum(part => part.Size.Y) - scenic;
        if (people.Count > 0 && free > 40)
        {
            parts.Add(new Control { Size = new(wide, free - 30), MouseFilter = MouseFilterEnum.Ignore });
            parts.Add(new InkPiece(scene) { Size = new(wide, scenic) });
        }
        float was = _people.At;
        _people.Show(parts);
        _people.ScrollTo(was);
    }

    private void ShowWho()
    {
        NeedPageView? page = _shown?.Needs.FirstOrDefault(row => row.Page?.Need == _asked?.Need)?.Page;
        if (_asked is not { } asked || page?.Plates.FirstOrDefault(plate => plate.Tier == asked.Tier && plate.Name == asked.Name) is not { } now || _playing.Game() is not { } game)
        {
            _who?.QueueFree();
            (_who, _people.Visible) = (null, true);
            return;
        }
        if (_who is null) Lie(this, _who = new(_kit, does => _playing.Does(does), () => StepBack()), new(People - 6, Grid, PeopleWide + 6, 1080 - Grid - 14));
        _people.Visible = false;
        _who.Show(game.Serving(page, now), Sign, now.Gives);
    }

    private void Lay()
    {
        (_bar.Position, _bar.Size) = (Vector2.Zero, new(Size.X, TopBar.High));
        QueueRedraw();
    }

    private static void Lie(Control on, Control part, Rect2 where)
    {
        part.CustomMinimumSize = Vector2.Zero;
        on.AddChild(part);
        (part.Position, part.Size) = (where.Position, where.Size);
    }

    /// <summary>From what is to what will be.</summary>
    private sealed partial class Arrow : Control
    {
        public override void _Draw() => Drawn.Of("then").Stamp(this, new(Vector2.Zero, Size), Colours.Faint);
    }

    /// <summary>How much there is, with a mark at each level it is enough for; the next ones have their number.</summary>
    private sealed partial class LevelRuler : Control
    {
        private const int Ahead = 3;
        private const float Bar = 30;
        private readonly CompanySpiritsView _of;
        private readonly Color _ink;

        public LevelRuler(CompanySpiritsView of, Color ink) => (_of, _ink, MouseFilter) = (of, ink, MouseFilterEnum.Ignore);

        public override void _Draw()
        {
            int top = Math.Min(_of.ForLevel.Count, _of.Carries + Ahead);
            Amount whole = new(Math.Max(_of.ForLevel[top - 1].Hundredths * 105 / 100, Math.Max(_of.Now.Hundredths, _of.After.Hundredths)));
            Ruler.Paint(this, new(0, 0, Size.X, Bar), (_of.Now / whole).AsShare(), _ink, ((_of.After - _of.Now) / whole).AsShare());
            Font font = Kit.Type.Of(Weight.Heavy);
            for (int level = 1; level <= top; level++)
            {
                float at = Size.X * _of.ForLevel[level - 1].Hundredths / whole.Hundredths;
                DrawLine(new(at, 0), new(at, Bar), Colours.Ink, 2);
                if (level < _of.Carries) continue;
                DrawLine(new(at, 0), new(at, Bar + 4), level == _of.Carries ? Colours.Focus : Colours.Ink, 4);
                DrawString(font, new(at - 30, Bar + 26), $"{level}", HorizontalAlignment.Center, 60, 22, level == _of.Carries ? Colours.Focus : Colours.Ink);
            }
        }
    }
}
