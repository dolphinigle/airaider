using Godot;
using Misfits.Core;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Inside;

/// <summary>The sheet of a building that keeps thralls in line (point 1784): all Control against all Defiance, where it comes from, and how much each thrall defies.</summary>
internal sealed partial class ControlSheet : InsideSheet
{
    private const float Gap = 12, BarsHigh = 138, RowHigh = 50, Inside = 16, Side = 42, FaceHigh = 126;
    private readonly KitTools _kit;
    private readonly Playing _playing;
    private InsideView? _view;
    private int _first;

    public ControlSheet(KitTools kit, Playing playing)
    {
        (_kit, _playing, MouseFilter) = (kit, playing, MouseFilterEnum.Ignore);
        Resized += () => { if (_view is { } view) Lay(view); };
    }

    public override void Show(InsideView view)
    {
        if (_view == view) return;
        if (_view?.Building != view.Building) _first = 0;
        _view = view;
        Lay(view);
    }

    private void Lay(InsideView view)
    {
        if (Size.X <= 0 || view.Control is not { } control) return;
        foreach (Node old in GetChildren()) old.QueueFree();
        float y = 0;
        if (view.Toggles is not null)
        {
            Control toggles = new() { MouseFilter = MouseFilterEnum.Ignore };
            Put(toggles, TilesPlan.TogglesHigh);
            ToggleRow.Fill(_kit, toggles, view, does => _playing.Does(does));
        }
        Put(SumOf(control), TilesPlan.SumHigh);
        Put(new ControlBars(_kit, control), BarsHigh);
        Put(new ControlParts(_kit, control.Parts, view.Sum?.Skill is { } skill ? Signs.Of(skill.Key) : Signs.Numbers + "manpower", RowHigh), control.Parts.Count * RowHigh + Inside);
        Paged.Lay(_kit, this, control.Thralls.Count, new(LodgerCard.Wide, FaceHigh), new(0, y, Size.X, Size.Y - y), _first, first => { _first = first; Lay(view); }, at => new DefiantFace(_kit, control.Thralls[at]));

        void Put(Control part, float high)
        {
            part.CustomMinimumSize = Vector2.Zero;
            AddChild(part);
            Lie(part, new(0, y, Size.X, high));
            y += high + Gap;
        }
    }

    private HBoxContainer SumOf(ControlView control)
    {
        HBoxContainer sum = new() { MouseFilter = MouseFilterEnum.Ignore };
        sum.AddThemeConstantOverride("separation", 12);
        sum.AddChild(new Icon(_kit, Signs.Numbers + "control", Line.Of("fort-page/inside/control")) { CustomMinimumSize = new(50, 50) });
        sum.AddChild(new Words(Numbers.Rounded(control.Control), TextSize.Title, Weight.Heavy) { Ink = control.Holds ? Colours.High : Colours.Bad });
        sum.AddChild(new Words(control.Holds ? "≥" : "<", TextSize.Heading, Weight.Plain) { Ink = Colours.Low });
        sum.AddChild(new Icon(_kit, Signs.Numbers + "defiance", Line.Of("fort-page/inside/defiance")) { CustomMinimumSize = new(50, 50) });
        sum.AddChild(new Words(Numbers.Rounded(control.Defiance), TextSize.Title, Weight.Heavy));
        return sum;
    }

    /// <summary>The two as bars of one measure. A line in the upper one parts this building from the others.</summary>
    private sealed partial class ControlBars : Control
    {
        private const float Left = 76, BarHigh = 34;

        public ControlBars(KitTools kit, ControlView control)
        {
            MouseFilter = MouseFilterEnum.Ignore;
            Amount most = new(Math.Max(Math.Max(control.Control.Hundredths, control.Defiance.Hundredths), 1));
            Amount here = control.Parts.Where(part => part.Building is null).Aggregate(Amount.Zero, (sum, part) => sum + part.Gives);
            Add(0, "control", control.Control, Colours.Good, here > Amount.Zero && here < control.Control ? [(here / most).AsShare()] : []);
            Add(1, "defiance", control.Defiance, Colours.Bad, []);

            void Add(int row, string sign, Amount much, Color ink, Seq<Share> marks)
            {
                float middle = BarsHigh * (row == 0 ? .29f : .71f);
                AddChild(new Icon(kit, Signs.Numbers + sign, null) { CustomMinimumSize = Vector2.Zero, Position = new(Inside, middle - 25), Size = new(50, 50) });
                Ruler bar = new(ink) { CustomMinimumSize = Vector2.Zero, Position = new(Left, middle - BarHigh / 2), Full = (much / most).AsShare(), Marks = marks };
                AddChild(bar);
                Resized += () => bar.Size = new(Size.X - Left - Inside, BarHigh);
            }
        }

