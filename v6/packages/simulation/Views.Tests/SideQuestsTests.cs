using Misfits.Calendar;
using Misfits.Captives;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Stock;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Trade;
using Misfits.Units;
using Xunit;

namespace Misfits.Views.Tests;

/// <summary>The notes of the side quests, their drawer, and the Contracts Office's sheet.</summary>
public sealed class SideQuestsTests
{
    private static readonly Key<BuildingKind> Office = new("contracts-office");
    private static readonly Key<Good> Wood = new("wood");
    private static readonly Key<Skill> Cooking = new("cooking");
    private readonly TestGame _game = Company.New(Office);

    public SideQuestsTests() => _game.Do(change =>
    {
        foreach (SideQuest quest in change.Now.SideQuests()) change.Drop(TradeState.SideQuests, quest.Id);
    });

    [Fact]
    public void ANoteForGoodsSaysWhatThereIsAndWhenItCanBeDelivered()
    {
        _game.Hold(("wood", 5));
        Id<SideQuest> id = Ask(new AsksGoods(Wood, Amount.Of(8)), weeks: 3);
        SideQuestView note = Note(id);
        Assert.Equal(new WantView.Goods(Wood, _game.Now.NameOf(Wood), Amount.Of(8), Amount.Of(5)), note.Wants);
        Assert.Equal((SideState.Lacking, 3, true, false), (note.State, note.WeeksLeft, note.IsNew, note.IsLeast));
        Assert.NotNull(Drawer(id).WhyNotDeliver);

        _game.Hold(("wood", 12));
        Assert.Equal(SideState.Ready, Note(id).State);
        _game.Must(Drawer(id).Delivers!);
        // What lies ready for it still counts as there.
        Assert.Equal((SideState.Promised, Amount.Of(12)), (Note(id).State, ((WantView.Goods)Note(id).Wants).Stock));
        Assert.IsType<TakeBack>(Drawer(id).Delivers);
        Assert.NotNull(Drawer(id).WhyNoOther);
    }

    [Fact]
    public void TheDrawerOffersWhoCanGoFirstAndSendsThemAndBringsThemHome()
    {
        Id<Unit> good = _game.JoinsPlain(Standing.Merc, "cooking", 9), better = _game.JoinsPlain(Standing.Merc, "cooking", 12), poor = _game.JoinsPlain(Standing.Merc, "cooking", 1);
        Id<SideQuest> id = Ask(new AsksLoan(Cooking, 8, Share.All));
        SideDrawerView drawer = Drawer(id);
        Assert.Equal(new[] { better, good }, drawer.Who.Take(2).Select(one => one.Who.Unit));
        Assert.All(drawer.Who.Take(2), one => Assert.Null(one.WhyNot));
        Assert.NotNull(drawer.Who.First(one => one.Who.Unit == poor).WhyNot);
        Assert.True(drawer.Xp > Amount.Zero);
        Assert.Equal((SideState.Ready, true, drawer.Who[1].Gold), (drawer.Quest.State, drawer.Quest.IsLeast, drawer.Quest.Gold));

        _game.Must(drawer.Who[0].Does);
        Assert.Equal((SideState.Promised, drawer.Who[0].Gold), (Note(id).State, Note(id).Gold));
        Assert.Equal(better, Assert.Single(Note(id).Who).Unit);
        _game.Must(Drawer(id).Who[0].Does);
        Assert.Equal(SideState.Ready, Note(id).State);
    }

    [Fact]
    public void ACaptiveWhoDoesNotObeyYetIsOfferedWithTheirWeeks()
    {
        Id<SideQuest> id = Ask(new AsksCaptive(Cooking, Star.Lowest, 1, Share.All));
        Assert.Equal(SideState.Lacking, Note(id).State);
        Id<Unit> wild = _game.JoinsWith(Standing.Captive, ("cooking", 2));
        Assert.Equal(SideState.AfterTraining, Note(id).State);
        Assert.Equal(wild, Assert.Single(Note(id).Who).Unit);

        _game.Do(change => change.MoveObedience(wild, change.Now.ObedienceNeeded(wild)));
        Assert.Equal((SideState.Ready, (int?)null), (Note(id).State, Note(id).Weeks));
    }

    [Fact]
    public void AnotherOneCostsGoldAndThenItIsOver()
    {
        Id<SideQuest> id = Ask(new AsksLoan(Cooking, 99, Share.All));
        _game.Hold(("gold", 0));
        Assert.NotNull(Drawer(id).WhyNoOther);
        _game.Hold(("gold", 100));
        Assert.Equal((null, _game.Now.The<TradeNumbers>().Office.LettingGo), (Drawer(id).WhyNoOther, Drawer(id).AnotherCosts));
        _game.Must(new TurnDown(id));
        Assert.Null(_game.Now.SideDrawer(id));
        Assert.Empty(_game.Now.SideQuestNotes());
    }

    [Fact]
    public void InAFullFortEveryNoteIsTrueAndTheOfficeShowsThemAll()
    {
        Reading now = FullFort.New().Now;
        ContractsView office = now.InsideView(Office, now.FortPageView(null), null).Contracts!;
        Assert.Equal(now.SideQuests().Count, office.Notes.Count);
        Assert.True(office.Places > 0 && office.Bonus > Amount.Zero);
        foreach (SideQuestView note in office.Notes)
        {
            SideDrawerView drawer = now.SideDrawer(note.Id)!;
            Assert.Equal(note, drawer.Quest);
            Assert.Equal(note.State == SideState.Promised, now.SideQuest(note.Id)!.IsPromised);
            Assert.All(drawer.Who, one => Assert.Equal(one.WhyNot is null, now.Refuse(one.Does) is null));
            Assert.All(drawer.Relics, one => Assert.Equal(one.WhyNot is null, now.Refuse(one.Does) is null));
        }
    }

    private SideQuestView Note(Id<SideQuest> id) => _game.Now.SideQuestNotes().First(note => note.Id == id);

    private SideDrawerView Drawer(Id<SideQuest> id) => _game.Now.SideDrawer(id)!;

    private Id<SideQuest> Ask(Asked what, int weeks = 5)
    {
        Id<SideQuest> id = default;
        _game.Do(change =>
        {
            id = change.NewId<SideQuest>();
            change.Put(TradeState.SideQuests, id, new(id, what is AsksCaptive ? Board.Captives : Board.GoodsAndLoans, what, change.Now.Week(), change.Now.Week() + weeks - 1, 7) { Gold = Amount.Of(43) });
        });
        return id;
    }
}
