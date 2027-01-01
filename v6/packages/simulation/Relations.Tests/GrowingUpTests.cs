using Misfits.Calendar;
using Misfits.Core;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Misfits.Work;
using Xunit;

namespace Misfits.Relations.Tests;

public sealed class GrowingUpTests
{
    private readonly TestGame _game = Company.New(Company.Farm);
    private readonly Id<Unit> _ann, _bob;

    public GrowingUpTests() => (_ann, _bob) = (_game.Comes(Gender.Woman), _game.Comes(Gender.Man));

    /// <summary>"One family over the weeks" in Relations.md: Ann and Bob, week by week.</summary>
    [Fact]
    public void OneFamilyOverTheWeeks()
    {
        Id<Unit> other = _game.Comes(Gender.Man);
        _game.WorkAt(Company.Farmer, _ann);
        WaitUntil(25);
        _game.Do(change => change.Marry(_ann, _bob));
        // Never in the first four weeks.
        while (_game.Now.Week() < 29)
        {
            _game.Think(_ann, _bob, 100);
            Assert.Empty(_game.MeetAWeek().OfType<ExpectingDue>());
        }
        ExpectingDue expecting = Until<ExpectingDue>(() => _game.Think(_ann, _bob, 100));
        Id<Child> eda = expecting.Child;
        Assert.Equal((PairOf.These(_ann, _bob), true, 0), (expecting.Parents, _game.Now.StillDue(eda), _game.Now.ChildrenNotHome(_ann).Count));

        // Nothing of it holds until its event is shown, however long that takes.
        _game.AreStrangers();
        _game.AreMarried(_ann, _bob, opinion: 0, since: 10);
        int natural = _game.Now.Between(_ann, _bob).Chemistry;
        _game.MeetAWeek();
        _game.AreMarried(_ann, _bob, opinion: 0, since: 10);
        int shown = _game.Now.Week();
        _game.Do(change => change.ChildGoesOn(eda));
        Assert.Equal((Math.Min(natural + 10, 10), Amount.Of(40)), (_game.Now.Between(_ann, _bob).Chemistry, _game.Now.OpinionOf(_ann, _bob)));
        Assert.Equal((true, true, false), (_game.Feels(_ann, "pregnant"), _game.Feels(_bob, "my-wife-is-pregnant"), _game.Now.StillDue(eda)));

        // Heavily pregnant in the last three weeks.
        List<bool> isHeavy = [];
        BirthDue? birth = null;
        while (birth is null)
        {
            isHeavy.Add(IsHeavy());
            birth = _game.MeetAWeek().OfType<BirthDue>().SingleOrDefault();
        }
        Assert.Equal([false, false, false, false, false, false, true, true, true], isHeavy);
        Assert.Equal(shown + 9, _game.Now.Week());
        // It waits one week more in the queue: she is so still.
        Assert.True(IsHeavy());
        _game.MeetAWeek();

        Ticket born = _game.Now.Child(eda).Ticket!;
        _game.SaveAndLoad();
        Assert.Equal([new ChildBorn(eda, birth.Parents)], _game.Do(change => change.ChildGoesOn(eda)));
        Assert.Equal((false, true, false, true, true), (IsHeavy(), _game.Feels(_ann, "our-child-is-born"), _game.Feels(_ann, "pregnant"), _game.Feels(_bob, "our-child-is-born"), _game.Feels(other, "a-birth-in-the-company")));
        Relative daughter = Assert.Single(_game.Now.RelativesOf(_ann));
        Assert.Equal((new("child"), null, born.Inborn.Gender), (daughter.Tie, daughter.Unit, _game.Now.GenderOf(daughter.Person)));
        _game.AreMarried(_ann, _bob, opinion: 0, since: 10);
        _game.Are(_ann, _bob, _game.Now.PairAt(_ann, _bob) with { Meetings = [] });
        Assert.Equal((Math.Min(natural + 3, 10), Amount.Of(30 + 20)), (_game.Now.Between(_ann, _bob).Chemistry, _game.Now.OpinionOf(_ann, _bob)));

        int week = _game.Now.Week();
        Assert.Equal(eda, Until<BirthdayDue>().Child);
        Assert.Equal(week + 16, _game.Now.Week());
        _game.Do(change => change.ChildGoesOn(eda));
        int sentAway = _game.Now.Week();
        Assert.Equal((sentAway, ChildStage.Away), (_game.Now.Person(daughter.Person).SentAway, Assert.Single(_game.Now.ChildrenNotHome(_bob)).Stage));

        // He leaves, and she comes home to her mother all the same.
        _game.Do(change => change.Leave(_bob, Departure.Dismissed));
        Id<Unit> stranger = default;
        while (!_game.Now.StillDue(eda))
        {
            if (_game.Now.Week() == sentAway + 1) stranger = _game.ComesLater(Gender.Man);
            _game.MeetAWeek();
        }
        Assert.InRange(_game.Now.Week() - sentAway, 60, 120);
        Id<Unit> grown = _game.Now.Child(eda).Unit!.Value;
        Assert.Equal((Standing.Unmet, 0), (_game.Now.Unit(grown).Standing, _game.Now.ChildrenNotHome(_ann).Count));
        _game.SaveAndLoad();
        Seq<Fact> home = _game.Do(change => change.ChildGoesOn(eda));
        Assert.Equal(new UnitJoined(grown, Standing.Merc, Arrival.BornHere), Assert.Single(home.OfType<UnitJoined>()));
        Assert.Empty(home.OfType<KinFound>());
        Unit who = _game.Now.Unit(grown);
        Assert.Equal((born.Name, born.Inborn.Gender, born.Inborn.People, Standing.Merc), (who.Name, who.Gender, who.People, who.Standing));
        Assert.Equal((new("parent"), new("parent"), grown), (_game.Now.KinTie(_ann, grown), _game.Now.KinTie(_bob, grown), _game.Now.Person(daughter.Person).Unit));
        Assert.Equal((true, true), (_game.Feels(_ann, "our-child-is-home"), _game.Feels(other, "a-child-came-home")));
        // Of all who are here only who came after she was sent away can ever be her partner.
        Assert.Equal((false, false, true), (_game.Now.MayPair(grown, other), _game.Now.MayPair(grown, _ann), _game.Now.MayPair(grown, stranger)));
        Assert.Empty(_game.Now.Of(RelationState.Children.Table));

        bool IsHeavy() => _game.Now.WorkIn(_ann, Company.Farm, new("nature")).Why.Any(why => why.Times == Share.Percent(75));
    }

