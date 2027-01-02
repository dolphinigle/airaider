using Godot;
using Misfits.Content;
using Misfits.Core;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People.Captives;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.People;

/// <summary>
/// Somebody's own page over whatever one was doing (points 4128, 4369): nearly the whole screen, and when it closes everything is as it was. Along its foot stand all the others like them; the
/// arrow keys go from one to the next.
/// </summary>
internal sealed partial class PersonPopup : Control
{
    /// <summary>94% of the screen.</summary>
    public static readonly Vector2 Whole = new(1804, 1015);
    private const float Foot = 86, Edge = 24, DeedHigh = 54;
    private readonly KitTools _kit;
    private readonly Playing _playing;
    private readonly PeopleWords _words;
    private readonly OwnPaper _paper;
    private readonly FaceStrip _faces;
    private readonly CaptiveDeeds _captive;
    private readonly WordButton _closeOnes;
    private readonly HBoxContainer _deeds = new() { Alignment = BoxContainer.AlignmentMode.End };
    private readonly Words _life, _character;
    private PersonPageView? _page;
    private Id<Unit> _who;

    public PersonPopup(KitTools kit, OpenThings open, Playing playing, PeopleWords words, Id<Unit> who)
    {
        (_kit, _playing, _words, _who, CustomMinimumSize, Size, ClipContents) = (kit, playing, words, who, Whole, Whole, true);
        _paper = new(kit, kit.Asks) { Size = Whole, PicksEpithet = () => { if (_playing.Game() is { } game) EpithetsBox.Open(kit, open, game.EpithetsView(_who), Do); } };
        _faces = new(kit, Turn) { Position = new(0, Whole.Y - Foot), Size = new(Whole.X, Foot) };
        _life = new("", TextSize.Small) { Wraps = true, Ink = Colours.Faint, Position = new(OwnPaper.Left, 788), Size = new(790, 130) };
        _character = new("", TextSize.Small) { Ink = Colours.Faint, GivesWay = true, Align = HorizontalAlignment.Right, Position = new(Whole.X - Edge - 220, 886), Size = new(220, 30) };
        _deeds.AddThemeConstantOverride("separation", 12);
        (_deeds.Position, _deeds.Size) = (new(OwnPaper.Left, 712), new(Whole.X - Edge - OwnPaper.Left, DeedHigh));
        SignButton close = new(kit, "cross", Line.Of("kit/close"), open.CloseTop) { Position = new(Edge, Edge) };
        _closeOnes = new(kit, Line.Of("people/close/title"), () => { if (_playing.Game() is { } game) CloseOnesBox.Open(kit, open, game.CloseTo(_who), Turn); }, size: ButtonSize.Small, icon: "bonds/friends") { Position = new(OwnPaper.Left, 716) };
        _captive = new(kit, Do, asked => { open.CloseTop(); _playing.Teaches(asked); }) { Position = new(OwnPaper.Right, 24), Size = new(OwnPaper.RightWide, CaptiveDeeds.High) };
        foreach (Control part in new Control[] { _paper, _life, _character, _deeds, _captive, _closeOnes, _faces, close }) AddChild(part);
        Again();
    }

    internal PersonPageView? Page => _page;

    /// <summary>The game is another now: what stands here is asked anew.</summary>
    public void Again()
    {
        if (_playing.Game() is not { } game) return;
        PersonPageView page = game.PersonPage(_who);
        _faces.Show(page.Who.Captive is null ? game.Roster() : game.CaptiveList(), _who);
        CaptiveDeedsView? captive = game.CaptiveDeeds(_who);
        // Whoever only waits in the pens has no friends here, and their own buttons at the right.
        (_captive.Visible, _deeds.Visible, _closeOnes.Visible) = (captive is not null, captive is null, captive is null);
        if (captive is not null) _captive.Show(captive);
        if (page == _page) return;
        _page = page;
        _paper.Show(page, page.Epithet is { } epithet ? _kit.Book.Say(Line.Of("kit/name", ("name", epithet))) : null, page.Attack is null ? null : _words.AttackNameOf(game, _who));
        _life.Text = _words.StoryOf(game, _who)?.Says ?? "";
        _character.Text = _kit.Book.Say(page.Character);
        foreach (Node old in _deeds.GetChildren()) old.QueueFree();
        foreach (PersonDeed deed in page.Deeds) _deeds.AddChild(DeedButtons.Of(_kit, deed, page.Who, () => Do(deed.Does), ButtonSize.Small));
    }

