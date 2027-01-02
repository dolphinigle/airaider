using Godot;
using Misfits.Core;
using Misfits.Game.Battle;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.Screens;
using Misfits.Game.Sound;
using Misfits.Units;
using Misfits.Views;
using Misfits.Week;

namespace Misfits.Game.Fortune.Reveal;

/// <summary>Where one can go on to from what was uncovered.</summary>
internal sealed record AfterReveal(Line Says, string Icon, Action Goes);

/// <summary>
/// Up to five finds are uncovered in the hall of the fort (concept-art.md, "To build it in v6 (FT-117)"). Everything below four stars bursts at the same moment; whatever is rarer comes alone
/// after it, the lowest first. At the end all stand side by side over a card each. Nothing is decided here, and everything has long been settled: only what is seen waits.
/// </summary>
internal sealed partial class RevealPage : Control, IOpenPage
{
    private const int Rare = 4;
    private const float Wide = 1920, High = 1080, Floor = 838, Step = 367, PlateTop = 868, EndFloor = 505, EndStep = 373, EndTop = 530, AfterTop = 1010, AfterHigh = 58, AfterWide = 400;
    private const float EndPerson = .64f, EndRelic = .96f, EndChest = .66f, EndSays = 305;
    private const double JustBefore = .001, AtOnce = .42, EachStar = .2, Apart = .045, Settles = 1.35;

    private readonly KitTools _kit;
    private readonly CoverSounds _sounds;
    private readonly IReadOnlyDictionary<Id<Unit>, Greeting> _greetings;
    private readonly Timeline _time = new();
    private readonly Hall _hall;
    /// <summary>Laid out for 1920 x 1080: in the middle, and on the lower edge of the screen.</summary>
    private readonly Control _stage = new() { MouseFilter = MouseFilterEnum.Ignore, Size = new(Wide, High) }, _plates = new() { MouseFilter = MouseFilterEnum.Ignore }, _spots = new() { MouseFilter = MouseFilterEnum.Ignore }, _over = new() { MouseFilter = MouseFilterEnum.Ignore };
    private readonly List<Stand> _stands = [];
    private readonly Dictionary<Stand, GrandScene> _grand = [];
    private readonly OpenButton _all;
    private readonly Seq<AfterReveal> _after;
    private bool _isBusy;

    /// <param name="after">Shown once all are open (D-1103 point 4610).</param>
    /// <param name="heard">None: it is silent.</param>
    public RevealPage(KitTools kit, RevealView view, IReadOnlyDictionary<Id<Unit>, Greeting> greetings, Seq<AfterReveal> after, Heard? heard, Action closes)
    {
        (_kit, _sounds, _greetings, _after, MouseFilter) = (kit, new(kit.Tables, heard), greetings, after, MouseFilterEnum.Stop);
        AddChild(_hall = new(kit, view.Hall));
        AddChild(_stage);
        foreach ((int number, RevealedView find) in view.Finds.Index())
        {
            Stand stand = new(kit, find, number) { Position = new(Along(number, view.Finds.Count, Step), Floor) };
            _stands.Add(stand);
            _stage.AddChild(stand);
            _spots.AddChild(new Spot(kit, stand, () => Opens([stand])));
        }
        foreach (Control layer in new[] { _plates, _spots }) _stage.AddChild(layer);
        _all = new(kit, _stands.Count == 1 ? Line.Of("fortune/open-one") : Line.Of("fortune/open-all"), () => Opens([.. _stands.Where(stand => !stand.IsOpen)]));
        (_all.Size, _all.Position) = (new(400, OpenButton.HighAt(400)), new((Wide - 400) / 2, High - OpenButton.HighAt(400) - 40));
        _stage.AddChild(_all);
        // Made now, so that the large splashes are there when they are wanted.
        foreach (Stand stand in _stands.Where(stand => stand.Star.Whole >= Rare))
        {
            _grand[stand] = new(kit, stand.Find, GreetingOf(stand.Find));
            _over.AddChild(_grand[stand]);
        }
        _stage.AddChild(_over);
        SignButton back = WayBack.Of(kit, closes);
        AddChild(back);
        Resized += Place;
    }

    /// <summary>For trials: whether anything still moves that was begun.</summary>
    public bool IsAtRest => _time.IsOver;
    /// <summary>For trials: a large screen stands there until somebody presses.</summary>
    public bool WaitsForAPress => _time.StepEnds is { } ends && _time.Now >= ends - JustBefore;
    /// <summary>For trials: on by so many seconds at once, and no large screen waits for its press.</summary>
    public void Skip(double seconds) => _time.Pass(seconds);

    public override void _Ready() => Place();

    /// <summary>A large screen stays until somebody presses: the clock stands still just before its end, and only what lives by itself goes on (D-1103 point 4807).</summary>
    public override void _Process(double delta) => _time.Pass(_time.StepEnds is { } ends ? Math.Clamp(ends - JustBefore - _time.Now, 0, delta) : delta);

    /// <summary>A press anywhere ends what is to be taken in now.</summary>
    public override void _GuiInput(InputEvent happened)
    {
        if (happened is not InputEventMouseButton { Pressed: true, ButtonIndex: MouseButton.Left }) return;
        _time.EndStep();
        AcceptEvent();
    }

    public override void _UnhandledKeyInput(InputEvent happened)
    {
        if (happened is InputEventKey { Pressed: true, Echo: false, Keycode: Key.Space or Key.Enter } && _time.EndStep()) GetViewport().SetInputAsHandled();
    }

    // What is shown here was settled as it was opened; no change of the game touches it.
    public void Show(FortPageView fort, Forecast? coming) { }
    public bool StepBack() => false;

    public void OpensAll() => Opens([.. _stands]);