    [Theory]
    [InlineData("", "", 80, 0.08)]
    [InlineData("lustful", "", 80, 0.16)]
    [InlineData("", "chaste", 30, 0.015)]
    [InlineData("lustful", "lustful", -10, 0)]
    public void HowOftenACoupleHasAChild(string hers, string his, int opinion, double chance)
    {
        _game.IsOnly(_ann, hers.Split(' ', StringSplitOptions.RemoveEmptyEntries));
        _game.IsOnly(_bob, his.Split(' ', StringSplitOptions.RemoveEmptyEntries));
        const int Weeks = 3_000;
        int children = 0;
        for (int week = 0; week < Weeks; week++)
        {
            _game.AreMarried(_ann, _bob, opinion);
            children += _game.Do(GrowingUp.Run).OfType<ExpectingDue>().Count();
            foreach (Id<Child> child in _game.Now.Of(RelationState.Children.Table).Keys) _game.Do(change => change.Drop(RelationState.Children, child));
            _game.Do(CalendarModule.WeekTurns);
        }
        Assert.InRange((double)children / Weeks, chance * 0.7, chance * 1.3);
    }

    [Fact]
    public void TwoOfOneGenderHaveAChildByARitual()
    {
        Id<Unit> eva = _game.Comes(Gender.Woman), sam = _game.Comes(Gender.Man);
        foreach ((Id<Unit> one, Id<Unit> other, Gender gender) in new[] { (_ann, eva, Gender.Woman), (_bob, sam, Gender.Man) })
        {
            _game.AreMarried(one, other);
            Id<Child> child = _game.Expect(one, other);
            Assert.Equal((true, true, false, false), (_game.Feels(one, "trying-for-a-baby"), _game.Feels(other, "trying-for-a-baby"), _game.Feels(one, "pregnant"), _game.Feels(other, "my-wife-is-pregnant")));
            int begun = _game.Now.Week();
            while (!_game.Now.StillDue(child))
            {
                Assert.DoesNotContain(_game.Now.WorkIn(one, Company.Farm, new("nature")).Why, why => why.Times != Share.All);
                _game.MeetAWeek();
            }
            Assert.Equal((begun + 9, gender), (_game.Now.Week(), _game.Now.Child(child).Ticket!.Inborn.Gender));
            _game.Do(change => change.ChildGoesOn(child));
            Assert.False(_game.Feels(one, "trying-for-a-baby"));
        }
    }

