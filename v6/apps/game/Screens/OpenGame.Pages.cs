using Godot;
using Misfits.Core;
using Misfits.Finds;
using Misfits.Game.Asked;
using Misfits.Fort;
using Misfits.Game.Board;
using Misfits.Game.Fame;
using Misfits.Game.Fort.Page.AllJobs;
using Misfits.Game.Fort.Page.Goods;
using Misfits.Game.Fort.Page.Inside;
using Misfits.Game.Fort.Page.Stall;
using Misfits.Game.Fortune;
using Misfits.Game.Fortune.Reveal;
using Misfits.Game.Fortune.Stays;
using Misfits.Game.Goals;
using Misfits.Game.Journal;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Paper;
using Misfits.Game.Paper.Calendar;
using Misfits.Game.Paper.Old;
using Misfits.Game.Paper.Retired;
using Misfits.Game.People;
using Misfits.Game.People.Captives;
using Misfits.Game.People.Items;
using Misfits.Game.People.Letters;
using Misfits.Game.People.Relics;
using Misfits.Game.People.Spirits;
using Misfits.Game.People.Teaching;
using Misfits.Game.Report;
using Misfits.Game.Screens.Options;
using Misfits.Game.WeekEnd;
using Misfits.Quests;
using Misfits.Records;
using Misfits.Session;
using Misfits.Needs;
using Misfits.Stock;
using Misfits.Units;
using Misfits.Views;
using Misfits.Week;

namespace Misfits.Game.Screens;

/// <summary>Which page lies over the fort, and what leads to it.</summary>
internal sealed partial class OpenGame
{
    /// <summary>From the newspaper to the quest it brought.</summary>
    private void ToBoard(Id<Quest> quest)
    {
        ToQuests()?.Pick(quest);
    }

    /// <summary>From the Contracts Office to one of its side quests on the board.</summary>
    private void ToSide(Id<Trade.SideQuest> quest)
    {
        ToQuests()?.OpenSide(quest);
    }

