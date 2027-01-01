using Misfits.Calendar;
using Misfits.Captives;
using Misfits.Content;
using Misfits.Core;
using Misfits.Epithets;
using Misfits.Events;
using Misfits.Finds;
using Misfits.Quests;
using Misfits.Relations;
using Misfits.Retirement;
using Misfits.Stock;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Trade;
using Misfits.Training;
using Misfits.Units;
using Misfits.Work;
using Xunit;
using static Misfits.TestCompany.Company;

namespace Misfits.Records.Tests;

/// <summary>What everybody remembers, as it stands on their page: every kind once, from each side.</summary>
public sealed class MemoryTests
{
    private static readonly Teller Teller = Teller.Of(TestGame.Folder, "en");

    private readonly TestGame _game = New();
    private readonly Id<Unit> _ann, _bob, _cid;

    public MemoryTests()
    {
        (_ann, _bob, _cid) = (Comes("Ann", Gender.Woman), Comes("Bob", Gender.Man), Comes("Cid", Gender.Man));
    }

    [Fact]
    public void ThoseWhoBeginFoundTheCompanyTogether()
    {
        Tell([.. new[] { _ann, _bob, _cid }.Select(unit => new UnitJoined(unit, Standing.Merc, Arrival.Start))]);
        Assert.Equal(["Mythic: Founded the company (with Ann and Cid)"], PageOf(_bob));
        Assert.Single(_game.Now.HappenedIn(_game.Now.Week()));
    }

    [Fact]
    public void WhoeverBringsSomebodyRemembersThemToo()
    {
        Source inn = new(Line.Of("records/and"), WeWereThere: false) { BroughtBy = [_ann], Building = new("inn") };
        Source mill = new(_game.Now.NameOf(_game.Now.Defs<Place>()[0].Key), WeWereThere: true) { BroughtBy = [_ann, _bob] };
        string place = Teller.Tell(_game.Now, mill.Says);
        Tell(new UnitHired(_cid, inn));
        Assert.Equal((["Legendary: Joined the company"], ["Common: Brought Cid into the company"]), (PageOf(_cid), PageOf(_ann)));
        Id<Unit> dan = Comes("Dan", Gender.Man), eve = Comes("Eve", Gender.Woman, Standing.Captive);
        Tell(new UnitHired(dan, mill), new UnitCaptured(eve, mill));
        Assert.Equal(["Legendary: Joined the company"], PageOf(dan));
        Assert.Equal([$"Legendary: Was captured by the company ({place})"], PageOf(eve));
        Assert.Equal([$"Common: Met Dan, who joined the company ({place})", $"Uncommon: Captured Eve ({place})"], PageOf(_bob));
    }

    [Fact]
    public void ACaptiveAndTheirTeacher()
    {
        Id<Unit> eve = Comes("Eve", Gender.Woman, Standing.Captive);
        Tell(new Converted(eve, Standing.Thrall, _ann, 9), new SentToPens(eve), new Converted(eve, Standing.Merc, _ann, 9));
        Assert.Equal(["Epic: Became a thrall", "Uncommon: Was put back among the captives", "Legendary: Became a merc of the company"], PageOf(eve));
        Assert.Equal(["Common: Made Eve a thrall", "Common: Won Eve over as a merc"], PageOf(_ann));
    }

    [Fact]
    public void WhoeverWasCloseRemembersTheLeaverAsTheyWereThen()
    {
        _game.Do(change => change.Marry(_ann, _bob));
        Forget();
        _game.Do(change => change.Leave(_bob, Departure.Dismissed));
        Assert.Equal((["Legendary: Left the company"], ["Rare: Bob, her husband, left the company"]), (PageOf(_bob), PageOf(_ann)));
        Assert.Empty(PageOf(_cid));
        Assert.Single(_game.Now.HappenedIn(_game.Now.Week()));
    }

    [Theory]
    [InlineData(Departure.Sold, "was sold", "Was sold")]
    [InlineData(Departure.HandedOver, "was sold", "Was sold")]
    [InlineData(Departure.Escaped, "escaped from the fort", "Escaped from the fort")]
    [InlineData(Departure.Hungry, "left the company", "Left the company")]
    public void HowSomebodyLeftIsToldByBoth(Departure by, string told, string own)
    {
        AreSiblings(_ann, _bob);
        _game.Do(change => change.Leave(_ann, by));
        Assert.Equal(([$"Legendary: {own}"], [$"Rare: Ann, his sister, {told}"]), (PageOf(_ann), PageOf(_bob)));
    }

