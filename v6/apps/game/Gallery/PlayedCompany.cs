using Misfits.Core;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Kit;
using Misfits.Game.Screens;
using Misfits.Views;

namespace Misfits.Game.Gallery;

/// <summary>A company of tools/saves under one page that is tried alone: what is pressed there is done, and the page is shown the game anew.</summary>
internal sealed class PlayedCompany
{
    private readonly KitTools _kit;
    private readonly Rules _rules;
    private IOpenPage? _page;

    public PlayedCompany(KitTools kit, string name)
    {
        (Rules rules, Reading game) = SomeCompany.ToPlay(name);
        (_kit, _rules, Game, kit.Book.Game) = (kit, rules, game, game);
        Playing = new(() => Game, Does, (_, _, _) => { }, _ => { }, _ => { });
    }

    public Reading Game { get; private set; }
    public Playing Playing { get; }

    /// <summary>What was told by the last thing that was done.</summary>
    public Seq<Fact> Told { get; private set; } = [];

    /// <summary>The page is there: from now on it is shown every change.</summary>
    public void Shows(IOpenPage page)
    {
        _page = page;
        page.Show(Game.FortPageView(coming: null), coming: null);
    }

    public bool Does(Command command)
    {
        Result done = _rules.Apply(Game, command);
        if (done.Refused is not null) return false;
        (Game, Told) = (_rules.Read(done.State), done.Facts);
        _kit.Book.Game = Game;
        if (_page is { } page) Shows(page);
        return true;
    }
}
