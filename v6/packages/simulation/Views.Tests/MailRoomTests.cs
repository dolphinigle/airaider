using Misfits.Calendar;
using Misfits.Core;
using Misfits.Events;
using Misfits.Fort;
using Misfits.Retirement;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Misfits.Week;
using Xunit;

namespace Misfits.Views.Tests;

/// <summary>The letters of those who retired, and what the paper tells of them.</summary>
public sealed class MailRoomTests
{
    private readonly TestGame _game = Company.New();

    public MailRoomTests() => _game.Do(change => change.Place(new("mail-room"), 1, change.Now.Openable()[^1]));

    [Fact]
    public void TheMenuOpensWithTheFirstLetter()
    {
        Assert.NotNull(Menu().Opens);
        Id<Unit> ann = Veteran();
        _game.Must(new Retire(ann));
        Assert.Equal(StampKind.Retires, _game.Now.PersonView(ann).Stamp?.Kind);
        Assert.NotNull(Menu().Opens);
        Assert.Null(_game.Now.NewLifeOf(ann));
        _game.Must(new EndWeek());
        Assert.Null(Menu().Opens);
        Assert.NotNull(_game.Now.NewLifeOf(ann));
    }

    [Fact]
    public void ALetterSaysWhatBecameOfThem()
    {
        (Id<Unit> ann, Id<Unit> bob) = (Retired(), Retired());
        MailRoomView room = _game.Now.MailRoomView();
        Assert.Equal([bob, ann], room.Letters.Select(letter => letter.Who.Unit));
        Assert.Equal((2, 10, null), (room.Letters.Count, room.Most, room.Comes));
        LetterView first = room.Letters[1];
        Epilogue epilogue = _game.Now.EpilogueOf(ann)!;
        Assert.Equal(($"homes/{epilogue.Home}", ann, epilogue.Title), (first.Life.Picture, first.Life.Who.Unit, first.Life.Title));
        Assert.Equal(epilogue.Pose.ToString(), first.Life.Who.Pose.ToString());
        Assert.Equal(1, first.Weeks - room.Letters[0].Weeks);
        Assert.Equal((new Rehire(ann), new CutContact(ann), false), (first.Rehires, first.Cuts, first.Comes));
    }

    [Fact]
    public void WhoeverIsCalledBackIsOnTheirWayAndCanStay()
    {
        (Id<Unit> ann, Id<Unit> bob) = (Retired(), Retired());
        _game.Must(Of(ann).Rehires);
        Assert.Equal((ann, 2), (_game.Now.MailRoomView().Comes!.Who.Unit, _game.Now.MailRoomView().Letters.Count));
        Assert.Equal((true, null, new CallOff(ann)), (Of(ann).Comes, Of(ann).Cuts, Of(ann).Rehires));
        Assert.Equal("retirement/is-coming", Of(bob).WhyNot?.Key);
        Assert.Equal(ann, Assert.Single(_game.Now.EndOfWeek(null).Small.OfType<SmallTrouble.IsOnTheWay>()).Who.Unit);
        _game.Must(Of(ann).Rehires);
        Assert.Null(_game.Now.MailRoomView().Comes);
        Assert.Null(Of(bob).WhyNot);
        _game.Must(Of(ann).Cuts!);
        Assert.Equal([bob], _game.Now.MailRoomView().Letters.Select(letter => letter.Who.Unit));
    }

    [Fact]
    public void ThePaperTellsWhoLeftAndWhoIsBack()
    {
        Id<Unit> ann = Retired();
        int left = _game.Now.Week();
        RetirementStory leaves = Assert.Single(_game.Now.NewspaperView(left).Retirement);
        Assert.Equal((false, null, null, ann), (leaves.IsBack, leaves.Mood, leaves.OwnWords, leaves.Life.Who.Unit));
        Assert.Equal(leaves.Life.Title, leaves.Title);
        _game.Must(Of(ann).Rehires);
        Id<Unit> bob = Retired();
        Seq<RetirementStory> both = _game.Now.NewspaperView(_game.Now.Week()).Retirement;
        Assert.Equal([(bob, false), (ann, true)], both.Select(story => (story.Life.Who.Unit, story.IsBack)));
        RetirementStory back = both[1];
        Assert.Equal((Pose.Walk, 16, ann), (back.Life.Who.Pose, back.Mood, back.OwnWords!.Remark.By));
        Assert.Equal(Amount.Of(_game.Now.Week() - left), Weeks(back));
        Assert.Equal(leaves.Life.Picture, back.Life.Picture);
        // An old paper tells it as it did.
        Assert.Equal(leaves.Title, _game.Now.NewspaperView(left).Retirement.Single().Title);
        Assert.Equal(Weeks(leaves), Weeks(_game.Now.NewspaperView(left).Retirement.Single()));
    }

    [Fact]
    public void TheYearTellsOfBothAndTheBoardShowsTheirHome()
    {
        Id<Unit> ann = Retired();
        _game.Must(Of(ann).Rehires);
        Id<Unit> bob = Retired();
        int week = _game.Now.Week(), year = _game.Now.Year(week);
        // The chronicle has only weeks that are over.
        _game.Must(new EndWeek());
        ToldStory[] told = [.. _game.Now.YearView(year).Weeks.Single(one => one.Week == week).Stories.OfType<ToldStory.OfRetirement>()];
        Assert.Equal([bob, ann], told.Cast<ToldStory.OfRetirement>().Select(one => one.Story.Life.Who.Unit));
        Assert.Equal(_game.Now.NewLifeOf(bob)!.Picture, _game.Now.YearOfPapersView(year).Weeks.Single(one => one.Week == week).Picture);
    }

    private static Amount Weeks(RetirementStory story) => Assert.IsType<Number>(story.Below.With.Single(slot => slot.Name == "weeks").Said).Amount;

    private MenuView Menu() => _game.Now.FortPageView(null).Menus.Single(menu => menu.To == Goes.MailRoom);

    private LetterView Of(Id<Unit> unit) => _game.Now.MailRoomView().Letters.Single(letter => letter.Who.Unit == unit);

    private Id<Unit> Veteran()
    {
        Id<Unit> unit = _game.JoinsPlain(Standing.Merc, "cooking", 3);
        _game.Becomes(unit, who => who with { Joined = -40, StandingSince = -40 });
        return unit;
    }

    private Id<Unit> Retired()
    {
        Id<Unit> unit = Veteran();
        _game.Must(new Retire(unit));
        _game.Must(new EndWeek());
        return unit;
    }
}