    [Fact]
    public void WhoRetiresAndComesBackIsRememberedByTheWeekOfThePaper()
    {
        _game.Do(change => change.Marry(_ann, _bob));
        Forget();
        int week = _game.Now.Week();
        _game.Do(change => change.SetLeaving(_bob, Departure.Retired));
        Assert.Empty(PageOf(_bob)); // they may still stay
        _game.Do(UnitsModule.LeaversGo);
        Assert.Equal((week + 1, MemoryPicture.NewHome), _game.Now.MemoriesOf(_bob).Select(memory => (memory.Week, memory.Picture)).Single());
        _game.NextWeek();
        _game.Do(change => change.Return(_bob));
        Assert.Equal(["Epic: Retired from the company", "Rare: Came back from retirement"], PageOf(_bob));
        Assert.Equal(["Rare: Bob, her husband, retired", "Rare: Bob, her husband, came back from retirement"], PageOf(_ann));
        _game.Do(change => change.SetLeaving(_bob, Departure.Retired));
        _game.Do(UnitsModule.LeaversGo);
        int known = PageOf(_bob).Count;
        _game.Do(change => change.Leave(_bob, Departure.ContactCut));
        Assert.Equal(known, PageOf(_bob).Count);
    }

    [Theory]
    [InlineData("easy", "an easy", "easy", "Epic", "Common")]
    [InlineData("medium", "a Medium", "Medium", "Epic", "Common")]
    [InlineData("hard", "a Hard", "Hard", "Epic", "Common")]
    [InlineData("nightmare", "a Nightmare", "Nightmare", "Legendary", "Uncommon")]
    public void ASquadRemembersItsQuests(string difficulty, string one, string first, string rareFirst, string rareLater)
    {
        Walk walk = _game.AQuest(new(difficulty), _ann, _bob, _cid);
        string place = Teller.Tell(_game.Now, _game.Now.CalledOf(walk.Quest));
        _game.ComesHome(walk with { End = WalkEnd.WipedOut });
        _game.ComesHome(walk);
        _game.ComesHome(walk);
        Assert.Equal([$"{rareLater}: Lost {one} quest ({place}, with Ann and Cid)", $"{rareFirst}: Won our first {first} quest ({place}, with Ann and Cid)", $"{rareLater}: Won {one} quest ({place}, with Ann and Cid)"], PageOf(_bob));
    }

    [Fact]
    public void AloneOnlyThePlaceIsSaid()
    {
        Walk walk = _game.AQuest(new("easy"), _ann);
        _game.ComesHome(walk);
        Assert.Equal([$"Epic: Won our first easy quest ({Teller.Tell(_game.Now, _game.Now.CalledOf(walk.Quest))})"], PageOf(_ann));
    }

    [Fact]
    public void ARaidAndARunawayAreRememberedWithTheirStory()
    {
        Walk walk = _game.AQuest(new("easy"), _ann, _bob);
        _game.ComesHome(walk);
        Forget();
        Id<NewsStory> raid = _game.CameWith(walk.Quest.Id, new Raiders(new("bandits")), new RaidCame(walk.Quest.Id, new("bandits")));
        _game.ComesHome(walk);
        Assert.Equal(["Uncommon: Defended the fort in a raid (with Bob)"], PageOf(_ann));
        Assert.Equal(raid, _game.Now.MemoriesOf(_ann).Single().Of.Story);
        Forget();
        Id<Unit> eve = Comes("Eve", Gender.Woman, Standing.Captive);
        walk = _game.AQuest(new("easy"), _ann, _bob);
        Id<NewsStory> escape = _game.CameWith(walk.Quest.Id, new Runaway(eve), new UnitRanAway(eve, walk.Quest.Id));
        _game.ComesHome(walk, change => change.Tell(new UnitCaughtAgain(eve)));
        Assert.Equal((["Rare: Was caught again after an escape"], ["Rare: Caught Eve after an escape"]), (PageOf(eve), PageOf(_ann)));
        Assert.Equal(escape, _game.Now.MemoriesOf(eve).Single().Of.Story);
    }

