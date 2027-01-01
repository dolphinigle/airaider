using Godot;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Game.Fort.Page.Jobs;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Aside;

/// <summary>A room that was pressed in the Jobs or the Toggles layer, large at the side: how its work comes together, then what the layer is about.</summary>
internal abstract partial class RoomPanel : SidePanel
{
    private readonly KitTools _kit;
    private readonly Key<BuildingKind> _building;
    private readonly Action<Key<BuildingKind>> _inside;

    protected RoomPanel(KitTools kit, Key<BuildingKind> building, Line name, int tier, string picture, WorkSumView? sum, Action closes, Action<Key<BuildingKind>> inside) : base(kit, picture, Line.Of("kit/close"), closes)
    {
        (_kit, _building, _inside) = (kit, building, inside);
        Rows.AddChild(Row(new TierBanner(tier, 34), new Words(kit, name, TextSize.Heading, Weight.Heavy) { Ink = Colours.OnDark, GivesWay = true, SizeFlagsHorizontal = SizeFlags.ExpandFill }));
        if (sum is null) return;
        HBoxContainer line = Row(new Icon(kit, sum.Skill is { } skill ? Signs.Of(skill.Key) : Signs.Numbers + "manpower", sum.Skill?.Name), Number(Numbers.Exact(sum.Work)), Number(Numbers.Times(sum.Effectiveness)), Number("="),
            new Icon(kit, Signs.Numbers + "work", null), Number(Numbers.Exact(sum.Output)));
        Rows.AddChild(line);
    }

    /// <summary>The last row: into the building.</summary>
    protected void AddInside()
    {
        Rows.AddChild(Room());
        Rows.AddChild(new WordButton(_kit, Line.Of("fort-page/build/inside"), () => _inside(_building), icon: Signs.Of(_building)));
    }

    private static Words Number(string says) => new(says, TextSize.Strong, Weight.Heavy) { Ink = Colours.OnDark };
}

/// <summary>Its people and its goods.</summary>
internal sealed partial class JobsPanel : RoomPanel
{
    /// <summary>The cards of its places.</summary>
    public IReadOnlyList<SeatCard> Seats => _seats;

    private const int InARow = 5;
    private readonly List<SeatCard> _seats = [];

    public JobsPanel(KitTools kit, BuildingPlateView view, MakerView? makes, string picture, WorkSumView? sum, Action closes, Action<Key<BuildingKind>> inside) : base(kit, view.Building, view.Name, view.Tier, picture, sum, closes, inside)
    {
        GridContainer seats = new() { Columns = InARow };
        seats.AddThemeConstantOverride("h_separation", 8);
        seats.AddThemeConstantOverride("v_separation", 8);
        _seats.AddRange(view.Seats.Select(seat => new SeatCard(kit, seat)));
        foreach (SeatCard seat in _seats) seats.AddChild(seat);
        Rows.AddChild(seats);
        foreach (GoodView good in makes?.Goods ?? [])
        {
            Color ink = good.IsOut ? Colours.OutOnDark : good.IsShort ? Colours.ShortOnDark : Colours.OnDark;
            Rows.AddChild(Row(new Icon(kit, "goods/" + good.Good, null, IconSize.Small), new Words(kit, good.Name, TextSize.Small, Weight.Bold) { Ink = ink, GivesWay = true, SizeFlagsHorizontal = SizeFlags.ExpandFill },
                new Words(Numbers.Rounded(good.Stock), TextSize.Plain, Weight.Heavy) { Ink = ink, Align = HorizontalAlignment.Right, CustomMinimumSize = new(64, 0) },
                new Words(good.Change == Amount.Zero ? "" : Numbers.Change(good.Change), TextSize.Small, Weight.Heavy) { Ink = good.Change < Amount.Zero ? Colours.BadOnDark : Colours.GoodOnDark, CustomMinimumSize = new(58, 0) }));
        }
        AddInside();
    }
}

/// <summary>Its toggles, each with every strength, what it takes and what is left; one that isn't bought is bought here.</summary>
internal sealed partial class TogglesPanel : RoomPanel
{
    private const float GoodSide = 62;
    private readonly KitTools _kit;
    private readonly Action<Command> _does;

    public TogglesPanel(KitTools kit, TogglesOfView view, Seq<GoodView> goods, string picture, WorkSumView? sum, Action<Command> does, Action closes, Action<Key<BuildingKind>> inside) : base(kit, view.Building, view.Name, view.Tier, picture, sum, closes, inside)
    {
        (_kit, _does) = (kit, does);
        foreach (ToggleView toggle in view.Toggles) Rows.AddChild(Of(toggle, goods.FirstOrDefault(good => good.Good == toggle.Good.Key)));
        AddInside();
    }

