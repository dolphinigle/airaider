using Godot;
using Misfits.Content;
using Misfits.Core;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People.Captives;
using Misfits.Game.Screens;
using Misfits.Units;
using Misfits.Views;
using Misfits.Week;

namespace Misfits.Game.People;

/// <summary>
/// Somebody's own page (concept-art.md, "A unit's own page"; D-1103 points 3698, 4566): the whole screen, their figure that greets, what can be done with them as round buttons, and along the foot
/// everybody like them; the arrow keys go from one to the next.
/// </summary>
internal sealed partial class PersonPage : Control, IOpenPage
{
    private const float Foot = 94, Edge = 24, Round = 68, Apart = 12;
    private readonly KitTools _kit;
    private readonly OpenThings _open;
    private readonly Playing _playing;
    private readonly PeopleWords _words;
    private readonly OwnPaper _paper;
    private readonly LifeOnPaper _life;
    private readonly GreetingFigure _figure;
    private readonly FaceStrip _faces;
    private readonly CaptiveDeeds _captive;
    private readonly Control _deeds = new() { MouseFilter = MouseFilterEnum.Ignore };
    private readonly SignButton _back;
    private PersonPageView? _page;
    private Id<Unit> _who;

    public PersonPage(KitTools kit, OpenThings open, Playing playing, PeopleWords words, Id<Unit> who)
    {
        (_kit, _open, _playing, _words, _who) = (kit, open, playing, words, who);
        _paper = new(kit, OwnPlan.Page, kit.Asks) { PicksEpithet = () => { if (_playing.Game() is { } game) EpithetsBox.Open(kit, open, game.EpithetsView(_who), Do); } };
        _life = new(kit);
        _figure = new(kit, words, speaks: null);
        _faces = new(kit, Turn);
        _captive = new(kit, Do, playing.Teaches);
        _back = new(kit, "arrow", Line.Of("kit/back"), open.CloseTop, 58) { Position = new(Edge, Edge) };
    }

    internal PersonPageView? Page => _page;

    public override void _Ready()
    {
        foreach (Node part in new Node[] { _paper, _life, _figure, _captive, _deeds, _faces, _back }) AddChild(part);
        Resized += Lay;
        Lay();
    }

    public void Show(FortPageView fort, Forecast? coming) => Again();

    public bool StepBack() => false;

    public override void _UnhandledKeyInput(InputEvent happened)
    {
        int by = happened.IsActionPressed("ui_right", true) ? 1 : happened.IsActionPressed("ui_left", true) ? -1 : 0;
        if (by == 0 || !_open.IsOnTop(this) || _faces.Beside(by) is not { } next) return;
        GetViewport().SetInputAsHandled();
        _kit.Sound("click");
        Turn(next);
    }

    /// <summary>To somebody else.</summary>
    internal void Turn(Id<Unit> who)
    {
        if (_who == who) return;
        _who = who;
        Again();
    }

    private void Again()
    {
        if (_playing.Game() is not { } game || Size.X <= 0) return;
        // They have left: whoever is beside them takes their place, or nobody is left to show.
        if (!game.HasPage(_who))
        {
            if (_faces.Beside(1) is { } next && game.HasPage(next)) _who = next;
            else
            {
                Callable.From(() => { if (_open.IsOnTop(this)) _open.CloseTop(); }).CallDeferred();
                return;
            }
        }
        PersonPageView page = game.PersonPage(_who);
        _faces.Show(page.Who.Captive is null ? game.Roster() : game.CaptiveList(), _who);
        _captive.Visible = game.CaptiveDeeds(_who) is { } captive;
        if (_captive.Visible) _captive.Show(game.CaptiveDeeds(_who)!);
        if (page == _page) return;
        _page = page;
        _paper.Show(page, game, _words);
        _life.Show(_words.LifeOf(game, _who), page.Character);
        LayDeeds(page);
        if (!_figure.IsOf(_who)) _figure.Greet(game, page.Who, new(OwnPlan.Page.Splash - 24, _paper.Size.Y - 18), new(OwnPlan.Page.Splash - 250, 300, 330, _paper.Size.Y), isHeard: false);
    }

    /// <summary>At the upper right, the gravest at the left end.</summary>
    private void LayDeeds(PersonPageView page)
    {
        foreach (Node old in _deeds.GetChildren()) old.QueueFree();
        // Who only waits in the pens has no friends here, and their own buttons.
        if (page.Who.Captive is not null) return;
        List<SignButton> all = [.. page.Deeds.Select(deed => DeedButtons.Round(_kit, deed, page.Who, () => Does(deed, page.Who), Round))];
        all.Add(SignButton.WithIcon(_kit, Signs.Is + "teaching", Line.Of("people/teach"), () => _playing.Teaches(new(_who, null)), Round));
        all.Add(SignButton.WithIcon(_kit, "bonds/friends", Line.Of("people/close/title"), () => { if (_playing.Game() is { } game) CloseOnesBox.Open(_kit, _open, game.CloseTo(_who), Turn); }, Round));
        for (int at = 0; at < all.Count; at++)
        {
            all[at].Position = new(Size.X - Edge - (all.Count - at) * (Round + Apart) + Apart, 20);
            _deeds.AddChild(all[at]);
        }
    }

    private void Does(PersonDeed deed, PersonView who)
    {
        if (DeedButtons.AsksFirst(deed, who) is { } question) Dialog.Ask(_kit, _open, question, () => Do(deed.Does));
        else Do(deed.Does);
    }

    private void Do(Command does)
    {
        if (_playing.Does(does)) Again();
    }

    private void Lay()
    {
        if (Size.X <= 0) return;
        OwnPlan plan = OwnPlan.Page;
        float high = Size.Y - Foot;
        _paper.Size = new(Size.X, high);
        (_faces.Position, _faces.Size) = (new(0, high), new(Size.X, Foot));
        (_life.Position, _life.Size) = (new(plan.Left + 14, plan.LifeFrom + 14), new(Size.X - Edge - plan.Left - 14, high - plan.LifeFrom - 30));
        (_captive.Position, _captive.Size) = (new(plan.Right, Edge), new(plan.RightWide, CaptiveDeeds.High));
        _page = null;
        Again();
    }
}
