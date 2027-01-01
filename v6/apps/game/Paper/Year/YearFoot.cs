using Godot;
using Misfits.Calendar;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.Paper.Year;

/// <summary>Under a year's page: the years before and after, its seasons to jump to, and the way back.</summary>
internal sealed partial class YearFoot : Control
{
    private const float YearWide = 420, Arrow = 52, BackWide = 320, Edge = 14;
    private readonly KitTools _kit;
    private readonly Words _year = new("", TextSize.Strong, Weight.Heavy) { Align = HorizontalAlignment.Center, GivesWay = true };
    private readonly SignButton _before, _after;
    private readonly SeasonTab[] _seasons;
    private readonly InkButton _back;

    public YearFoot(KitTools kit, IReadOnlyList<Named<Season>> seasons, Action<Key<Season>> goes, Action<int> turns, Action closes)
    {
        _kit = kit;
        _before = new(kit, "arrow", Line.Of("paper/year-before"), () => turns(-1), Arrow);
        _after = new(kit, "arrow", Line.Of("paper/year-after"), () => turns(1), Arrow) { IsMirrored = true };
        _seasons = [.. seasons.Select(season => new SeasonTab(kit, season, () => goes(season.Key)))];
        _back = new(kit, Line.Of("paper/back"), closes, TextSize.Strong, hasHand: false);
        foreach (Control part in new Control[] { _year, _before, _after, _back }.Concat(_seasons)) AddChild(part);
        Resized += Place;
    }

    public override void _Ready() => Place();

    public void Show(Line year, bool canGoBack, bool canGoOn)
    {
        _year.Text = _kit.Book.Say(year);
        (_before.Visible, _after.Visible) = (canGoBack, canGoOn);
    }

    /// <summary>These seasons have begun.</summary>
    public void Offer(IReadOnlyCollection<Key<Season>> begun)
    {
        foreach (SeasonTab tab in _seasons) tab.WhyNot = begun.Contains(tab.Season) ? [] : [Line.Of("paper/not-yet")];
    }

    /// <summary>It is in sight now.</summary>
    public void Mark(Key<Season>? season)
    {
        foreach (SeasonTab tab in _seasons) tab.IsHere = tab.Season == season;
    }

    public override void _Draw()
    {
        DrawRect(new(Vector2.Zero, Size), Colours.Paper);
        PrintedRule.Double(this, 0, Size.X, 1);
    }

    private void Place()
    {
        float middle = (Size.Y - Arrow) / 2 + 3, each = (Size.X - YearWide - BackWide - 2 * Edge) / _seasons.Length;
        (_before.Position, _before.Size) = (new(Edge, middle), new(Arrow, Arrow));
        (_after.Position, _after.Size) = (new(YearWide - Arrow - Edge, middle), new(Arrow, Arrow));
        (_year.Position, _year.Size) = (new(Edge + Arrow, 6), new(YearWide - 2 * (Edge + Arrow), Size.Y - 6));
        for (int i = 0; i < _seasons.Length; i++) (_seasons[i].Position, _seasons[i].Size) = (new(YearWide + i * each, 8), new(each, Size.Y - 8));
        (_back.Position, _back.Size) = (new(Size.X - BackWide - Edge, 13), new(BackWide, Size.Y - 21));
    }

    private sealed partial class SeasonTab : Pressable
    {
        private readonly Words _name;

        public SeasonTab(KitTools kit, Named<Season> season, Action does) : base(kit, does)
        {
            Season = season.Key;
            AddChild(_name = new(kit.Book.Say(season.Name).ToUpperInvariant(), TextSize.Strong, Weight.Heavy) { Align = HorizontalAlignment.Center, GivesWay = true });
            Resized += () => _name.Size = Size;
        }

        public Key<Season> Season { get; }
        public bool IsHere { get; set { if (field != value) { field = value; Changed(); } } }

        public override void _Draw()
        {
            if (IsHere) DrawRect(new(Vector2.Zero, Size), Colours.Dark);
            else if (State is PressState.Under or PressState.Pressed) DrawRect(new(Vector2.Zero, Size), Colours.Sunk);
            DrawLine(new(Size.X, 6), new(Size.X, Size.Y - 6), Colours.Ink, 1);
            DrawFocus(new(Vector2.Zero, Size));
        }

        protected override void Changed()
        {
            if (_name is not null) _name.Ink = IsHere ? Colours.OnDark : State == PressState.Impossible ? Colours.Faint with { A = .5f } : Colours.Ink;
            base.Changed();
        }
    }
}
