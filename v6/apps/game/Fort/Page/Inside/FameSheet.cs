using Godot;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Inside;

/// <summary>The sheet of a building that earns Prestige (picture screens/building-10-museum): the sum, where it comes from, and what the building counts with what that is worth.</summary>
internal sealed partial class FameSheet : InsideSheet
{
    private const float Gap = 12, RowHigh = 56, AboutHigh = 84;
    private readonly KitTools _kit;
    private readonly Playing _playing;
    private InsideView? _view;

    public FameSheet(KitTools kit, Playing playing)
    {
        (_kit, _playing, MouseFilter) = (kit, playing, MouseFilterEnum.Ignore);
        Resized += () => { if (_view is { } view) Lay(view); };
    }

    public override void Show(InsideView view)
    {
        if (_view == view) return;
        _view = view;
        Lay(view);
    }

    private void Lay(InsideView view)
    {
        if (Size.X <= 0 || view.Fame is not { } fame) return;
        foreach (Node old in GetChildren()) old.QueueFree();
        float y = 0;
        if (view.Toggles is not null)
        {
            Control toggles = new() { MouseFilter = MouseFilterEnum.Ignore };
            Put(toggles, TilesPlan.TogglesHigh);
            ToggleRow.Fill(_kit, toggles, view, does => _playing.Does(does));
        }
        HBoxContainer sum = new() { MouseFilter = MouseFilterEnum.Ignore };
        sum.AddThemeConstantOverride("separation", 12);
        sum.AddChild(new Icon(_kit, Signs.Numbers + "prestige", Line.Of("prestige/held")) { CustomMinimumSize = new(54, 54) });
        sum.AddChild(new Words(Numbers.Change(fame.Gives), TextSize.Key, Weight.Heavy));
        Put(sum, TilesPlan.SumHigh);
        Put(new SumRows(_kit, fame.Parts, "prestige", view.Sum?.Skill is { } skill ? Signs.Of(skill.Key) : Signs.Numbers + "manpower", RowHigh), SumRows.HighOf(fame.Parts, RowHigh));
        Put(new Counted(_kit, fame.Own, view.Building), Counted.High);
        if (y + AboutHigh <= Size.Y) Put(new Words(_kit, view.About, TextSize.Plain) { Wraps = true, Ink = Colours.Low }, AboutHigh);

        void Put(Control part, float high)
        {
            part.CustomMinimumSize = Vector2.Zero;
            AddChild(part);
            Lie(part, new(0, y, Size.X, high));
            y += high + Gap;
        }
    }

    /// <summary>What the building counts: how far it is, and what that is worth.</summary>
    private sealed partial class Counted : Control
    {
        public const float High = 152;
        private const float Edge = 16, Side = 54, Worth = 250, BarHigh = 34, Help = 44;

        public Counted(KitTools kit, OwnBonusView own, Key<BuildingKind> building)
        {
            MouseFilter = MouseFilterEnum.Ignore;
            Icon of = new(kit, Signs.Of(building), null);
            Words says = new(kit, own.Says, TextSize.Strong, Weight.Bold) { Wraps = true };
            HBoxContainer worth = new() { MouseFilter = MouseFilterEnum.Ignore, Alignment = BoxContainer.AlignmentMode.End };
            worth.AddThemeConstantOverride("separation", 8);
            worth.AddChild(new Words(Numbers.Percent(own.Share), TextSize.Strong, Weight.Heavy) { Ink = Colours.High });
            worth.AddChild(new Icon(kit, Signs.Numbers + "prestige", null) { CustomMinimumSize = new(40, 40) });
            worth.AddChild(new Words(Numbers.Change(own.Gives), TextSize.Strong, Weight.Heavy));
            WordButton help = new(kit, Line.Of("fort-page/inside/what-is-it"), () => kit.Asks(new Topic.OfOwnBonus(building)), size: ButtonSize.Small);
            Ruler bar = new(Colours.Good) { Full = own.Gone };
            foreach (Control part in new Control[] { of, says, worth, help, bar })
            {
                part.CustomMinimumSize = Vector2.Zero;
                AddChild(part);
            }
            Resized += () =>
            {
                Lie(of, new(Edge, Edge, Side, Side));
                Lie(says, new(Edge + Side + 14, 8, Size.X - 2 * Edge - Side - Worth - Help - 34, 76));
                Lie(worth, new(Size.X - Edge - Worth - Help - 14, 8, Worth, 76));
                Lie(help, new(Size.X - Edge - Help, 24, Help, Help));
                Lie(bar, new(Edge, High - Edge - BarHigh, Size.X - 2 * Edge, BarHigh));
            };
        }

        public override void _Draw() => DrawStyleBox(Sheet.LookOf(SheetKind.Card), new(Vector2.Zero, Size));
    }
}
