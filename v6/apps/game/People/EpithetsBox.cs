using Godot;
using Misfits.Core;
using Misfits.Epithets;
using Misfits.Game.Goals;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.People;

/// <summary>By which of their epithets somebody is called: over their page, one press chooses. The first row is always the newest (v6-screens.md, the commands' table).</summary>
internal static partial class EpithetsBox
{
    private const float RowHigh = 92, Gap = 8;
    private const int MostAtOnce = 6;

    public static void Open(KitTools kit, OpenThings open, EpithetsView view, Action<Command> does)
    {
        CarvedBox box = Dialog.Box(kit, Line.Of("people/epithets/title"), DialogSize.Question, About.PersonOrName, Mood.Everyday, open.CloseTop);
        ScrollList list = new(kit, RowHigh, () => new Row(kit, Wear), Fill, Line.Of("people/epithets/title")) { Gap = Gap };
        list.CustomMinimumSize = new(0, Math.Min(view.All.Count + 1, MostAtOnce) * (RowHigh + Gap) - Gap);
        box.Inside.AddChild(list);
        open.Open(box, Layer.Popup);
        list.Show(view.All.Count + 1);

        void Wear(Command command)
        {
            open.CloseTop();
            does(command);
        }

        // The first is no epithet of its own: always the newest one.
        void Fill(Control row, int at) => ((Row)row).Show(at == 0 ? null : view.All[at - 1], at == 0 ? view.Newest : view.All[at - 1].Shows);
    }

    /// <summary>What they would be called, what they did for it, and when.</summary>
    private sealed partial class Row : Pressable
    {
        private const float Edge = 18, Date = 190, Tick = 34, Sign = 60;
        private readonly Icon _sign;
        private Key<Epithet>? _epithet;
        private readonly Action<Command> _picks;
        private readonly Words _name = new("", TextSize.Strong, Weight.Heavy) { GivesWay = true }, _deed = new("", TextSize.Small) { Ink = Colours.Faint, GivesWay = true }, _since = new("", TextSize.Small) { Ink = Colours.Faint, Align = HorizontalAlignment.Right };
        private Command? _does;

        public Row(KitTools kit, Action<Command> picks) : base(kit, () => { })
        {
            _picks = picks;
            _sign = new(kit, "paper-and-events/story", null) { CustomMinimumSize = Vector2.Zero };
            AddChild(_sign.Opens(kit, () => { if (_epithet is { } epithet) kit.Asks(new Topic.OfEpithet(epithet)); }));
            foreach (Control part in new Control[] { _name, _deed, _since }) AddChild(part);
            Resized += Lay;
        }

        /// <param name="one">None: the row for always the newest.</param>
        /// <param name="does">None: that is how it is now.</param>
        public void Show(EpithetToShow? one, Command? does)
        {
            (_does, _epithet, _sign.Visible) = (does, one?.Epithet.Key, one is not null);
            if (one is not null) _sign.Key = "icons/" + AchievementSigns.Of(one.Epithet);
            _name.Text = Kit.Book.Say(one is null ? Line.Of("people/epithets/newest") : Line.Of("kit/name", ("name", one.Name)));
            _deed.Text = one is null ? "" : Kit.Book.Say(one.Deed);
            _since.Text = one is null ? "" : Kit.Book.Say(one.Since);
            (MouseDefaultCursorShape, FocusMode) = does is null ? (CursorShape.Arrow, FocusModeEnum.None) : (CursorShape.PointingHand, FocusModeEnum.All);
            Lay();
            QueueRedraw();
        }

        public override void _Draw()
        {
            Rect2 all = new(Vector2.Zero, Size);
            Framed.Card(this, all, _does is null ? Colours.PickedCard : State is PressState.Under or PressState.Pressed ? Colours.Under.Ground : Colours.Card, _does is null ? Colours.Picked : Colours.Low);
            if (_does is null) Drawn.Of("tick").Stamp(this, new(Size.X - Edge - Tick, (Size.Y - Tick) / 2, Tick, Tick), Colours.High);
            DrawFocus(all.Grow(-4));
        }

        protected override void Act()
        {
            if (_does is { } does) _picks(does);
        }

        protected override void Changed() => QueueRedraw();

        private void Lay()
        {
            float from = _epithet is null ? Edge : Edge + Sign + 12, words = Size.X - from - Edge - Tick - 12;
            (_sign.Position, _sign.Size) = (new(Edge, (Size.Y - Sign) / 2), new(Sign, Sign));
            (_name.Position, _name.Size) = (new(from, _deed.Text == "" ? (Size.Y - 34) / 2 : 12), new(words - Date, 34));
            (_deed.Position, _deed.Size) = (new(from, 50), new(words, 28));
            (_since.Position, _since.Size) = (new(from + words - Date, 16), new(Date, 28));
        }
    }
}