    private void Do(Command does)
    {
        if (_playing.Does(does)) Again();
    }

    public override void _UnhandledKeyInput(InputEvent happened)
    {
        int by = happened.IsActionPressed("ui_right", true) ? 1 : happened.IsActionPressed("ui_left", true) ? -1 : 0;
        if (by == 0 || _faces.Beside(by) is not { } next) return;
        GetViewport().SetInputAsHandled();
        Turn(next);
    }

    /// <summary>To somebody else.</summary>
    internal void Turn(Id<Unit> who)
    {
        if (_who == who) return;
        _who = who;
        _kit.Sound("page");
        Again();
    }

    /// <summary>Everybody's face in one row, whoever is shown in the middle of it as far as it goes.</summary>
    private sealed partial class FaceStrip(KitTools kit, Action<Id<Unit>> picks) : Control
    {
        private const float Side = 74, Between = 6, Arrow = 52;
        private Seq<PersonView> _all = [];
        private Id<Unit> _who;

        public void Show(Seq<PersonView> all, Id<Unit> who)
        {
            if (_all == all && _who == who) return;
            (_all, _who) = (all, who);
            kit.Turns.Forget(this);
            foreach (Node old in GetChildren()) old.QueueFree();
            int fits = (int)((Size.X - 2 * Arrow + Between) / (Side + Between)), own = Math.Max(0, IndexOf(who)), first = Math.Clamp(own - fits / 2, 0, Math.Max(0, all.Count - fits)), seen = Math.Min(fits, all.Count);
            float left = (Size.X - seen * (Side + Between) + Between) / 2;
            for (int at = 0; at < seen; at++)
            {
                PersonView person = all[first + at];
                Vector2 where = new(left + at * (Side + Between), (Size.Y - Side) / 2);
                kit.Turns.Take(this, () => AddChild(new SmallFace(kit, person, person.Unit == _who, Side, () => picks(person.Unit)) { Position = where }));
            }
            if (all.Count < 2) return;
            AddChild(new SignButton(kit, "arrow", Line.Of("kit/before"), () => { if (Beside(-1) is { } before) picks(before); }, 42) { Position = new(6, (Size.Y - 42) / 2) });
            AddChild(new SignButton(kit, "arrow", Line.Of("kit/next"), () => { if (Beside(1) is { } next) picks(next); }, 42) { IsMirrored = true, Position = new(Size.X - 48, (Size.Y - 42) / 2) });
        }

        /// <summary>From the last it goes on with the first.</summary>
        public Id<Unit>? Beside(int by) => _all.Count < 2 ? null : _all[(Math.Max(0, IndexOf(_who)) + by + _all.Count) % _all.Count].Unit;

        public override void _Draw() => DrawRect(new(Vector2.Zero, Size), Colours.Dark with { A = 1 });

        private int IndexOf(Id<Unit> who) => _all.Index().FirstOrDefault(one => one.Item.Unit == who, (-1, null!)).Index;
    }

    /// <summary>A face in the colour of its rarity. The one that is shown stands out light; the others are a little darker.</summary>
    private sealed partial class SmallFace : Pressable
    {
        private readonly Color _rim;
        private readonly bool _isShown;

        public SmallFace(KitTools kit, PersonView person, bool isShown, float side, Action picks) : base(kit, picks)
        {
            (_rim, _isShown, CustomMinimumSize, Size) = (Colours.Rarity(person.Star.Whole), isShown, new(side, side), new(side, side));
            Tip = new(Line.Of("kit/name", ("name", person.Name)));
            PictureBox face = new(kit, $"people/{person.Look}/face-1", fills: true) { Position = new(4, 4), Size = new(side - 8, side - 8), ShowBehindParent = true };
            if (person.IsHurt) face.Material = Colours.Locked;
            AddChild(face);
            SelfModulate = face.Modulate = isShown ? Colors.White : new(.68f, .68f, .68f);
        }

        public override void _Draw()
        {
            Framed.Card(this, new(Vector2.Zero, Size), Colors.Transparent, _isShown || State is PressState.Under or PressState.Pressed ? Colours.Card : _rim);
            DrawFocus(new Rect2(Vector2.Zero, Size).Grow(-4));
        }
    }
}