    [Fact]
    public void WoundsAreRememberedByTheHurtAndByTheDoctor()
    {
        Walk walk = _game.AQuest(new("easy"), _ann);
        Injury wound = new(default, _ann, new("arm"), Stars(3), 1, 1);
        _game.ComesHome(walk, change => change.Tell(new Wounded(_ann, wound)));
        Tell(new Healed(_ann, wound, _bob), new Healed(_ann, wound, By: null), new Wounded(_cid, wound));
        string place = Teller.Tell(_game.Now, _game.Now.CalledOf(walk.Quest));
        Assert.Equal([$"Common: Broke an arm ({place})", "Common: Broken arm healed (by Bob)", "Common: Broken arm healed"], PageOf(_ann).Where(line => line.Contains("arm", StringComparison.Ordinal)));
        Assert.Equal(["Common: Healed a wound of Ann (Broken Arm)"], PageOf(_bob));
        Assert.Equal(["Common: Broke an arm"], PageOf(_cid));
    }

    [Fact]
    public void WhatTwoAreToEachOtherIsToldByBoth()
    {
        Tell(
            new StatusChanged(_ann, _bob, Status.None, Status.Friends, null), new StatusChanged(_ann, _bob, Status.Friends, Status.GoodFriends, null), new StatusChanged(_ann, _bob, Status.GoodFriends, Status.BestFriends, null),
            new StatusChanged(_ann, _bob, Status.BestFriends, Status.GoodFriends, null), new StatusChanged(_ann, _bob, Status.Rivals, Status.SwornEnemies, null), new StatusChanged(_ann, _bob, Status.SwornEnemies, Status.Rivals, null),
            new FellInLove(_ann, _bob), new BrokeUp(_ann, _bob), new MadeUp(_ann, _bob), new GotEngaged(_ann, _bob, 9), new GotMarried(_ann, _bob), new ChildBorn(default, PairOf.These(_ann, _bob)), new Divorced(_ann, _bob));
        string[] told = ["Common: Became good friends with {0}", "Uncommon: Became best friends with {0}", "Uncommon: Became sworn enemies with {0}", "Rare: Fell in love with {0}", "Rare: Broke up with {0}", "Rare: Made up with {0}",
            "Epic: Got engaged to {0}", "Legendary: Married {0}", "Epic: Had a child with {0}", "Epic: Was divorced from {0}"];
        Assert.Equal(told.Select(line => line.Replace("{0}", "Bob", StringComparison.Ordinal)), PageOf(_ann));
        Assert.Equal(told.Select(line => line.Replace("{0}", "Ann", StringComparison.Ordinal)), PageOf(_bob));
    }

    [Fact]
    public void RelativesAreCalledWhatTheyAreToEach()
    {
        _game.IsParentOf(_ann, _bob);
        Tell(new KinFound(_bob, _ann, _game.Now.KinTie(_bob, _ann)!.Value), new KinInChains(_bob, _ann, _game.Now.KinTie(_bob, _ann)!.Value), new UnitJoined(_bob, Standing.Merc, Arrival.BornHere));
        Assert.Equal(["Rare: Found out that Ann is his mother", "Rare: Was brought in as a captive, and met Ann, his mother", "Legendary: Came home to the company"], PageOf(_bob));
        Assert.Equal(["Rare: Found out that Bob is her son", "Rare: Bob, her son, was brought in as a captive", "Epic: Bob, her son, came home"], PageOf(_ann));
    }

    [Fact]
    public void WhatTheyLearned()
    {
        Key<Skill> melee = new("melee");
        string skill = Teller.Tell(_game.Now, _game.Now.NameOf(melee));
        Tell(new LessonFinished(_ann, _bob, melee, 1, 4), new StarChanged(_ann, melee, Stars(2), Stars(2.5)), new StarChanged(_ann, melee, Stars(2.5), Stars(2)), new SkillAdded(_ann, melee, Stars(1)));
        Assert.Equal([$"Common: Finished a lesson in {skill} (taught by Bob)", $"Epic: Gained a star in {skill}", $"Epic: Learned a new skill, {skill}"], PageOf(_ann));
        Assert.Equal([$"Common: Taught Ann a lesson in {skill}"], PageOf(_bob));
    }