    [Fact]
    public void OneCoupleAtATimeAndBesideItYours()
    {
        Id<Unit> you = _game.YouCome(Gender.Woman), yours = _game.Comes(Gender.Man), eva = _game.Comes(Gender.Woman, "lustful"), sam = _game.Comes(Gender.Man, "lustful");
        for (int week = 0; week < 60; week++) MarryAll();
        Assert.Single(_game.Now.Of(RelationState.Children.Table));
        _game.Must(new TryForAChild(true));
        for (int week = 0; week < 60; week++) MarryAll();
        Child[] all = [.. _game.Now.Of(RelationState.Children.Table).Values];
        Assert.Equal((2, 1), (all.Length, all.Count(child => child.Parents.Equals(PairOf.These(you, yours)))));

        void MarryAll()
        {
            foreach ((Id<Unit> a, Id<Unit> b) in new[] { (_ann, _bob), (eva, sam), (you, yours) }) _game.AreMarried(a, b);
            _game.MeetAWeek();
        }
    }

    [Fact]
    public void WithoutChildrenNobodyHasAnyAndWhoIsKnownOfIsBornAllTheSame()
    {
        _game.Must(new SetChildren(false));
        for (int week = 0; week < 100; week++) Expects(none: true);
        _game.Must(new SetChildren(true));
        while (_game.Now.Of(RelationState.Children.Table).IsEmpty) Expects(none: false);
        _game.Must(new SetChildren(false));
        Assert.Empty(_game.Now.Of(RelationState.Children.Table));

        Id<Child> child = _game.Expect(_ann, _bob);
        _game.MeetAWeek();
        _game.Must(new SetChildren(false));
        _game.WaitFor(child);
        Assert.Equal(ChildStage.Baby, _game.Now.Child(child).Stage);

        void Expects(bool none)
        {
            _game.AreMarried(_ann, _bob);
            Seq<Fact> told = _game.MeetAWeek();
            if (none) Assert.Empty(told.OfType<ExpectingDue>());
        }
    }

    [Theory]
    [InlineData(1, false, false)]
    [InlineData(2, false, true)]
    [InlineData(3, true, false)]
    public void ABabyGoesWithTheParentWhoLeavesAndWhoIsGrowingUpNeedsOne(int stage, bool comesHome, bool isLost)
    {
        _game.AreMarried(_ann, _bob);
        Id<Child> child = _game.Expect(_ann, _bob);
        for (int one = 1; one < stage; one++) _game.WaitFor(child);
        Seq<Fact> told = _game.Do(change => change.Leave(_bob, Departure.Sold));
        Assert.Equal(isLost, told.OfType<ChildLost>().Any());
        Assert.Equal((comesHome, false), (_game.Now.Of(RelationState.Children.Table).ContainsKey(child), _game.Feels(_ann, "pregnant")));
        if (!comesHome) return;
        while (!_game.Now.StillDue(child)) _game.MeetAWeek();
        Id<Unit> made = _game.Now.Child(child).Unit!.Value;
        _game.Do(change => change.SetLeaving(_ann, Departure.Retired));
        Assert.Single(_game.Do(UnitsModule.LeaversGo).OfType<ChildLost>());
        Assert.Equal((false, Standing.Gone), (_game.Now.StillDue(child), _game.Now.Unit(made).Standing));
    }

