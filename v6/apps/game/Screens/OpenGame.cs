using Godot;
using Misfits.Calendar;
using Misfits.Content;
using Misfits.Core;
using Misfits.Game.Board;
using Misfits.Game.Fort;
using Misfits.Game.Fort.Page;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Paper;
using Misfits.Game.Paper.Year;
using Misfits.Game.People;
using Misfits.Game.Playback;
using Misfits.Game.Screens.Options;
using Misfits.Game.Screens.Start;
using Misfits.Game.Sound;
using Misfits.Media;
using Misfits.Modules;
using Misfits.Quests;
using Misfits.Session;
using Misfits.Units;
using Misfits.Views;
using Misfits.Work;
using Misfits.Week;
using Paintings = Misfits.Game.Fame.Paintings;

namespace Misfits.Game.Screens;

/// <summary>
/// The title, or the game that is open and the fort's page over it. Once a picture it takes in what the AI has answered; it looks at the game again only when something
/// has changed, and gives the page the whole new view.
/// </summary>
internal sealed partial class OpenGame : Node
{
    private const string Roster = "roster", Teaching = "teaching", Captives = "captives", Letters = "letters", Journal = "journal", MarketLeavesOut = "market-leaves-out";
    /// <summary>In seconds: so long the fort waits for names and words of people who have just come, and for a click to end. What is held longer is being dragged.</summary>
    private const double LongestWait = 4, LongestPress = .5;
    private static readonly Key<Moment> PutToWork = new("skill/put-to-work");

    private readonly KitTools _kit;
    private readonly OpenThings _open;
    private readonly Toasts _toasts;
    private readonly Saves _saves;
    private readonly SaveBoxes _boxes;
    private readonly KeptOptions _kept;
    private readonly OptionsBox _options;
    private readonly FortPage _page;
    private readonly TitlePage _title;
    private readonly Playing _playing;
    private readonly List<Control> _pages = [];
    private PersonPopup? _person;
    private FortPageView? _view;
    private Forecast? _coming;
    private readonly string _folder;
    private readonly ContentFiles _files;
    private readonly Rules _rules;
    private readonly Profile _profile;
    private readonly PeopleWords _words = new(ContentHere.Folder, "en");
    private readonly EnvoyWords _envoys = new(ContentHere.Folder, "en");
    private readonly EnemyWords _enemies = new(ContentHere.Folder, "en");
    private readonly PaperTools _paper;
    private readonly PaperWords _stories;
    private readonly WeekPlayback _playback;
    private readonly Paintings _paintings;
    private MusicPlayer? _music;
    private SoundPlayer? _sounds;
    private IReadOnlyList<Recording> _recordings = [];
    private FortSounds? _fortSounds;
    private Heard? _heard;
    private GameSession? _game;
    private long _seen = -1;
    private double _waited, _heldFor;
    private bool _isHeld;
    private string? _fault;
    /// <summary>A week is over, and the player has not been shown yet what it brought.</summary>
    private bool _hasCome;

    /// <summary>With sounds and music, which the page itself knows nothing of.</summary>
    public void Sounds(SoundPlayer sounds, IMediaSource files)
    {
        (_sounds, _heard, _recordings) = (sounds, new(sounds, files), SoundTables.Recordings(files));
        AddChild(_fortSounds = new(sounds, files, _page.Stage));
        AddChild(_music = new(files));
        _playback.Sounds = new(sounds, _music, _heard, _fortSounds);
        _music.Changed += () => _page.Plays(_music.Named is { } piece ? new(piece.Title, piece.Artist) : null);
        _kept.Changed += Listen;
        Listen();

        void Listen()
        {
            _kept.ApplyTo(sounds);
            _music.IsNamed = _kept.Now.NamesMusic;
        }
    }