    [Fact]
    public void OnlyTheFirstMercAtALevelIsTheFirst()
    {
        Key<Skill> cooking = new("cooking");
        string skill = Teller.Tell(_game.Now, _game.Now.NameOf(cooking));
        Id<Unit> thrall = Comes("Eve", Gender.Woman, Standing.Thrall);
        foreach (Id<Unit> unit in new[] { thrall, _ann, _bob }) Tell([.. Enumerable.Range(2, 20).Select(level => new SkillLevelRose(unit, cooking, level))]);
        string[] usual = [$"Uncommon: Reached level 5 in {skill}", $"Uncommon: Reached level 10 in {skill}", $"Uncommon: Reached level 15 in {skill}", $"Rare: Reached level 20 in {skill}", $"Rare: Reached level 21 in {skill}"];
        Assert.Equal(usual, PageOf(_bob));
        Assert.Equal(usual, PageOf(thrall));
        Assert.Equal([usual[0], $"Rare: First of us to reach level 10 in {skill}", usual[2], $"Epic: First of us to reach level 20 in {skill}", usual[4]], PageOf(_ann));
    }

    [Fact]
    public void WhoeverComesAtALevelIsTheFirstAtIt()
    {
        Key<Skill> cooking = new("cooking");
        _game.Knows(_ann, "cooking", 12);
        Tell(new UnitJoined(_ann, Standing.Merc, Arrival.Hired), new SkillLevelRose(_bob, cooking, 10), new SkillLevelRose(_bob, cooking, 20));
        Assert.Equal(["Uncommon", "Epic"], PageOf(_bob).Select(line => line.Split(':')[0]));
    }

    [Theory]
    [InlineData(9, null)]
    [InlineData(10, "Rare: 10 years with us")]
    [InlineData(20, "Epic: 20 years with us")]
    [InlineData(30, "Rare: 30 years with us")]
    public void RoundNumbersOfYearsAreRemembered(int years, string? told)
    {
        int ofAYear = _game.Now.WeeksInYear();
        _game.Becomes(_ann, who => who with { Joined = _game.Now.Week() - years * ofAYear });
        _game.Becomes(_bob, who => who with { Joined = _game.Now.Week() - years * ofAYear - 1 });
        _game.Do(RecordsModule.CloseWeek);
        Assert.Equal((told is null ? Seq<string>.Empty : [told], Seq<string>.Empty), (PageOf(_ann), PageOf(_bob)));
    }

    [Fact]
    public void AnEpithetIsCalledAsTheyAre()
    {
        Key<Epithet> epithet = _game.Now.Defs<Epithet>()[0].Key;
        _game.IsCalled(_ann, epithet, "The Patient One");
        Tell(new EpithetEarned(_ann, epithet, IsFirst: true));
        string deed = Teller.Tell(_game.Now, _game.Now.WordOf(epithet, "deed"));
        Assert.Equal([$"Epic: Earned the name \"The Patient One\" ({deed})"], PageOf(_ann));
        // Its news comes later, and brings the picture.
        _game.NextWeek();
        Id<NewsStory> story = _game.IsInThePaper(new EpithetEarned(_ann, epithet, IsFirst: true), _ann);
        Assert.Equal(story, _game.Now.MemoriesOf(_ann).Single().Of.Story);
    }

    [Fact]
    public void TheFirstOfAGoodBelongsToAllWhoWorkedThere()
    {
        Key<Good> bread = new("bread");
        _game.Made(Dormitory, bread, _ann, _bob);
        Tell(new GoodFirstMade(bread, 1));
        Assert.Equal((["Rare: Made our first Bread"], ["Rare: Made our first Bread"]), (PageOf(_ann), PageOf(_bob)));
    }

    [Fact]
    public void ALoanAnAwardAndWhatNoKindCovers()
    {
        Tell(new SideQuestDone(new(default, default, new AsksLoan(new("cooking"), 1, Share.All), 1, 2, 0) { Who = _ann }, Amount.Of(9)));
        _game.Do(change => change.Remember(Happening.AwardWon, [new(_ann, RoleIn.Subject)], memory => memory with { About = new AboutAward(new("best-fighter")) }));
        _game.Do(change => change.RememberInWords(_ann, "Promised Bob a song.", MemoryRarity.Rare));
        Assert.Equal(["Common: Was lent out for a side quest", "Rare: Won the award Best Fighter (for the year before)", "Rare: Promised Bob a song."], PageOf(_ann));
    }

