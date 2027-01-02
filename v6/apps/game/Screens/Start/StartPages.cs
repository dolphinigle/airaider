using Godot;
using Misfits.Content;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.NewGame;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Screens.Start;

/// <summary>What every page of a new company needs.</summary>
/// <param name="Does">Chooses something; why it can't be is told to the player.</param>
/// <param name="Next">The page after this one.</param>
/// <param name="Hears">Plays a clip of a voice.</param>
/// <param name="IsFirstTimeMaking">Whether this player makes a person for the first time. It is so only once.</param>
internal sealed record StartTools(KitTools Kit, OpenThings Open, Founder Founder, PeopleWords Words, Action<Command> Does, Action Next, Action<string, string> Hears, Func<bool> IsFirstTimeMaking)
{
    /// <summary>Something else is said of the player's person.</summary>
    public void Says(Func<Flavor, Flavor> says) => Does(new DescribeYourself(says(Founder.Reading.SaidOfYou())));
}

/// <summary>One of the pages on which a company is chosen. It shows the choices as they are, all of them filled in from the beginning.</summary>
internal abstract partial class StartPage(KitTools kit, string picture, Control? under = null) : PaintedPage(kit, picture, under)
{
    private NewCompanyView? _shown;

    public void Show(NewCompanyView view)
    {
        if (view.Equals(_shown)) return;
        _shown = view;
        Lay(view);
    }

    protected abstract void Lay(NewCompanyView view);
}

/// <summary>The way from the player's own person to the difficulty (docs/design/new-company.md, "The start, in order"). Back and Escape go one page back, from the first to the title.</summary>
internal sealed partial class StartPages : Control
{
    private readonly Founder _founder;
    private readonly Action _leaves, _begins;
    private readonly Seq<Func<StartPage>> _all;
    private readonly SignButton _back;
    private StartPage? _page;
    private int _at;

    /// <param name="leaves">To the title.</param>
    /// <param name="begins">The company begins.</param>
    public StartPages(KitTools kit, OpenThings open, Toasts toasts, Founder founder, PeopleWords words, Action<string, string> hears, Func<bool> isFirstTimeMaking, Action leaves, Action begins)
    {
        (_founder, _leaves, _begins) = (founder, leaves, begins);
        StartTools tools = Tools = new(kit, open, founder, words, command => { if (founder.Do(command) is { } no) toasts.Say(kit, no.Why, Tone.Bad); }, Next, hears, isFirstTimeMaking);
        _all =
        [
            () => founder.Reading.IsSelfMade() ? new MakePage(tools, () => Take(isMade: false)) : new RollPage(tools, () => Take(isMade: true)),
            () => new HomePage(tools),
            () => new FlagPage(new(kit, () => founder.Reading, tools.Does, Next)),
            () => new ReadyPage(tools),
        ];

        SetAnchorsPreset(LayoutPreset.FullRect);
        _back = new(kit, "arrow", Line.Of("start/back"), Back, 60) { Position = new(24, 24) };
        AddChild(_back);
        Go(0);
    }

    /// <summary>For the gallery and its trial.</summary>
    internal StartTools Tools { get; }
    internal int Count => _all.Count;

    public override void _EnterTree() => _founder.Changed += Fill;
    public override void _ExitTree() => _founder.Changed -= Fill;

    public void Back()
    {
        if (_at == 0) _leaves();
        else Go(_at - 1);
    }

    /// <summary>The person they make, or the one the dice brought: the other waits.</summary>
    private void Take(bool isMade)
    {
        // Nobody begins with an empty page: it is the person the dice brought, until something of theirs is changed.
        if (isMade && !_founder.Reading.HasOwnChoices()) _founder.Do(new BeginFromTheDice());
        _founder.Do(new TakeYourself(isMade));
        Go(_at);
    }

    private void Next()
    {
        if (_at + 1 == _all.Count) _begins();
        else Go(_at + 1);
    }

    /// <param name="to">From 0.</param>
    internal void Go(int to)
    {
        _page?.QueueFree();
        (_at, _page) = (to, _all[to]());
        AddChild(_page);
        MoveChild(_page, 0);
        Fill();
    }

    private void Fill()
    {
        // With "Begin" there is nothing left to choose, and the page is on its way out.
        if (_founder.Reading.IsChoosing()) _page!.Show(_founder.Reading.NewCompanyView());
    }
}