    /// <param name="folder">Where the player's own files lie.</param>
    public OpenGame(KitTools kit, OpenThings open, Toasts toasts, Control ground, Saves saves, string folder)
    {
        (_kit, _open, _toasts, _saves, _folder) = (kit, open, toasts, saves, folder);
        _files = ContentFolder.Read(ContentHere.Folder);
        _rules = new(_files, GameModules.All());
        _profile = Profile.Open(Path.Combine(folder, "profile.json"));
        _playback = new(kit, open, _words);
        _paintings = new(Path.Combine(folder, "paintings"), tier => _game?.Desk.Get(PaintingOf(tier), "") is { Length: > 0 } name ? name : null);
        _boxes = new(kit, open, saves, Load, TimeProvider.System);
        _kept = new(Path.Combine(folder, "options.json"));
        _options = new(kit, open, _kept, new(() => _game is { IsWeekPlaying: false } game ? game.Reading : null, Do, ForgetProgress), new(kit, open, () => _recordings));
        _kept.ApplyToWindow();
        _kept.Changed += _kept.ApplyToWindow;
        _stories = new(ContentHere.Folder, "en", Teller.Of(ContentHere.Folder, "en"));
        _paper = new(() => _game?.Reading, _stories, _words, Hear, ToBoard, year => OpenPage(() => new ChroniclePage(_kit, _open, _paper!, _open.CloseTop, year)), new(ContentHere.Folder, "en", Teller.Of(ContentHere.Folder, "en")), unit => OpenLetter(unit));
        _page = new(kit, Go);
        _page.SetAnchorsPreset(Control.LayoutPreset.FullRect);
        // While the week is being worked out nobody is moved: it goes on from the fort as it was.
        _playing = new(() => _game is { IsWeekPlaying: false } game ? game.Reading : null, AskOrDo, SaysToWork, Inside, ShowGood)
        {
            Teaches = OpenTeaching,
            ToSide = ToSide,
            Greetings = faction => _game is { } game ? _envoys.GreetingsOf(game.Reading, faction) : [],
            Speaks = (voice, kind) => _sounds?.Say(voice, kind, cutsIn: true),
        };
        (kit.Asks, kit.Explains, kit.AsksFoe, kit.Meets) = (Ask, InShort, Meet, OpenPerson);
        _page.CanPlay(_playing);
        _page.Built += building => { if (_game is { } game) BuiltBox.Open(kit, open, game.Reading.Built(building), () => Inside(building)); };
        _title = new(kit, new(Load, NewCompany, () => _boxes.OpenLoad(isInGame: false), _options.Open, () => GetTree().Quit())) { Visible = false };
        foreach (Control page in new Control[] { _page, _title }) ground.AddChild(page);
        _page.GoalPressed += OpenGoal;
        _page.BuildOpened += ShowHowToBuild;
        _page.MenuMet += MeetMenu;
        open.EscapeOnGround += Escape;
        open.PageOpened += Rest;
    }