    [Fact]
    public void WhoeverTheWeeksStoryNamesRemembersIt()
    {
        Event row = _game.Now.Defs<Event>().First(one => one.Comes == Events.Comes.Random && one.Star == Stars(3) && one.Cast.B is not null);
        _game.IsInThePaper(row.Key, _ann, _bob);
        string title = new EventWords(TestGame.Folder, "en").StoryOf(row.Key, 1)!.Title;
        Assert.Equal(([$"Rare: \"{title}\" (The week's story)"], [$"Rare: \"{title}\" (The week's story)"]), (PageOf(_ann), PageOf(_bob)));
        // What has a memory of its own gets no second one.
        Forget();
        _game.IsInThePaper(new WeddingDue(_ann, _bob), _ann);
        Assert.Empty(PageOf(_ann));
    }

    [Fact]
    public void TheGreatestAreTheRarest()
    {
        Tell(new FellInLove(_ann, _bob), new GotEngaged(_ann, _bob, 9), new GotMarried(_ann, _bob));
        for (int number = 0; number < 12; number++) Tell(new GotEngaged(_ann, _cid, 9));
        Seq<Recollection> greatest = _game.Now.GreatestOf(_ann);
        Assert.Equal((12, "married", MemoryRarity.Epic), (greatest.Count, greatest[0].Kind.Key.Name, greatest.Min(memory => memory.Rarity)));
        Assert.Equal(_bob, greatest[1].With[0]);
    }

    [Fact]
    public void WhoRetiresHasThemInTheLetter()
    {
        _game.Do(change => change.Tell(new FellInLove(_ann, _bob)));
        Tell(new StarChanged(_ann, new("melee"), Stars(1), Stars(2)), new SkillLevelRose(_ann, new("melee"), 20));
        Seq<Remembered> lived = _game.Now.ForALetter(_ann);
        Assert.Equal(["love", "star", "level-first"], lived.Select(one => one.Of.Name));
        Assert.Equal([new Slot("name", new Somebody(_bob))], lived[0].With);
        Assert.Equal([new Slot("skill", _game.Now.WordOf(new Key<Skill>("melee"), "doing"))], lived[1].With);
        _game.Do(change => change.SetLeaving(_ann, Departure.Retired));
        Assert.Equal(["level-first", "love", "star"], ((WrittenLetter)_game.Now.EpilogueOf(_ann)!.Letter).Memories.Select(memory => memory.Of.Name).Order(StringComparer.Ordinal));
    }

    [Fact]
    public void AllOfItIsSaved()
    {
        Tell(new FellInLove(_ann, _bob), new StarChanged(_ann, new("melee"), Stars(1), Stars(2)), new Healed(_ann, new(default, _ann, new("arm"), Stars(3), 1, 1), _bob));
        Seq<string> before = PageOf(_ann);
        _game.SaveAndLoad();
        Assert.Equal(before, PageOf(_ann));
    }

    private Id<Unit> Comes(string name, Gender gender, Standing standing = Standing.Merc)
    {
        Id<Unit> unit = _game.Joins(standing);
        _game.Becomes(unit, who => who with { Name = who.Name with { Given = name }, Gender = gender });
        // Nobody is family of anybody, and nobody has done anything yet.
        _game.HasNoFamily();
        Forget();
        return unit;
    }

    private void Forget() => _game.Do(change => change.All(RecordState.History, System.Collections.Immutable.ImmutableSortedDictionary<int, Chapter>.Empty));

    private void Tell(params Fact[] facts) => _game.Do(change =>
    {
        foreach (Fact fact in facts) change.Tell(fact);
    });

    private void AreSiblings(Id<Unit> one, Id<Unit> other) => _game.IsParentOf(_cid, one, other);

    private Seq<string> PageOf(Id<Unit> unit) => [.. _game.Now.MemoriesOf(unit).Select(memory => $"{memory.Rarity}: {Teller.Tell(_game.Now, memory.Says)}{(memory.Below is { } below ? $" ({Teller.Tell(_game.Now, below)})" : "")}")];
}
