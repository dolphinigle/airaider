using Godot;
using Misfits.Content;
using Misfits.Core;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.People;

/// <summary>
/// Somebody over whatever one was doing (D-1103 points 4128, 4369, 4566): their own page's paper at 94% of the screen. It only informs; what one can do with them, and everybody else, is on their
/// page, which is one press away.
/// </summary>
internal sealed partial class PersonPopup : Control
{
    /// <summary>94% of the screen.</summary>
    public static readonly Vector2 Whole = new(1804, 1015);
    private const float Edge = 24, ButtonWide = 250, ButtonHigh = 62;
    private readonly Playing _playing;
    private readonly PeopleWords _words;
    private readonly OwnPaper _paper;
    private readonly LifeOnPaper _life;
    private PersonPageView? _page;
    private Id<Unit> _who;

    /// <param name="toPage">None: no page can be opened now.</param>
    public PersonPopup(KitTools kit, OpenThings open, Playing playing, PeopleWords words, Id<Unit> who, Action<Id<Unit>>? toPage)
    {
        (_playing, _words, _who, CustomMinimumSize, Size, ClipContents) = (playing, words, who, Whole, Whole, true);
        _paper = new(kit, OwnPlan.Popup, kit.Asks) { Size = Whole };
        float left = OwnPlan.Popup.Left, from = OwnPlan.Popup.LifeFrom, foot = Whole.Y - Edge - ButtonHigh;
        _life = new(kit) { Position = new(left, from), Size = new(Whole.X - Edge - left, foot - from - 12) };
        foreach (Control part in new Control[] { _paper, _life, new SignButton(kit, "cross", Line.Of("kit/close"), open.CloseTop) { Position = new(Edge, Edge) } }) AddChild(part);
        if (toPage is not null) AddChild(new WordButton(kit, Line.Of("people/open-page"), () => toPage(_who)) { CustomMinimumSize = new(ButtonWide, ButtonHigh), Position = new(Whole.X - Edge - ButtonWide, foot) });
        Again();
    }

    internal PersonPageView? Page => _page;

    /// <summary>The game is another now: what stands here is asked anew.</summary>
    public void Again()
    {
        if (_playing.Game() is not { } game || !game.HasPage(_who)) return;
        PersonPageView page = game.PersonPage(_who);
        if (page == _page) return;
        _page = page;
        _paper.Show(page, game, _words);
        _life.Show(_words.LifeOf(game, _who), page.Character);
    }

    /// <summary>To somebody else.</summary>
    internal void Turn(Id<Unit> who)
    {
        _who = who;
        Again();
    }
}
