using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.People;

/// <summary>Who is what to somebody, over their page: a plain list to read (point 4035). A press on one of them goes to their page.</summary>
internal static partial class CloseOnesBox
{
    private const float Wide = 940, RowHigh = 78, Gap = 8;
    private const int Top = 30, Bottom = 30, MostAtOnce = 8;

    /// <param name="goesTo">The page below shows somebody else.</param>
    public static void Open(KitTools kit, OpenThings open, CloseToView view, Action<Id<Unit>> goesTo)
    {
        CarvedBox box = new(kit, Wide, PersonPaper.StripOf(Units.Standing.Merc, Star.Lowest), Top, Bottom);
        box.Inside.AddThemeConstantOverride("separation", 16);
        box.Inside.AddChild(new Words(kit, Line.Of("people/close/title"), TextSize.Title, Weight.Heavy) { IsSign = true });
        ScrollList list = new(kit, RowHigh, () => new Row(kit, who => { open.CloseTop(); goesTo(who); }), (row, at) => ((Row)row).Show(view.All[at]), Line.Of("people/close/nobody")) { Gap = Gap };
        list.CustomMinimumSize = new(0, Math.Clamp(view.All.Count, 1, MostAtOnce) * (RowHigh + Gap) - Gap);
        box.Inside.AddChild(list);
        if (view.Colleagues > 0) box.Inside.AddChild(new Words(kit, Line.Of("people/close/colleagues", ("count", Amount.Of(view.Colleagues))), TextSize.Plain) { Ink = Colours.Faint });
        box.AddCorner(new(kit, "cross", Line.Of("kit/close"), open.CloseTop), isLeft: false);
        open.Open(box, Layer.Popup);
        list.Show(view.All.Count);
    }

    /// <summary>A face, the name, what they are, and at the end what the two think of each other.</summary>
    private sealed partial class Row : Pressable
    {
        private const float Edge = 5, Face = RowHigh - 2 * Edge, Sign = 44, Number = 76;
        private readonly Action<Id<Unit>> _picks;
        private readonly FaceBox _face;
        private readonly Icon _kind;
        private readonly Words _name = new("", TextSize.Strong, Weight.Heavy) { GivesWay = true }, _what = new("", TextSize.Plain) { GivesWay = true }, _opinion = new("", TextSize.Heading, Weight.Heavy) { Align = HorizontalAlignment.Right };
        private CloseOneView? _one;

        public Row(KitTools kit, Action<Id<Unit>> picks) : base(kit, () => { })
        {
            _picks = picks;
            _face = new(kit) { Position = new(Edge, Edge), Size = new(Face, Face) };
            _kind = new(kit, SignOf(CloseKind.Friendly), null) { CustomMinimumSize = Vector2.Zero, Size = new(Sign, Sign) };
            foreach (Control part in new Control[] { _face, _kind, _name, _what, _opinion }) AddChild(part);
            Resized += Lay;
        }

        public void Show(CloseOneView one)
        {
            _one = one;
            if (one is { Unit: { } unit, Look: { } look }) _face.Show(unit, look);
            _face.Visible = one.Look is not null;
            _kind.Key = "icons/" + SignOf(one.Kind);
            (_name.Text, _what.Text) = (Kit.Book.Say(Line.Of("kit/name", ("name", one.Name))), Kit.Book.Say(one.What));
            _opinion.Text = one.Opinion is { } opinion ? Numbers.Change(opinion) : "";
            _opinion.Ink = one.Opinion < Amount.Zero ? Colours.Bad : Colours.High;
            Tip = one.Opinion is null ? null : new(Line.Of("people/close/opinion")) { Rows = one.Why.Select(why => new TipRow(why)).ToSeq() };
            (MouseDefaultCursorShape, FocusMode) = one.HasPage ? (CursorShape.PointingHand, FocusModeEnum.All) : (CursorShape.Arrow, FocusModeEnum.None);
            QueueRedraw();
        }

        public override void _Draw()
        {
            Rect2 all = new(Vector2.Zero, Size);
            Framed.Card(this, all, _one is { HasPage: true } && State is PressState.Under or PressState.Pressed ? Colours.Under.Ground : Colours.Card, Colours.Low);
            DrawFocus(all.Grow(-4));
        }

        protected override void Act()
        {
            if (_one is { HasPage: true, Unit: { } unit }) _picks(unit);
        }

        protected override void Changed() => QueueRedraw();

        private void Lay()
        {
            float from = Face + 2 * Edge + 12, words = Size.X - from - Sign - Number - 40;
            _kind.Position = new(Size.X - Number - Sign - 24, (Size.Y - Sign) / 2);
            (_name.Position, _name.Size) = (new(from, 10), new(words, 30));
            (_what.Position, _what.Size) = (new(from, 41), new(words, 28));
            (_opinion.Position, _opinion.Size) = (new(Size.X - Number - 14, (Size.Y - 40) / 2), new(Number, 40));
        }

        private static string SignOf(CloseKind kind) => "bonds/" + kind switch { CloseKind.Partner => "lovers", CloseKind.Family => "family", CloseKind.Friendly => "friends", _ => "rivals" };
    }
}