    /// <summary>The page on top closes, and the board is there: the one under it, or else a new one.</summary>
    private QuestsPage? ToQuests()
    {
        QuestsPage? beneath = Beneath<QuestsPage>();
        _open.CloseTop();
        if (beneath is not null) return beneath;
        Go(Goes.Quests);
        return _pages is [.., QuestsPage page] ? page : null;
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
            case Goes.People: OpenPage(() => new RosterPage(_kit, _playing, game.Desk.Get(Roster, KeptList.From(PeopleListState.AtFirst)).State, left => game.Desk.Set(Roster, KeptList.From(left)), OpenPersonPage, Go, _open.CloseTop)); break;
            case Goes.Teaching: OpenTeaching(null); break;
            case Goes.Relics: OpenPage(() => new RelicsPage(_kit, _open, _playing, (item, relic) => OpenPage(() => new InventoryPage(_kit, _open, _playing, Go, _open.CloseTop, (item, relic))), Go, _open.CloseTop)); break;
            case Goes.Inventory: OpenPage(() => new InventoryPage(_kit, _open, _playing, Go, _open.CloseTop)); break;
            case Goes.Morale: OpenSpirits(Units.Standing.Merc); break;
            case Goes.Terror: OpenSpirits(Units.Standing.Thrall); break;
            case Goes.Captives: OpenPage(() => new CaptivesPage(_kit, _playing, game.Desk.Get(Captives, KeptList.From(CaptivesPage.AtFirst)).State, left => game.Desk.Set(Captives, KeptList.From(left)), Go, _open.CloseTop)); break;
            case Goes.MailRoom: OpenPage(() => new MailRoomPage(_kit, _open, _playing, _paper, game.Desk.Get(Letters, KeptList.From(MailRoomPage.AtFirst)).State, left => game.Desk.Set(Letters, KeptList.From(left)), unit => OpenLetter(unit, isAtMemories: true), Go, _open.CloseTop)); break;
            case Goes.Quests when Beneath<QuestsPage>() is not null: _open.CloseTop(); break;
            case Goes.Quests:
                OpenBoard();
                if (SpeaksUp && _profile.Find(BoardHelp.Shown) is null) ExplainBoard();
                break;
            // Once a year lies in the cellar, all of them are there, this week's with them.
            case Goes.Newspaper when game.Reading.HasOldPapers(): OpenPage(() => new OldPapersPage(_kit, _paper, week => OpenPaper(week), _open.CloseTop)); break;
            case Goes.Newspaper: OpenPaper(null); break;
            case Goes.Calendar: OpenPage(() => new CalendarPage(_kit, _paper, week => OpenPaper(week), _open.CloseTop)); break;
            case Goes.WeekReport: OpenReport(Line.Of("report/back"), _open.CloseTop); break;
            case Goes.EndWeek: OpenPage(() => new EndWeekPage(_kit, new(_playing, Go, Meet), quest => _game!.Ask(Chances.OfCard, quest).Last, EndTheWeek, _open.CloseTop)); break;
            case Goes.Market when Beneath<MarketPage>() is not null: _open.CloseTop(); break;
            case Goes.Market: OpenPage(() => new MarketPage(_kit, _playing, game.Desk.Get(MarketLeavesOut, Array.Empty<int>()).ToSeq(), tiers => game.Desk.Set(MarketLeavesOut, tiers.ToArray()), () => Inside(new("market")), Go, _open.CloseTop)); break;
            case Goes.Goals: OpenPage(() => new GoalsPage(_kit, _playing, PointsForYourself, Achieved, Acts, OpenGoal, one => AchievementBox.Open(_kit, _open, game.Reading, one, Achieved), Go, _open.CloseTop)); break;
            case Goes.Embassy: Inside(new("embassy")); break;
            case Goes.WarRoom:
                MeetMenu(Goes.WarRoom);
                Inside(new("war-room"));
                break;
            case Goes.Journal: OpenJournal(game); break;
            case Goes.Prestige: OpenPage(() => new PrestigeMenu(_kit, _playing, _paintings, Inside, Go, _open.CloseTop)); break;
            case Goes.NameAndFlag: OpenCompany(); break;
            case Goes.AboutManpower: ManpowerBox.Explain(_kit, _open); break;
            case Goes.Fortune: OpenPage(() => new FortunePage(_kit, _playing, Uncover, WhoStays, Go, _open.CloseTop)); break;
            default: NotYet(); break;
        }
    }

    private void WhoStays() => OpenPage(() => new WhoStaysPage(_kit, _playing, _words, (voice, clip) => _sounds?.Say(voice, clip, cutsIn: true), Go, _open.CloseTop));

    /// <summary>These finds are opened: the rules settle it at once, and the hall shows it.</summary>
    private async void Uncover(Seq<Id<Find>> finds)
    {
        if (_game is not { } game) return;
        Result done = game.Do(new OpenFinds(finds));
        Note(done.Facts);
        if (done.Refused is { } no)
        {
            _toasts.Say(_kit, no.Why, Tone.Bad);
            return;
        }
        if (game.Reading.RevealView(done.Facts) is not { } reveal) return;
        Func<Dictionary<Id<Unit>, Greeting>> lines = Greeting.Of(game.Reading, _words, reveal);
        // They lie on the disk.
        Dictionary<Id<Unit>, Greeting> greetings = await Task.Run(lines);
        if (IsInstanceValid(this) && _game == game) OpenPage(() => new RevealPage(_kit, reveal, greetings, AfterUncovering(reveal), _heard, _open.CloseTop));
    }

    /// <summary>To where what was uncovered lies now, as far as that is open yet.</summary>
    private Seq<AfterReveal> AfterUncovering(RevealView reveal)
    {
        List<AfterReveal> after = [];
        if (reveal.Finds.Any(find => find is PersonRevealed)) after.Add(new(Line.Of("fortune/to-waiting-list"), "menus-and-layers/waiting-list", InPlace(WhoStays)));
        if (reveal.Finds.Any(find => find is RelicRevealed)) Leads(Goes.Relics, Line.Of("fortune/to-relics"), "menus-and-layers/relics");
        if (reveal.Finds.OfType<ChestRevealed>().Any(chest => chest.Ours.Any(loot => loot.Kind == LootKind.Item))) Leads(Goes.Inventory, Line.Of("fortune/to-inventory"), "menus-and-layers/items");
        return after.ToSeq();

        void Leads(Goes to, Line says, string icon)
        {
            if (_view?.Menus.Any(menu => menu.To == to && menu.Opens is null) == true) after.Add(new(says, icon, InPlace(() => Go(to))));
        }

        // Back from there doesn't lead to the hall again.
        Action InPlace(Action opens) => () =>
        {
            _open.CloseTop();
            opens();
        };
    }

    /// <summary>The name and the flag, from the Gate (D-1103 point 4702).</summary>
    private async void OpenCompany()
    {
        await Kit.Printed.ReadNewCompany();
        if (_game is not null) OpenPage(() => new CompanyPage(_kit, () => _game!.Reading, command => Do(command), _open.CloseTop));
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
        OpenPage(() => new SpiritsPage(_kit, _playing, whose, OpenPersonPage, Go, _open.CloseTop));
    }

    private void OpenTeaching(LessonAsked? asked)
    {
        // From the page of somebody who was met there.
        if (asked is not null && _pages is [.., TeachingPage open] && IsInstanceValid(open) && open.IsInsideTree())
        {
            open.Ask(asked);
            return;
        }
        if (_game is { } game) OpenPage(() => new TeachingPage(_kit, _playing, game.Desk.Get(Teaching, KeptList.From(TeachingPage.AtFirst)).State, left => game.Desk.Set(Teaching, KeptList.From(left)), asked, Go, _open.CloseTop));
    }

    /// <param name="week">None: always the newest.</param>
    private void OpenPaper(int? week) => OpenPage(() => new NewspaperPage(_kit, _open, _paper, _open.CloseTop, week));

    private void OpenReport(Line onBoard, Action goesOn)
    {
        if (_game?.Reading is { } reading && reading.LastReport() is not null) OpenPage(() => new ReportPage(_kit, new(() => _game?.Reading, _words, Hear), onBoard, goesOn));
        else _toasts.Say(_kit, Line.Of("report/none-yet"), Tone.Plain);
    }

    /// <summary>Somebody's own page, from a list of people (popups.md, "Popup or page").</summary>
    private void OpenPersonPage(Id<Unit> unit)
    {
        if (_game is not { } game || !game.Reading.HasPage(unit)) return;
        if (_pages is [.., PersonPage last] && IsInstanceValid(last) && last.IsInsideTree()) last.Turn(unit);
        else OpenPage(() => new PersonPage(_kit, _open, _playing, _words, unit));
    }

    /// <summary>Somebody over whatever is open (4128, 4369); closed, everything is as it was. A right-click on any face, card, row or figure comes here.</summary>
    internal Control? OpenPerson(Id<Unit> unit)
    {
        if (_game is not { } game) return null;
        // Old papers also show who isn't here any more; of those who retired their letter is left.
        if (!game.Reading.HasPage(unit)) return OpenLetter(unit);
        // Asked for on somebody's page, it shows the other one; it doesn't lie on itself.
        if (_person is { } open && _open.IsOnTop(open))
        {
            open.Turn(unit);
            return open;
        }
        // While a quest is watched the week isn't done yet, and nothing else can be opened.
        _person = new(_kit, _open, _playing, _words, unit, _playback.IsOpen ? null : who =>
        {
            _open.CloseTop();
            OpenPersonPage(who);
        });
        _open.Open(_person, Layer.Popup);
        return _person;
    }

    /// <summary>What became of somebody who retired: their letter, their card and what they lived through. None: they never retired.</summary>
    private EpilogueSheet? OpenLetter(Id<Unit> unit, bool isAtMemories = false)
    {
        if (_game is not { } game || game.Reading.NewLifeOf(unit) is null) return null;
        EpilogueSheet sheet = new(_kit, _open, _paper, unit, _open.CloseTop) { IsAtMemories = isAtMemories };
        _open.Open(sheet, Layer.Popup);
        return sheet;
    }

    /// <summary>The same where nobody asks what was opened.</summary>
    private void Meet(Id<Unit> unit) => OpenPerson(unit);

    private void NotYet() => _toasts.Say(_kit, Line.Of("fort-page/not-yet"), Tone.Plain);

    /// <summary>A building's page. From another page it lies over that one, and closing goes back there.</summary>
    internal void Inside(Key<BuildingKind> building)
    {
        if (_pages is [.., InsidePage open] && IsInstanceValid(open) && open.IsInsideTree()) open.GoTo(building);
        else if (Beneath<InsidePage>() is { } left)
        {
            left.GoTo(building);
            _open.CloseTop();
        }
        else
            OpenPage(() =>
            {
                InsidePage page = new(_kit, _open, _playing, building, Go, ToTree, _open.CloseTop);
                page.SheetLies += ShowOpenings;
                return page;
            });
    }

    /// <summary>From a building's page to its sign in the tree; closing that leads back to the page (point 4445).</summary>
    private void ToTree(Key<BuildingKind> building)
    {
        _open.CloseAll();
        _page.ShowTree(building, () => Inside(building));
    }

    /// <summary>The book of all that was ever found, in every game. It opens where it was closed.</summary>
    private void OpenJournal(GameSession game)
    {
        JournalBook book = new(game.Reading, _profile, new(_kit, () => game.Reading, _stories, ContentHere.Folder, "en"), IsOpen, at => game.Desk.Set(Journal, at), game.Enter);
        JournalChapter?[] open = [.. JournalChapters.All.Select(chapter => (JournalChapter?)chapter).Where(IsOpen)];
        OpenPage(() => new JournalPage(_kit, book, game.Desk.Get(Journal, new JournalAt(open.FirstOrDefault())), _open.CloseTop));

        bool IsOpen(JournalChapter? chapter) => game.Reading.Standing(JournalChapters.OpenedBy(chapter)) is not null;
    }

    private void ShowGood(Key<Good> good)
    {
        if (_game is { } game) GoodPopup.Open(_kit, _open, one => game.Reading.GoodPopup(one, _coming), good);
    }

    /// <summary>The popup of anything that was pressed while reading something else (popups.md, "Popup or page").</summary>
    private void Ask(Topic topic)
    {
        if (_game is not { } game) return;
        TopicPopups.Open(_kit, _open, new(one => Shown(game.Reading, one), Meet, ShowGood, Inside, OpenSpirits, need => (game.Reading.BuildingFor(need), game.Reading.Def(need).Whose), one => game.Reading.Def(one), one => game.Reading.Def(one), Go), topic);
    }

    private Tip? InShort(Topic topic) => _game is { } game ? TopicTips.Of(Shown(game.Reading, topic)) : null;

    private TopicView Shown(Reading reading, Topic topic) => reading.TopicView(topic, reading.FortPageView(_coming), _coming);

    /// <summary>An enemy's own page, over the quest it waits on.</summary>
    private EnemyPopup? Meet(EnemyPageView enemy) => _game is { } game ? EnemyPopup.Open(_kit, _open, game.Reading, _enemies, enemy) : null;

    /// <summary>The page that led to the one on top. Two that lead to each other go back instead of lying on each other again and again.</summary>
    private TPage? Beneath<TPage>() where TPage : Control => _pages.Where(page => IsInstanceValid(page) && page.IsInsideTree()).SkipLast(1).LastOrDefault() as TPage;

    /// <summary>A page over the fort. It is opened once: asked for again from itself, it stays.</summary>
    private void OpenBoard() => OpenPage(() => new QuestsPage(_kit, _playing,
        new(quest => _game!.Ask(Chances.OfCard, quest), quest => _game!.Ask(Fitting.OfCard, quest), () => Shout.Of(_game!.Reading, _words), Hear, _playback.AskedFor), Go, ExplainBoard, _open.CloseTop, _open.CloseAll, IsWarRoomNew));

    /// <summary>What the signs on a notice mean: by itself the first time in all the player's games, then when it is asked for.</summary>
    private void ExplainBoard()
    {
        if (_game is not { } game) return;
        game.Enter([BoardHelp.Shown]);
        BoardHelp.Open(_kit, _open, game.Reading);
    }

    private void OpenPage<TPage>(Func<TPage> make) where TPage : Control, IOpenPage
    {
        if (_view is not { } view || _pages is [.., TPage last] && IsInstanceValid(last) && last.IsInsideTree()) return;
        TPage page = make();
        _pages.Add(page);
        _open.Open(page, Layer.Page, onEscape: () => { if (!page.StepBack()) _open.CloseTop(); });
        page.Show(view, _coming);
    }
}