    [Fact]
    public void YouNameYourOwnChild()
    {
        Id<Unit> you = _game.YouCome(Gender.Woman);
        _game.AreMarried(you, _bob);
        Id<Child> child = _game.Expect(you, _bob), another = _game.Expect(_ann, _game.ComesLater(Gender.Man));
        FullName pip = new("Pip", "Holt");
        Assert.Equal("relations/no-child-to-name", _game.Refused(new NameChild(child, pip)));
        while (!_game.Now.StillDue(child)) _game.MeetAWeek();
        Assert.Equal(("relations/not-your-child", "units/no-name"), (_game.Refused(new NameChild(another, pip)), _game.Refused(new NameChild(child, new(" ", "Holt")))));
        _game.Must(new NameChild(child, new(" Pop ", "Holt")));
        _game.Do(change => change.ChildGoesOn(child));
        _game.Must(new NameChild(child, pip));
        Assert.Equal(pip, _game.Now.Person(_game.Now.Child(child).Person!.Value).Outside!.Name);
        _game.WaitFor(child);
        while (!_game.Now.StillDue(child)) _game.MeetAWeek();
        Assert.Equal((pip, "relations/no-child-to-name"), (_game.Now.Unit(_game.Now.Child(child).Unit!.Value).Name, _game.Refused(new NameChild(child, pip))));
    }

    [Fact]
    public void ADivorceEndsTheJoyAndNotThePregnancy()
    {
        _game.AreMarried(_ann, _bob);
        Id<Child> child = _game.Expect(_ann, _bob);
        while (!_game.MeetAWeek().OfType<Divorced>().Any()) _game.AreMarried(_ann, _bob, opinion: -100, since: 50);
        Assert.Equal((true, false), (_game.Feels(_ann, "pregnant"), _game.Feels(_bob, "my-wife-is-pregnant")));
        Assert.True(_game.Now.Of(RelationState.Children.Table).ContainsKey(child));
    }

    private T Until<T>(Action? before = null) where T : Fact
    {
        while (true)
        {
            before?.Invoke();
            if (_game.MeetAWeek().OfType<T>().SingleOrDefault() is { } told) return told;
        }
    }

    private void WaitUntil(int week)
    {
        while (_game.Now.Week() < week) _game.Do(CalendarModule.WeekTurns);
    }

    /// <summary>From the roll to the day they come home, whoever the other parent was.</summary>
    [Fact]
    public void YouHaveOneChildAwayAtATime()
    {
        Id<Unit> you = _game.YouCome(Gender.Man), first = _game.Comes(Gender.Woman), second = _game.Comes(Gender.Woman);
        _game.AreMarried(you, first, opinion: 90, since: 10);
        _game.Must(new TryForAChild(true));
        Id<Child> child = Until<ExpectingDue>(() => _game.Think(you, first, 100)).Child;
        for (int stage = 0; stage < 3; stage++)
        {
            _game.Do(change => change.ChildGoesOn(child));
            if (stage < 2) _ = stage == 0 ? (Fact)Until<BirthDue>() : Until<BirthdayDue>();
        }
        Assert.Equal(ChildStage.Away, _game.Now.Child(child).Stage);
        _game.Do(change => change.Leave(first, Departure.Dismissed));
        _game.AreMarried(you, second, opinion: 90, since: 10);
        _game.Must(new TryForAChild(true));
        for (int week = 0; week < 40; week++)
        {
            _game.Think(you, second, 100);
            Assert.Empty(_game.MeetAWeek().OfType<ExpectingDue>());
        }
    }
}