    private PanelContainer Of(ToggleView toggle, GoodView? good)
    {
        StyleBoxFlat ground = new() { BgColor = Colors.White with { A = .07f }, BorderColor = toggle.State switch { ToggleState.On => Colours.GoodOnDark, ToggleState.Out => Colours.OutOnDark, _ => Colours.Iron }, AntiAliasing = true };
        ground.SetBorderWidthAll(2);
        ground.SetCornerRadiusAll(8);
        ground.SetContentMarginAll(9);
        PanelContainer box = new();
        box.AddThemeStyleboxOverride("panel", ground);

        VBoxContainer rows = new() { SizeFlagsHorizontal = SizeFlags.ExpandFill };
        rows.AddThemeConstantOverride("separation", 7);
        Words name = new(_kit, toggle.Good.Name, TextSize.Plain, Weight.Heavy) { Ink = Colours.OnDark, GivesWay = true, SizeFlagsHorizontal = SizeFlags.ExpandFill };
        Control end = toggle.State switch
        {
            ToggleState.Locked => Row(new TierBanner(toggle.Tier, 30), new Icon(_kit, "states-of-things-and-buildings/locked", null)),
            ToggleState.ForSale => new WordButton(_kit, Line.Of("fort-page/toggles/buy"), () => _does(toggle.Does!), Deed.Main, ButtonSize.Small, icon: "buttons/buy") { WhyNot = toggle.Does is null ? Missing(toggle) : [] },
            _ => new Kit.Pieces.Switch(_kit, toggle.State != ToggleState.Off, _ => _does(toggle.Does!)),
        };
        rows.AddChild(Row(name, end));
        HBoxContainer steps = Row();
        foreach (StepView step in toggle.Steps) steps.AddChild(new StrengthButton(_kit, step, isOwned: toggle.State is not (ToggleState.ForSale or ToggleState.Locked), () => { if (step.Does is { } does) _does(does); }));
        rows.AddChild(steps);
        if (toggle.State == ToggleState.ForSale) rows.AddChild(Build.Prices.Large(_kit, toggle.Price));
        else if (toggle.State != ToggleState.Locked)
            rows.AddChild(Row(new Words(_kit, Line.Of("fort-page/toggles/takes", ("howMuch", toggle.Now.Takes)), TextSize.Small, Weight.Bold) { Ink = Colours.OnDark, GivesWay = true, SizeFlagsHorizontal = SizeFlags.ExpandFill },
                new Words(_kit, toggle.State == ToggleState.Resting ? Line.Of("fort-page/toggles/rests") : Line.Of("fort-page/toggles/left", ("stock", good?.Stock ?? Amount.Zero)), TextSize.Small, Weight.Bold) { Ink = toggle.State == ToggleState.Out ? Colours.OutOnDark : Colours.OnDark }));

        Icon picture = new(_kit, "goods/" + toggle.Good.Key, null) { CustomMinimumSize = new(GoodSide, GoodSide) };
        if (toggle.State is ToggleState.Off or ToggleState.Locked) picture.Material = Colours.Locked;
        box.AddChild(Row(picture, rows));
        return box;
    }

    private static Seq<Line> Missing(ToggleView toggle) => [Line.Of("stock/short-of", ("what", toggle.Price.Where(price => price.IsShort).Select(price => price.Name).Aggregate((one, next) => Line.Of("stock/and-also", ("first", one), ("next", next)))))];

    /// <summary>A strength: the one it runs at is filled, one that can't be had yet is faint.</summary>
    private sealed partial class StrengthButton : Pressable
    {
        private readonly StepView _step;
        private readonly bool _isOwned;

        public StrengthButton(KitTools kit, StepView step, bool isOwned, Action does) : base(kit, does)
        {
            (_step, _isOwned, CustomMinimumSize) = (step, isOwned, new(74, 34));
            bool isPossible = isOwned && (step.IsChosen || step.Does is not null);
            if (!isPossible) (FocusMode, MouseFilter) = (FocusModeEnum.None, MouseFilterEnum.Ignore);
            AddChild(new Words(Numbers.Percent(step.Gives), TextSize.Small, Weight.Heavy) { Ink = isOwned && step.IsChosen ? Colours.Ink : Colours.OnDark with { A = isPossible ? 1 : .5f }, Align = HorizontalAlignment.Center, Size = CustomMinimumSize });
        }

        public override void _Draw()
        {
            Rect2 box = new(Vector2.Zero, Size);
            if (_isOwned && _step.IsChosen) DrawRect(box, Colours.Lit);
            else if (State is PressState.Under or PressState.Pressed) DrawRect(box, Colors.White with { A = .16f });
            DrawRect(box, _step.Does is null && !_step.IsChosen ? Colours.Iron with { A = .5f } : Colours.Gilt, false, 1.5f);
            DrawFocus(box.Grow(-3));
        }
    }
}
