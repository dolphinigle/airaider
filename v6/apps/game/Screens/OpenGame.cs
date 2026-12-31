using Godot;
using Misfits.Calendar;
using Misfits.Content;
using Misfits.Core;
using Misfits.Game.Fort;
using Misfits.Game.Fort.Page;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Sound;
using Misfits.Media;
using Misfits.Modules;
using Misfits.Session;
using Misfits.Units;
using Misfits.Views;
using Misfits.Week;

namespace Misfits.Game.Screens;

/// <summary>
/// The game that is open, and the fort's page over it. Once a picture it takes in what the AI has answered; it looks at the game again only when something
/// has changed, and gives the page the whole new view.
/// </summary>
internal sealed partial class OpenGame : Node
{
    private const string Company = "Fort Misfits";
    /// <summary>So long the fort waits for names and words of people who have just come.</summary>
    private const double LongestWait = 4;

    private readonly KitTools _kit;
    private readonly OpenThings _open;
    private readonly Toasts _toasts;
    private readonly Saves _saves;
    private readonly SaveBoxes _boxes;
    private readonly FortPage _page;
    private readonly string _folder;
    private readonly ContentFiles _files;
    private readonly Rules _rules;
    private readonly Profile _profile;
    private MusicPlayer? _music;
    private GameSession? _game;
    private long _seen = -1;
    private double _waited;
    private string? _fault;

    /// <summary>With sounds and music, which the page itself knows nothing of.</summary>
    public void Sounds(SoundPlayer sounds, IMediaSource files)
    {
        AddChild(new FortSounds(sounds, files, _page.Stage));
        AddChild(_music = new(files));
        _music.Changed += () => _page.Plays(_music.Piece is { } piece ? new(piece.Title, piece.Artist) : null);
    }

    /// <param name="folder">Where the player's own files lie.</param>
    public OpenGame(KitTools kit, OpenThings open, Toasts toasts, Control ground, Saves saves, string folder)
    {
        (_kit, _open, _toasts, _saves, _folder) = (kit, open, toasts, saves, folder);
        _files = ContentFolder.Read(ContentHere.Folder);
        _rules = new(_files, GameModules.All());
        _profile = Profile.Open(Path.Combine(folder, "profile.json"));
        _boxes = new(kit, open, saves, Load, TimeProvider.System);
        _page = new(kit, Go);
        _page.SetAnchorsPreset(Control.LayoutPreset.FullRect);
        ground.AddChild(_page);
        open.EscapeOnGround += Menu;
    }

    /// <summary>The game played last, or a new company if there is none that can be opened.</summary>
    public void GoOn()
    {
        foreach (FoundSave save in _saves.All().Where(save => save.About is not null).OrderByDescending(save => save.About!.SavedAt))
        {
            try
            {
                Take(GameSession.Open(_rules, save.Path, _profile, Place()));
                return;
            }
            catch (UnreadableSave) { } // It stays where it is and says so in Load.
        }
        Take(Founded());
    }

    public override void _Process(double delta)
    {
        if (_game is not { } game) return;
        game.CollectAnswers();
        if (game.IsWeekPlaying)
        {
            ComeHome(game, delta);
            return;
        }
        if (game.Moment == _seen) return;
        _seen = game.Moment;
        if (game.SaveFault is { } fault && fault != _fault) _toasts.Say(_kit, new("session/save-failed", [new Slot("why", fault)]), Tone.Bad);
        _fault = game.SaveFault;
        FortPageView view = game.Reading.FortPageView(game.Ask(Foreseeing.ThisWeek, default).Last);
        _page.Show(view);
        _music?.AtHome(view.Fort.Season.Name);
    }

    public override void _ExitTree() => Leave();

    /// <summary>The game is saved and closed.</summary>
    public void Leave()
    {
        _game?.Dispose();
        _game = null;
        _open.EscapeOnGround -= Menu;
    }

    /// <summary>For tests: which week it is.</summary>
    internal int Week => _game?.Reading.Week() ?? 0;

    private void ComeHome(GameSession game, double delta)
    {
        Result? week;
        try { week = game.Week; }
        catch (InvalidOperationException fault)
        {
            game.Report(fault);
            _toasts.Say(_kit, Line.Of("session/week-failed"), Tone.Bad);
            return;
        }
        if (week is null) return;
        // Whoever is new is met with their words, if these come soon.
        OneUnit[] met = [.. week.Facts.OfType<UnitJoined>().Select(joined => new OneUnit(joined.Unit))];
        _waited += delta;
        if (_waited < LongestWait && game.IsWaitingFor(met)) return;
        game.Shows(met);
        game.ArriveHome();
    }

    private void Go(Goes to)
    {
        if (_game is not { } game) return;
        switch (to)
        {
            case Goes.Menu: Menu(); break;
            case Goes.EndWeek:
                _waited = 0;
                if (game.BeginWeek(new EndWeek()) is { } no) _toasts.Say(_kit, no.Why, Tone.Bad);
                break;
            default: _toasts.Say(_kit, Line.Of("fort-page/not-yet"), Tone.Plain); break;
        }
    }

    // There is no title yet (7.1): leaving the game saves it and closes the program.
    private void Menu()
    {
        if (_game is { } game) MenuBox.Open(_kit, _open, _boxes, new(game.Company, CanSave: !game.IsWeekPlaying, title => game.Save(title), () => GetTree().Quit()));
    }

    private void Load(FoundSave save)
    {
        // The open one is saved first; it may be the one that is wanted.
        _game?.Dispose();
        _game = null;
        try { Take(GameSession.Open(_rules, save.Path, _profile, Place())); }
        catch (UnreadableSave)
        {
            _toasts.Say(_kit, Line.Of("saves/broken"), Tone.Bad);
            GoOn();
        }
        _open.CloseAll();
    }

    private void Take(GameSession game) => (_game, _seen) = (game, -1);

    private GameSession Founded()
    {
        Reading before = _rules.Read(_rules.Start((ulong)Random.Shared.NextInt64()));
        Result begun = _rules.Apply(before, new BeginCompany());
        return new(_rules, begun.State, Company, new Desk(), _profile, Place());
    }

    private SessionPlace Place() => new(_saves.Folder, Path.Combine(_folder, "reports"), BuildNumber.Full, ContentFolder.Fingerprint(_files), WeekOf: reading => reading.Week());
}
