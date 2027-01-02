using Misfits.Core;
using Misfits.Fort;
using Misfits.Game.Fort.Page.Inside;
using Misfits.Game.Kit.Layers;
using Misfits.Session;
using Misfits.Views;

namespace Misfits.Game.Screens;

/// <summary>What the player is shown on the fort, each thing once in a company: how the first building is built, every menu that opens, and what an upgrade opens in its building (D-1103 points 4571, 4572, 4574, 4577).</summary>
internal sealed partial class OpenGame
{
    // On the desk of the save.
    private const string MenusSeen = "menus-seen", MenusMet = "menus-met", OpeningsSeen = "openings-seen", BuildWasShown = "build-was-shown";
    /// <summary>The menus that have opened since the player last stood on the fort.</summary>
    private Goes[] _newMenus = [];
    /// <summary>"Show me" was pressed: the way is shown again, though it was shown before.</summary>
    private bool _isAsked;

    /// <summary>The button that opens the Build layer; what comes then is <see cref="ShowHowToBuild"/>.</summary>
    private void ShowTheWay()
    {
        _open.CloseAll();
        _page.ShowLayer(Goes.Rooms);
        _isAsked = true;
        Spotlight light = new(_kit, [new(() => _page.MenuAt(Goes.Build), Line.Of("fort-page/show/click-this"))]);
        light.Ended += wasPressed => _isAsked &= wasPressed;
        _open.Point(light);
    }

    /// <summary>The first time the Build layer opens: a place, and then the sign.</summary>
    private void ShowHowToBuild()
    {
        if (_game is not { } game || !_isAsked && (!SpeaksUp || game.Desk.Get(BuildWasShown, otherwise: false))) return;
        _isAsked = false;
        if (game.Reading.FirstToBuild() is not { } building || _page.Build.PlaceFor(building) is not { } place) return;
        game.Desk.Set(BuildWasShown, true);
        // Another empty place is as good as the one that is shown.
        Spotlight light = new(_kit, [new(() => _page.Build.At(place), Line.Of("fort-page/show/a-place"))]) { AlsoTakes = _page.Build.IsEmptyPlace };
        light.Ended += wasPressed => { if (wasPressed && _page.Build.HasPlace) ShowTheSign(building); };
        _open.Point(light);
    }

    private void ShowTheSign(Key<BuildingKind> building)
    {
        if (_game is not { } game) return;
        _page.Build.ShowSign(building);
        _open.Point(new(_kit, [new(() => _page.Build.SignAt(building), Line.Of("fort-page/show/a-sign", ("building", game.Reading.ToBuild(building).Sign.Name)))]));
    }

    /// <summary>What was open when the company was first seen is nothing new.</summary>
    private void NoteMenus(GameSession game, FortPageView view)
    {
        string[] open = [.. view.Menus.Where(menu => menu.Opens is null).Select(menu => $"{menu.To}")];
        string[] seen = game.Desk.Get<string[]>(MenusSeen, []);
        if (seen.Length == 0) game.Desk.Set(MenusSeen, open);
        _newMenus = seen.Length == 0 ? [] : [.. view.Menus.Where(menu => menu.Opens is null && !seen.Contains($"{menu.To}")).Select(menu => menu.To)];
    }

    /// <summary>The menus nobody was on yet carry a mark, from the first day on (D-1103 point 4674).</summary>
    private void MarkNewMenus(GameSession game, FortPageView view) =>
        _page.NewMenus = [.. view.Menus.Where(menu => menu.Opens is null).Select(menu => menu.To).Where(menu => !game.Desk.Get<string[]>(MenusMet, []).Contains($"{menu}"))];

    /// <summary>The War Room's button on the Quests page carries the mark until it was pressed (D-1103 point 4752).</summary>
    private bool IsWarRoomNew => _game is { } game && !game.Desk.Get<string[]>(MenusMet, []).Contains($"{Goes.WarRoom}");

    private void MeetMenu(Goes menu)
    {
        if (_game is not { } game || _view is not { } view) return;
        game.Desk.Set(MenusMet, game.Desk.Get<string[]>(MenusMet, []).Append($"{menu}").ToArray());
        MarkNewMenus(game, view);
    }

    private void ShowNewMenus(GameSession game)
    {
        Goes[] shown = _newMenus;
        _newMenus = [];
        game.Desk.Set(MenusSeen, game.Desk.Get<string[]>(MenusSeen, []).Concat(shown.Select(menu => $"{menu}")).ToArray());
        _open.Point(new(_kit, [.. shown.Select(menu => new PointedAt(() => _page.MenuAt(menu), DoneAt(menu)))], saysHowToClose: true));
    }

    /// <summary>What an upgrade has put on a building's sheet, as soon as the player comes to it.</summary>
    private void ShowOpenings(InsidePage page)
    {
        if (!SpeaksUp || _game is not { } game || _open.IsPointing || !_open.IsOnTop(page) || page.Sheet is not { Openings: { Count: > 0 } there }) return;
        string[] seen = game.Desk.Get<string[]>(OpeningsSeen, []);
        Opening[] anew = [.. there.Where(one => !seen.Contains(one.Name))];
        if (anew.Length == 0) return;
        game.Desk.Set(OpeningsSeen, seen.Concat(anew.Select(one => one.Name)).ToArray());
        // The sheet is laid anew after each command, so it is asked each time.
        _open.Point(new(_kit, [.. anew.Select(opening => new PointedAt(() => page.Sheet?.Openings.FirstOrDefault(one => one.Name == opening.Name)?.Where, opening.Says))], saysHowToClose: true));
    }

    /// <summary>What a menu that wasn't there from the beginning is for.</summary>
    private static Line DoneAt(Goes menu) => menu switch
    {
        Goes.Quests => Line.Of("fort-page/new/quests"),
        Goes.Newspaper => Line.Of("fort-page/new/newspaper"),
        Goes.Captives => Line.Of("fort-page/new/captives"),
        Goes.MailRoom => Line.Of("fort-page/new/mail-room"),
        Goes.Teaching => Line.Of("fort-page/new/teaching"),
        Goes.Fortune => Line.Of("fort-page/new/fortune"),
        Goes.Market => Line.Of("fort-page/new/market"),
        Goes.Inventory => Line.Of("fort-page/new/inventory"),
        Goes.Relics => Line.Of("fort-page/new/relics"),
        Goes.Embassy => Line.Of("fort-page/new/embassy"),
        Goes.Journal => Line.Of("fort-page/new/journal"),
        _ => throw new ArgumentOutOfRangeException(nameof(menu), menu, "This one is there from the beginning."),
    };
}