    /// <summary>The game played last, or the title if there is none that can be opened.</summary>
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
        ToTitle();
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
        GreetWhoIsBack(game.Reading);
        if (game.Moment == _seen)
        {
            SpeakUp(game, delta);
            return;
        }
        // The forecast may come between the two halves of a click. Pages lay their buttons anew for it, and the one being pressed would be gone.
        if (_isHeld && (_heldFor += delta) < LongestPress) return;
        _seen = game.Moment;
        _kit.Book.Game = game.Reading;
        if (game.SaveFault is { } fault && fault != _fault) _toasts.Say(_kit, new("session/save-failed", [new Slot("why", fault)]), Tone.Bad);
        _fault = game.SaveFault;
        _coming = game.Ask(Foreseeing.ThisWeek, default).Last;
        FortPageView view = _view = game.Reading.FortPageView(_coming);
        NoteMenus(game, view);
        MarkNewMenus(game, view);
        _page.Show(view);
        _pages.RemoveAll(page => !IsInstanceValid(page) || !page.IsInsideTree());
        foreach (IOpenPage page in _pages.Cast<IOpenPage>().ToList()) page.Show(view, _coming);
        if (_person is { } person && IsInstanceValid(person) && person.IsInsideTree()) person.Again();
        _music?.AtHome(view.Fort.Season.Name);
        if (!_hasCome) return;
        _hasCome = false;
        ShowWeek(game, view);
    }

    public override void _Input(InputEvent happened)
    {
        if (happened is InputEventMouseButton { ButtonIndex: MouseButton.Left } button) (_isHeld, _heldFor) = (button.Pressed, 0);
    }

    public override void _ExitTree() => Leave();

    /// <summary>The game is saved and closed.</summary>
    public void Leave()
    {
        Close();
        _open.EscapeOnGround -= Escape;
        _open.PageOpened -= Rest;
    }

    /// <summary>But from a building's page one comes back to the building tree it was opened from.</summary>
    private void Rest()
    {
        if (!_page.Tree.Visible) _page.ShowLayer(Goes.Rooms);
    }

    private void Close()
    {
        _game?.Dispose();
        (_game, _view, _hasCome, _kit.Book.Game) = (null, null, false, null);
        _ofGoals.Clear();
        (_newMenus, _isAsked) = ([], false);
    }

    /// <summary>For tests: which week it is.</summary>
    internal int Week => _game?.Reading.Week() ?? 0;
    internal Reading? Reading => _game?.Reading;
    /// <summary>Every page shows the game as it is, with its forecast.</summary>
    internal bool IsUpToDate => _game is { } game && game.Moment == _seen && !game.Ask(Foreseeing.ThisWeek, default).IsBeingWorkedOut;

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
        // Whoever is new is met with their words, and the squad has its own, if these come soon.
        Whom[] met = [.. week.Facts.OfType<UnitJoined>().Select(joined => new OneUnit(joined.Unit)), .. week.Facts.OfType<SquadLeft>().Select(left => new TalkOf(left.Quest.Id))];
        _waited += delta;
        if (_waited < LongestWait && game.IsWaitingFor(met)) return;
        game.Shows(met);
        bool isOver = _playback.IsOver(game, week.Facts);
        // The fort isn't drawn behind what covers it.
        _page.Visible = !_playback.IsOpen;
        if (!isOver) return;
        game.ArriveHome();
        Note(week.Facts);
        _hasCome = true;
    }

    /// <summary>What a page does for the player. Whoever makes the company bigger than its manpower is asked about first; then it isn't done yet.</summary>
    private bool AskOrDo(Command command)
    {
        if (_game?.Reading.CrowdedBy(command) is not { } crowded) return Do(command);
        ManpowerBox.Ask(_kit, _open, crowded, () => Do(command));
        return false;
    }

    internal bool Do(Command command)
    {
        if (_game is not { } game) return true;
        Result done;
        try { done = game.Do(command); }
        catch (Exception fault) // Whatever broke: the game stands where it stood before, and the report says what it was.
        {
            game.Report(fault);
            GD.PushError(fault.ToString());
            _toasts.Say(_kit, Line.Of("session/command-failed"), Tone.Bad);
            return false;
        }
        _kit.Book.Game = game.Reading;
        Note(done.Facts);
        if (done.Refused is not { } no) return true;
        _toasts.Say(_kit, no.Why, Tone.Bad);
        return false;
    }

    /// <summary>One of their lines to the work they have just been given, with their voice: about its skill or about the building, all in one draw (D-1103 point 4339).</summary>
    private async void SaysToWork(Id<Unit> unit, Key<Skill> skill, Action<string> says)
    {
        if (_game?.Reading is not { } reading) return;
        Moment moment = reading.Def(PutToWork);
        List<Func<Seq<SpokenLine>>> lines = [_words.LinesFor(reading, unit, moment, skill.Name)];
        if (reading.SeatOf(unit) is { } seat && reading.Find(new Key<Moment>("building/" + seat.Building)) is { } building) lines.Add(_words.LinesFor(reading, unit, building));
        // They lie on the disk.
        SpokenLine[] all = await Task.Run(() => lines.SelectMany(some => some()).ToArray());
        if (all.Length == 0 || !IsInstanceValid(this) || _game is null) return;
        SpokenLine line = all[Random.Shared.Next(all.Length)];
        says(line.Says);
        if (reading.Unit(unit).Voice is { } voice && (moment.Clip ?? line.Expression) is { } clip) _sounds?.Say(voice.Name, clip.Name, cutsIn: true);
    }

    private void Hear(Shout shout)
    {
        _playback.Shouted = shout;
        if (_game?.Reading.Unit(shout.By).Voice is { } voice && shout.Line.Expression is { } clip) _sounds?.Say(voice.Name, clip.Name, cutsIn: true);
    }

    private void Hear(RemarkView by, SpokenLine line)
    {
        if (by.Voice is { } voice && line.Expression is { } clip) _sounds?.Say(voice.Name, clip.Name, cutsIn: true);
    }

    private void Escape()
    {
        if (_game is not null && !_page.StepBack()) Menu();
    }

    private void Menu()
    {
        if (_game is { } game) MenuBox.Open(_kit, _open, _boxes, _options.Open, new(game.Company, game.Number, CanSave: !game.IsWeekPlaying, title => game.Save(title), ToTitle));
    }

    private void Load(FoundSave save)
    {
        // The open one is saved first; it may be the one that is wanted.
        Close();
        try { Take(GameSession.Open(_rules, save.Path, _profile, Place())); }
        catch (UnreadableSave)
        {
            ToTitle();
            _toasts.Say(_kit, Line.Of("saves/broken"), Tone.Bad);
            return;
        }
        _open.CloseAll();
    }

    private void Take(GameSession game)
    {
        (_game, _seen, _kit.Book.Game) = (game, -1, game.Reading);
        (_page.Visible, _title.Visible) = (true, false);
        _fortSounds?.IsQuiet = false;
        // What a place says takes longest the first time; so it is asked once before anybody is lifted.
        if (game.Reading.Roster() is [var first, ..] && game.Reading.JobPlates(coming: null) is [var any, ..]) game.Reading.PlaceFor(first.Unit, any.Building);
    }
}