    private void Opens(IReadOnlyList<Stand> those)
    {
        if (_isBusy || those.Count == 0) return;
        _isBusy = true;
        Waits();
        double at = _time.Now + .01;
        if (those.Where(stand => stand.Star.Whole < Rare).ToList() is { Count: > 0 } usual) at = Together(usual, at);
        foreach (Stand stand in those.Where(stand => stand.Star.Whole >= Rare).OrderBy(stand => stand.Star))
            at = _grand[stand].Plays(_time, Together([stand], at), _sounds);
        _time.At(at, () =>
        {
            _isBusy = false;
            if (_stands.TrueForAll(stand => stand.IsOpen)) Ends();
            Waits();
        });
    }

    /// <summary>These shake and burst together.</summary>
    /// <returns>When one has seen them.</returns>
    private double Together(IReadOnlyList<Stand> those, double at)
    {
        FindView[] finds = [.. those.Select(stand => stand.Find.Covered)];
        double shakes = AtOnce + EachStar * those.Max(stand => stand.Star.Whole), bursts = at + shakes;
        _time.At(at, () => _sounds.Shakes(finds));
        _time.At(bursts, () => _sounds.Bursts(finds));
        foreach ((int number, Stand stand) in those.Index())
        {
            stand.Shakes(_time, at, shakes);
            stand.Opens(_time, bursts + number * Apart, _sounds);
            if (PlateOf(stand.Find) is not { } plate) continue;
            plate.Position = new(stand.Position.X - plate.Size.X / 2, PlateTop);
            plate.Modulate = Colors.Transparent;
            _plates.AddChild(plate);
            _time.Over(bursts + .25 + number * Apart, .3, share => (plate.Modulate, plate.Scale) = (new(1, 1, 1, share), Vector2.One * Mathf.Lerp(.85f, 1, Curves.Springs(share))));
        }
        return bursts + Settles + those.Count * Apart;
    }

    /// <summary>All of them side by side, over a card each, and what they say over them.</summary>
    private void Ends()
    {
        foreach (Node plate in _plates.GetChildren()) plate.QueueFree();
        foreach ((int number, Stand stand) in _stands.Index())
        {
            float x = Along(number, _stands.Count, EndStep);
            stand.Goes(_time, _time.Now, new(x, EndFloor), stand.Find switch { PersonRevealed => EndPerson, RelicRevealed => EndRelic, _ => EndChest });
            if (EndOf(stand.Find) is { } card)
            {
                card.Position = new(x - card.Size.X / 2, EndTop);
                card.Modulate = Colors.Transparent;
                _plates.AddChild(card);
                _time.Over(_time.Now + .25, .35, share => card.Modulate = new(1, 1, 1, share));
            }
            if (GreetingOf(stand.Find) is not { } greeting) continue;
            SpeechBubble bubble = new(greeting.Says, widest: EndSays) { Visible = false };
            _plates.AddChild(bubble);
            double written = SpeechBubble.Grows + SpeechBubble.WritesFor(greeting.Says), at = _time.Now + .6 + number * .15;
            _time.At(at, () =>
            {
                // Clear of the arrow back at the upper left.
                float left = Math.Max(x - EndStep / 2, 84);
                bubble.Stand(stand.Mouth!.Value + new Vector2(0, -4), new(left, 8, x + EndStep / 2 - left, EndFloor));
                bubble.Visible = true;
            });
            _time.Over(at, written, share => bubble.Live(share * written));
        }
        foreach ((int number, AfterReveal after) in _after.Index())
            _stage.AddChild(new WordButton(_kit, after.Says, after.Goes, icon: after.Icon) { Position = new(Along(number, _after.Count, AfterWide + 24) - AfterWide / 2, AfterTop), Size = new(AfterWide, AfterHigh) });
    }

    /// <summary>What can be pressed while nothing is happening.</summary>
    private void Waits()
    {
        _all.Visible = !_isBusy && _stands.Exists(stand => !stand.IsOpen);
        foreach (Spot spot in _spots.GetChildren().OfType<Spot>()) spot.Visible = !_isBusy && !spot.Of.IsOpen;
    }

    private DarkCard? PlateOf(RevealedView find) => find switch { PersonRevealed person => new SmallPlate(_kit, person.Who), RelicRevealed relic => new SmallPlate(_kit, relic), _ => null };
    private DarkCard? EndOf(RevealedView find) => find switch { PersonRevealed person => new EndCard(_kit, person), RelicRevealed relic => new EndCard(_kit, relic), _ => null };
    private Greeting? GreetingOf(RevealedView find) => find is PersonRevealed person ? _greetings.GetValueOrDefault(person.Who.Unit) : null;

    private static float Along(int number, int count, float step) => Wide / 2 + (number - (count - 1) / 2f) * step;

    private void Place()
    {
        if (Size.X <= 0) return;
        _hall.Size = Size;
        _stage.Position = new(MathF.Round((Size.X - Wide) / 2), Size.Y - High);
    }

    /// <summary>A cover that can be pressed: it opens alone.</summary>
    private sealed partial class Spot : Pressable
    {
        public Spot(KitTools kit, Stand of, Action opens) : base(kit, opens)
        {
            Of = of;
            (Size, Position) = (of.Covered, of.Position - new Vector2(of.Covered.X / 2, of.Covered.Y));
            Tip = new(FindCard.NameOf(of.Find.Covered.Kind));
        }

        public Stand Of { get; }

        protected override void Changed()
        {
            base.Changed();
            // The base sets its state before there is anything to light up.
            if (Of is not null) Of.IsPointedAt = State is PressState.Under or PressState.Pressed;
        }

        public override void _Draw() => DrawFocus(new(Vector2.Zero, Size));
    }
}
