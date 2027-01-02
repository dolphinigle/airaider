using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Inside;

/// <summary>What the player wants of the good that is picked: once Auto is bought, whether Auto may make it; and with its second step where the making ends (D-1103 point 1224), how much there should always be, and what goes first.</summary>
internal sealed partial class Wishes : Control
{
    private const int Step = 10;
    private const float High = 46;

    public Wishes(KitTools kit, TilesView view, int brush, Vector2 size, Action<Command> does)
    {
        (Size, MouseFilter) = (size, MouseFilterEnum.Ignore);
        BrushView of = view.Brushes[brush];
        bool isAuto = view.Auto is { Level: > 0, IsOn: true }, knowsLimits = view.Auto.Level > 1;
        HBoxContainer upper = Row(0), lower = Row(High + 4);
        upper.AddChild(new Icon(kit, "goods/" + of.Good.Good, null) { CustomMinimumSize = new(40, 40) });
        upper.AddChild(new Words(kit, of.Good.Name, TextSize.Plain, Weight.Heavy) { GivesWay = true, SizeFlagsHorizontal = SizeFlags.ExpandFill });
        if (knowsLimits) AddLimit(upper, Line.Of("fort-page/inside/stop-at"), of.Auto.Until, to => does(view.Until(brush, to)), hasNone: true);
        if (isAuto) lower.AddChild(new Tick(kit, Line.Of("fort-page/inside/auto-may"), of.Auto.May, () => does(view.May(brush, !of.Auto.May))));
        lower.AddChild(new Control { SizeFlagsHorizontal = SizeFlags.ExpandFill, MouseFilter = MouseFilterEnum.Ignore });
        if (!isAuto || !knowsLimits) return;
        AddLimit(lower, Line.Of("fort-page/inside/at-least"), of.Auto.AtLeast, to => does(view.AtLeast(brush, to ?? Amount.Zero)), hasNone: false);
        lower.AddChild(new Words(kit, Line.Of("fort-page/inside/first"), TextSize.Small, Weight.Bold) { GivesWay = false });
        for (int one = 1; one <= view.Auto.HighestPriority; one++)
        {
            int priority = one;
            lower.AddChild(new Turn(kit, one, of.Auto.Priority == one, () => does(view.First(brush, priority))));
        }

        HBoxContainer Row(float top)
        {
            HBoxContainer row = new() { Position = new(0, top), Size = new(size.X, High) };
            row.AddThemeConstantOverride("separation", 8);
            AddChild(row);
            return row;
        }

        void AddLimit(HBoxContainer row, Line name, Amount? now, Action<Amount?> sets, bool hasNone)
        {
            row.AddChild(new Words(kit, name, TextSize.Small, Weight.Bold));
            Amount is_ = now ?? Amount.Zero;
            bool canLess = now is not null && (hasNone || is_ > Amount.Zero);
            SignButton less = new(kit, "minus", Line.Of("fort-page/inside/less"), () => { if (canLess) sets(is_ > Amount.Of(Step) ? is_ - Amount.Of(Step) : hasNone ? null : Amount.Zero); }, 38);
            row.AddChild(less);
            row.AddChild(new Words(now is null ? "–" : Numbers.Rounded(is_), TextSize.Plain, Weight.Heavy) { Align = HorizontalAlignment.Center, CustomMinimumSize = new(56, 0) });
            row.AddChild(new SignButton(kit, "plus", Line.Of("fort-page/inside/more"), () => sets(is_ + Amount.Of(Step)), 38));
        }
    }

    /// <summary>A number of a few, one of them chosen.</summary>
    private sealed partial class Turn : Pressable
    {
        private readonly bool _isOn;

        public Turn(KitTools kit, int number, bool isOn, Action does) : base(kit, does)
        {
            (_isOn, CustomMinimumSize) = (isOn, new(36, 38));
            SizeFlagsVertical = SizeFlags.ShrinkCenter;
            AddChild(new Words($"{number}", TextSize.Plain, Weight.Heavy) { Align = HorizontalAlignment.Center, Ink = isOn ? Colours.Card : Colours.Ink, Size = new(36, 38) });
        }

        public override void _Draw()
        {
            Rect2 box = new(Vector2.Zero, Size);
            DrawRect(box, _isOn ? Colours.Good : State == PressState.Under ? Colours.PickedCard : Colours.Card);
            DrawRect(box.Grow(-1), Colours.Ink, false, 2);
            DrawFocus(box.Grow(-4));
        }
    }
}
