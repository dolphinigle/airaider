using Godot;
using Misfits.Calendar;
using Misfits.Content;
using Misfits.Core;
using Misfits.Finds;
using Misfits.Game.Asked;
using Misfits.Fort;
using Misfits.Game.Board;
using Misfits.Game.Fort;
using Misfits.Game.Fort.Page;
using Misfits.Game.Fort.Page.AllJobs;
using Misfits.Game.Fort.Page.Goods;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Fort.Page.Inside;
using Misfits.Game.Fortune;
using Misfits.Game.Fortune.Reveal;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Paper;
using Misfits.Game.Paper.Calendar;
using Misfits.Game.Paper.Old;
using Misfits.Game.Paper.Year;
using Misfits.Game.People;
using Misfits.Game.People.Captives;
using Misfits.Game.People.Items;
using Misfits.Game.People.Relics;
using Misfits.Game.People.Spirits;
using Misfits.Game.People.Teaching;
using Misfits.Game.Playback;
using Misfits.Game.Report;
using Misfits.Game.Sound;
using Misfits.Game.WeekEnd;
using Misfits.Media;
using Misfits.Modules;
using Misfits.Quests;
using Misfits.Records;
using Misfits.Session;
using Misfits.Needs;
using Misfits.Stock;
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
    private const string Company = "Fort Misfits", Roster = "roster", Teaching = "teaching", Captives = "captives";
    /// <summary>So long the fort waits for names and words of people who have just come.</summary>
    private const double LongestWait = 4;
    private static readonly Key<Moment> PutToWork = new("skill/put-to-work");

    private readonly KitTools _kit;
    private readonly OpenThings _open;
    private readonly Toasts _toasts;
    private readonly Saves _saves;
    private readonly SaveBoxes _boxes;
    private readonly FortPage _page;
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
    private readonly EnemyWords _enemies = new(ContentHere.Folder, "en");
    private readonly PaperTools _paper;
    private readonly WeekPlayback _playback;
    private MusicPlayer? _music;
    private SoundPlayer? _sounds;
    private Heard? _heard;
    private GameSession? _game;
    private long _seen = -1;
    private double _waited;
    private string? _fault;
    /// <summary>A week is over, and the player has not been shown yet what it brought.</summary>
    private bool _hasCome;

    /// <summary>With sounds and music, which the page itself knows nothing of.</summary>
    public void Sounds(SoundPlayer sounds, IMediaSource files)
    {
        (_sounds, _heard) = (sounds, new(sounds, files));
        FortSounds fort = new(sounds, files, _page.Stage);
        AddChild(fort);
        AddChild(_music = new(files));
        _playback.Sounds = new(sounds, _music, _heard, fort);
        _music.Changed += () => _page.Plays(_music.Piece is { } piece ? new(piece.Title, piece.Artist) : null);
    }

    /// <param name="folder">Where the player's own files lie.</param>
    public OpenGame(KitTools kit, OpenThings open, Toasts toasts, Control ground, Saves saves, string folder)
    {
        (_kit, _open, _toasts, _saves, _folder) = (kit, open, toasts, saves, folder);
        _files = ContentFolder.Read(ContentHere.Folder);
        _rules = new(_files, GameModules.All());
        _profile = Profile.Open(Path.Combine(folder, "profile.json"));
        _playback = new(kit, open, _words);
        _boxes = new(kit, open, saves, Load, TimeProvider.System);
        _paper = new(() => _game?.Reading, new(ContentHere.Folder, "en", Teller.Of(ContentHere.Folder, "en")), _words, Company, Hear, ToBoard, year => OpenPage(() => new ChroniclePage(_kit, _open, _paper!, _open.CloseTop, year)));
        _page = new(kit, Go);
        _page.SetAnchorsPreset(Control.LayoutPreset.FullRect);
        // While the week is being worked out nobody is moved: it goes on from the fort as it was.
        _playing = new(() => _game is { IsWeekPlaying: false } game ? game.Reading : null, Do, SaysToWork, Inside, ShowGood) { Teaches = OpenTeaching, AsksOf = Ask };
        (kit.Asks, kit.AsksFoe) = (Ask, Meet);
        _page.CanPlay(_playing);
        _page.Built += building => { if (_game is { } game) BuiltBox.Open(kit, open, game.Reading.Built(building), () => Inside(building)); };
        ground.AddChild(_page);
        open.EscapeOnGround += Escape;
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
        _coming = game.Ask(Foreseeing.ThisWeek, default).Last;
        FortPageView view = _view = game.Reading.FortPageView(_coming);
        _page.Show(view);
        _pages.RemoveAll(page => !IsInstanceValid(page) || !page.IsInsideTree());
        foreach (IOpenPage page in _pages.Cast<IOpenPage>().ToList()) page.Show(view, _coming);
        if (_person is { } person && IsInstanceValid(person) && person.IsInsideTree()) person.Again();
        _music?.AtHome(view.Fort.Season.Name);
        if (!_hasCome) return;
        _hasCome = false;
        OpenReport(Line.Of("report/next-week"), () => { _open.CloseTop(); OpenPaper(null); });
    }

    public override void _ExitTree() => Leave();

    /// <summary>The game is saved and closed.</summary>
    public void Leave()
    {
        _game?.Dispose();
        _game = null;
        _open.EscapeOnGround -= Escape;
    }

    /// <summary>For tests: which week it is.</summary>
    internal int Week => _game?.Reading.Week() ?? 0;
    internal Reading? Reading => _game?.Reading;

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
        _hasCome = true;
    }

    private bool Do(Command command)
    {
        if (_game?.Do(command).Refused is not { } no) return true;
        _toasts.Say(_kit, no.Why, Tone.Bad);
        return false;
    }

    /// <summary>One of their lines to the work they have just been given, with their voice.</summary>
    private async void SaysToWork(Id<Unit> unit, Key<Skill> skill, Action<string> says)
    {
        if (_game?.Reading is not { } reading) return;
        Moment moment = reading.Def(PutToWork);
        Func<Seq<SpokenLine>> lines = _words.LinesFor(reading, unit, moment, skill.Name);
        // They lie on the disk.
        Seq<SpokenLine> all = await Task.Run(lines);
        if (all.Count == 0 || !IsInstanceValid(this) || _game is null) return;
        SpokenLine line = all[Random.Shared.Next(all.Count)];
        says(line.Says);
        if (reading.Unit(unit).Voice is { } voice && (moment.Clip ?? line.Expression) is { } clip) _sounds?.Say(voice.Name, clip.Name, cutsIn: true);
    }

    private void Hear(RemarkView by, SpokenLine line)
    {
        if (by.Voice is { } voice && line.Expression is { } clip) _sounds?.Say(voice.Name, clip.Name, cutsIn: true);
    }

    /// <summary>From the newspaper to the quest it brought.</summary>
    private void ToBoard(Id<Quest> quest)
    {
        _open.CloseTop();
        Go(Goes.Quests);
        if (_pages is [.., QuestsPage page]) page.Pick(quest);
    }

    internal void Go(Goes to)
    {
        if (_game is not { } game) return;
        // Other pages lead there too, and know nothing of the lock on its menu.
        if (_view?.Menus.FirstOrDefault(menu => menu.To == to) is { Opens: { } opens })
        {
            _toasts.Say(_kit, opens, Tone.Plain);
            return;
        }
        switch (to)
        {
            case Goes.Menu: Menu(); break;
            case Goes.Jobs: OpenPage(() => new JobsPage(_kit, _playing, Go, _open.CloseTop)); break;
            case Goes.Goods: OpenPage(() => new GoodsPage(_kit, _playing, Go, _open.CloseTop)); break;
            case Goes.People: OpenPage(() => new RosterPage(_kit, _playing, game.Desk.Get(Roster, KeptList.From(PeopleListState.AtFirst)).State, left => game.Desk.Set(Roster, KeptList.From(left)), OpenPerson, Go, _open.CloseTop)); break;
            case Goes.Teaching: OpenTeaching(null); break;
            case Goes.Relics: OpenPage(() => new RelicsPage(_kit, _open, _playing, (item, relic) => OpenPage(() => new InventoryPage(_kit, _open, _playing, Go, _open.CloseTop, (item, relic))), Go, _open.CloseTop)); break;
            case Goes.Inventory: OpenPage(() => new InventoryPage(_kit, _open, _playing, Go, _open.CloseTop)); break;
            case Goes.Morale: OpenSpirits(Units.Standing.Merc); break;
            case Goes.Terror: OpenSpirits(Units.Standing.Thrall); break;
            case Goes.Captives: OpenPage(() => new CaptivesPage(_kit, _playing, game.Desk.Get(Captives, KeptList.From(CaptivesPage.AtFirst)).State, left => game.Desk.Set(Captives, KeptList.From(left)), Go, _open.CloseTop)); break;
            case Goes.Quests: OpenPage(() => new QuestsPage(_kit, _playing, new(quest => _game!.Ask(Chances.OfCard, quest), quest => _game!.Ask(Fitting.OfCard, quest)), Go, _open.CloseTop)); break;
            // Once a year lies in the cellar, all of them are there, this week's with them.
            case Goes.Newspaper when game.Reading.HasOldPapers(): OpenPage(() => new OldPapersPage(_kit, _paper, week => OpenPaper(week), _open.CloseTop)); break;
            case Goes.Newspaper: OpenPaper(null); break;
            case Goes.Calendar: OpenPage(() => new CalendarPage(_kit, _paper, week => OpenPaper(week), _open.CloseTop)); break;
            case Goes.WeekReport: OpenReport(Line.Of("report/back"), _open.CloseTop); break;
            case Goes.EndWeek: OpenPage(() => new EndWeekPage(_kit, new(_playing, Go, OpenPerson), quest => _game!.Ask(Chances.OfCard, quest).Last, EndTheWeek, _open.CloseTop)); break;
            case Goes.Fortune: OpenPage(() => new FortunePage(_kit, _playing, Uncover, NotYet, Go, _open.CloseTop)); break;
            default: NotYet(); break;
        }
    }

    /// <summary>These finds are opened: the rules settle it at once, and the hall shows it.</summary>
    private async void Uncover(Seq<Id<Find>> finds)
    {
        if (_game is not { } game) return;
        Result done = game.Do(new OpenFinds(finds));
        if (done.Refused is { } no)
        {
            _toasts.Say(_kit, no.Why, Tone.Bad);
            return;
        }
        if (game.Reading.RevealView(done.Facts) is not { } reveal) return;
        Func<Dictionary<Id<Unit>, Greeting>> lines = Greeting.Of(game.Reading, _words, reveal);
        // They lie on the disk.
        Dictionary<Id<Unit>, Greeting> greetings = await Task.Run(lines);
        if (IsInstanceValid(this) && _game == game) OpenPage(() => new RevealPage(_kit, reveal, greetings, _heard, _open.CloseTop));
    }

    /// <summary>From "End the week?", which closes as the week begins to end.</summary>
    private void EndTheWeek()
    {
        if (_game is not { } game) return;
        _waited = 0;
        if (game.BeginWeek(new EndWeek()) is { } no) _toasts.Say(_kit, no.Why, Tone.Bad);
        else _open.CloseTop();
    }

    /// <summary>Morale and Terror are the same page of two sides: from one to the other, the first closes.</summary>
    private void OpenSpirits(Units.Standing whose)
    {
        if (_pages is [.., SpiritsPage last] && IsInstanceValid(last) && last.IsInsideTree())
        {
            if (last.Whose == whose) return;
            _pages.Remove(last);
            _open.CloseTop();
        }
        OpenPage(() => new SpiritsPage(_kit, _playing, whose, OpenPerson, Go, _open.CloseTop));
    }

    private void OpenTeaching(LessonAsked? asked)
    {
        if (_game is { } game) OpenPage(() => new TeachingPage(_kit, _playing, game.Desk.Get(Teaching, KeptList.From(TeachingPage.AtFirst)).State, left => game.Desk.Set(Teaching, KeptList.From(left)), asked, Go, _open.CloseTop));
    }

    /// <param name="week">None: always the newest.</param>
    private void OpenPaper(int? week) => OpenPage(() => new NewspaperPage(_kit, _open, _paper, _open.CloseTop, week));

    private void OpenReport(Line onBoard, Action goesOn)
    {
        if (_game?.Reading is { } reading && reading.LastReport() is not null) OpenPage(() => new ReportPage(_kit, new(() => _game?.Reading, _words, Hear), onBoard, goesOn));
        else _toasts.Say(_kit, Line.Of("report/none-yet"), Tone.Plain);
    }

    /// <summary>Somebody's own page over whatever is open (4128, 4369); closed, everything is as it was. A right-click on any face, card, row or figure comes here.</summary>
    internal void OpenPerson(Id<Unit> unit)
    {
        if (_game is null) return;
        _person = new(_kit, _playing, _words, unit, _open.CloseTop);
        _open.Open(_person, Layer.Popup);
    }

    private void NotYet() => _toasts.Say(_kit, Line.Of("fort-page/not-yet"), Tone.Plain);

    /// <summary>A building's page. From another page it lies over that one, and closing goes back there.</summary>
    internal void Inside(Key<BuildingKind> building)
    {
        if (_pages is [.., InsidePage open] && IsInstanceValid(open) && open.IsInsideTree()) open.GoTo(building);
        else OpenPage(() => new InsidePage(_kit, _open, _playing, building, Go, ToTree, _open.CloseTop));
    }

    /// <summary>From a building's page to its sign in the tree; closing that leads back to the page (point 4445).</summary>
    private void ToTree(Key<BuildingKind> building)
    {
        _open.CloseAll();
        _page.ShowTree(building, () => Inside(building));
    }

    private void ShowGood(Key<Good> good)
    {
        if (_game is { } game) GoodPopup.Open(_kit, _open, one => game.Reading.GoodPopup(one, _coming), good);
    }

    /// <summary>The popup of anything that was pressed while reading something else (popups.md, "Popup or page").</summary>
    private void Ask(Topic topic)
    {
        if (_game is not { } game) return;
        TopicPopups.Open(_kit, _open, new(one => game.Reading.TopicView(one, game.Reading.FortPageView(_coming), _coming), OpenPerson, ShowGood, Inside, OpenSpirits, need => (game.Reading.BuildingFor(need), game.Reading.Def(need).Whose), one => game.Reading.Def(one), Go), topic);
    }

    /// <summary>An enemy's own page, over the quest it waits on.</summary>
    private EnemyPopup? Meet(EnemyPageView enemy) => _game is { } game ? EnemyPopup.Open(_kit, _open, game.Reading, _enemies, enemy) : null;

    /// <summary>A page over the fort. It is opened once: asked for again from itself, it stays.</summary>
    private void OpenPage<TPage>(Func<TPage> make) where TPage : Control, IOpenPage
    {
        if (_view is not { } view || _pages is [.., TPage last] && IsInstanceValid(last) && last.IsInsideTree()) return;
        TPage page = make();
        _pages.Add(page);
        _open.Open(page, Layer.Page, onEscape: () => { if (!page.StepBack()) _open.CloseTop(); });
        page.Show(view, _coming);
    }

    private void Escape()
    {
        if (!_page.StepBack()) Menu();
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

    private void Take(GameSession game)
    {
        (_game, _seen) = (game, -1);
        // What a place says takes longest the first time; so it is asked once before anybody is lifted.
        if (game.Reading.Roster() is [var first, ..] && game.Reading.JobPlates(coming: null) is [var any, ..]) game.Reading.PlaceFor(first.Unit, any.Building);
    }

    private GameSession Founded()
    {
        Reading before = _rules.Read(_rules.Start((ulong)Random.Shared.NextInt64()));
        Result begun = _rules.Apply(before, new BeginCompany());
        return new(_rules, begun.State, Company, new Desk(), _profile, Place());
    }

    private SessionPlace Place() => new(_saves.Folder, Path.Combine(_folder, "reports"), BuildNumber.Full, ContentFolder.Fingerprint(_files), WeekOf: reading => reading.Week());
}