        public override void _Draw() => DrawStyleBox(Sheet.LookOf(SheetKind.Card), new(Vector2.Zero, Size));
    }

    /// <summary>Where the Control comes from, a row each.</summary>
    private sealed partial class ControlParts : Control
    {
        private const float Gives = 118, Number = 96;
        private readonly Seq<ControlPart> _parts;
        private readonly float _high;

        public ControlParts(KitTools kit, Seq<ControlPart> parts, string skill, float high)
        {
            (_parts, _high, MouseFilter) = (parts, high, MouseFilterEnum.Ignore);
            Resized += () => Lay(kit, skill, high);
        }

        private void Lay(KitTools kit, string skill, float high)
        {
            foreach (Node old in GetChildren()) old.QueueFree();
            foreach ((int at, ControlPart part) in _parts.Index())
            {
                float y = Inside / 2 + at * high, end = Size.X - Inside;
                string sign = part switch { { Building: { } building } => "buildings/" + building, { Work: not null } => skill, _ => Signs.Numbers + "effectiveness" };
                Put(new Icon(kit, sign, null), new(Inside, y + (high - Side) / 2, Side, Side));
                Put(new Words(kit, part.Name, TextSize.Strong, Weight.Bold) { GivesWay = true }, new(Inside + Side + 14, y, end - Gives - Number - Inside - Side - 24, high));
                string? number = part switch { { Work: { } work } => Numbers.Exact(work), { Share: { } share } => Numbers.Percent(share), _ => null };
                if (number is not null) Put(new Words(number, TextSize.Strong, Weight.Bold) { Ink = Colours.High, Align = HorizontalAlignment.Right }, new(end - Gives - Number, y, Number - 12, high));
                Put(new Icon(kit, Signs.Numbers + "control", null), new(end - Gives + 6, y + (high - 36) / 2, 36, 36));
                Put(new Words(Numbers.Change(part.Gives), TextSize.Strong, Weight.Heavy) { GivesWay = true }, new(end - Gives + 48, y, Gives - 48, high));
            }
        }

        public override void _Draw()
        {
            DrawStyleBox(Sheet.LookOf(SheetKind.Card), new(Vector2.Zero, Size));
            for (int at = 1; at < _parts.Count; at++) DrawLine(new(Inside, Inside / 2 + at * _high), new(Size.X - Inside, Inside / 2 + at * _high), Colours.Low with { A = .35f }, 1.5f);
        }

        private void Put(Control part, Rect2 where)
        {
            part.CustomMinimumSize = Vector2.Zero;
            AddChild(part);
            Lie(part, where);
        }
    }

    /// <summary>A thrall's face, and under it how much they defy.</summary>
    private sealed partial class DefiantFace : Control
    {
        public DefiantFace(KitTools kit, DefiantView of)
        {
            MouseFilter = MouseFilterEnum.Ignore;
            const float Face = LodgerCard.Wide;
            AddChild(new PictureBox(kit, $"people/{of.Who.Look}/face-1", fills: true) { Position = new(3, 3), Size = new(Face - 6, Face - 6) });
            Printing print = new();
            AddChild(print);
            print.Frame(new(1, 1, Face - 2, Face - 2), Colors.Transparent, Colours.Ink, 2, 4);
            AddChild(new LevelDisc(of.Who.Level));
            AddChild(new Icon(kit, Signs.Numbers + "defiance", null) { CustomMinimumSize = Vector2.Zero, Position = new(14, Face), Size = new(27, 27) });
            AddChild(new Words(Numbers.Rounded(of.Defiance), TextSize.Small, Weight.Heavy) { Position = new(44, Face), Size = new(Face - 44, 27) });
        }
    }
}
