using Misfits.Calendar;
using Misfits.Captives;
using Misfits.Core;
using Misfits.Factions;
using Misfits.Finds;
using Misfits.Fort;
using Misfits.Items;
using Misfits.Needs;
using Misfits.Quests;
using Misfits.Relations;
using Misfits.Stock;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Misfits.Vacation;
using Misfits.Work;
using Xunit;

namespace Misfits.Events.Tests;

/// <summary>What events do: Events.md rules 11 to 14.</summary>
public sealed class DoingsTests
{
    private static readonly Seat Farmer = Company.Farmer;
    private readonly TestGame _game = Company.New(Company.Farm, Company.Smithy).HasReadAll();

    /// <summary>At level 9 a week's work is 85.5 weeks of one of level 1.</summary>
    [Theory]
    [InlineData(1, 26)]
    [InlineData(2, 51)]
    [InlineData(3, 103)]
    [InlineData(4, 214)]
    [InlineData(5, 428)]
    public void GoldIsWorthItsStars(double stars, int gold)
    {
        TestGame game = OfLevel(9);
        game.Hold(("gold", 1_000));
        game.Tells(game.That(stars, does => does is [MovesGold { Way: Way.Up }]));
        Assert.Equal(Amount.Of(1_000 + gold), game.Held("gold"));
        game.Tells(game.That(stars, does => does is [MovesGold { Way: Way.Down }]));
        Assert.Equal(Amount.Of(1_000), game.Held("gold"));
    }

    [Fact]
    public void NothingIsTakenThatIsntThere()
    {
        _game.Hold(("gold", 1));
        NewsStory story = _game.Tells(_game.That(5, does => does is [MovesGold { Way: Way.Down }]));
        Assert.Equal((Amount.Zero, Line.Of("events/gold-less", ("amount", Amount.Of(1)))), (_game.Held("gold"), Assert.Single(story.Did).Says));
    }

    /// <summary>"40 iron and 10 steel: 4 and 1 are left."</summary>
    [Fact]
    public void ADisasterRuinsAPartOfWhatABuildingMakes()
    {
        string disaster = _game.That(5, does => does.Any(what => what is RuinsGoodsOfBuilding { Building.Name: "smithy" }));
        Key<Good>[] made = [.. _game.Now.Defs<Recipe>().Where(recipe => recipe.Building == Company.Smithy).Select(recipe => _game.Now.GoodOf(recipe.Makes)?.Key).OfType<Key<Good>>().Distinct()];
        Assert.True(made.Length > 1);
        _game.Hold([.. made.Select(good => (good.Name, 40.0)), ("wool", 40)]);
        NewsStory story = _game.Tells(disaster);
        Assert.All(made, good => Assert.Equal(Amount.Of(4), _game.Held(good.Name)));
        Assert.Equal((Amount.Of(40), made.Length), (_game.Held("wool"), story.Did.Count(done => done.What is RuinsGoodsOfBuilding)));
        // Rule 12: such a one halves the output for two weeks, where another stops it for six.
        Deed output = Assert.Single(story.Did, done => done.What is MovesOutput);
        Assert.Equal((2, Share.Percent(50)), (output.Weeks, _game.Now.Raise(WorkModule.OutputTimes, Company.Smithy, Share.All).Total));
    }

    [Fact]
    public void WhatItDoesToOutputHoldsForItsWeeksAndNoLonger()
    {
        _game.Tells(_game.That(4, does => does is [MovesOutput { Of.Name: "farm", Way: Way.Up }]));
        List<Share> weeks = [];
        for (int week = 0; week < 4; week++)
        {
            weeks.Add(_game.Now.Raise(WorkModule.OutputTimes, Company.Farm, Share.All).Total);
            _game.NextPaper();
        }
        Assert.Equal([Share.Percent(200), Share.Percent(200), Share.Percent(200), Share.Percent(100)], weeks);
        Assert.Equal(Share.Percent(100), _game.Now.Raise(WorkModule.OutputTimes, Company.Smithy, Share.All).Total);
    }

    /// <summary>"Two alike at the Farm make 40.00 grain; one with +30%: 46.00."</summary>
    [Fact]
    public void WorkOfOneIsTheirShareOfTheBuilding()
    {
        Id<Unit> ann = Works(), bob = Works();
        Amount before = _game.Now.Raise(WorkModule.UnitWork, new(ann, Company.Farm), Amount.Of(1)).Total;
        NewsStory story = _game.Tells(_game.That(1, does => does is [MovesWork { Of: Affects.A, Way: Way.Up }]), ann);
        Assert.Equal((before + Company.Much(0.3), before), (_game.Now.Raise(WorkModule.UnitWork, new(ann, Company.Farm), Amount.Of(1)).Total, _game.Now.Raise(WorkModule.UnitWork, new(bob, Company.Farm), Amount.Of(1)).Total));
        Assert.Equal(1, Assert.Single(story.Did).Weeks);

        Id<Unit> Works()
        {
            Id<Unit> unit = _game.JoinsPlain(Standing.Merc, "nature", 5);
            if (_game.Now.FreeSeats(Farmer) == 0)
            {
                _game.Hold([("gold", 1_000), .. _game.Now.Defs<Good>().Select(good => (good.Key.Name, 100.0))]);
                _game.Must(new BuyUpgrade(new("farm/seat-farmer")));
            }
            _game.Must(new GiveJob(unit, Farmer));
            return unit;
        }
    }

    [Fact]
    public void ANeedIsFreeOrUsesMore()
    {
        Meal meal = new(_game.Joins(Standing.Merc), new("food"), new("bread"));
        Share Uses() => _game.Now.Raise(NeedsModule.Takes, meal, Share.All).Total;
        Share before = Uses();
        _game.Tells(_game.That(1, does => does is [MovesNeed { Need.Name: "food", Pace: Pace.Faster }]));
        Assert.Equal(before + Share.Percent(10), Uses());
        NewsStory free = _game.Tells(_game.That(4, does => does.OfType<MovesNeed>().Any(need => need is { Need.Name: "food", Pace: Pace.Free })));
        Assert.Contains(free.Did, done => done is { What: MovesNeed, Weeks: 2 });
    }

    [Fact]
    public void QuestsPayMoreAndHarderOnesAreHarder()
    {
        Quest card = ACard();
        Assert.Equal(Share.All, _game.Now.GoldOf(card).Total);
        NewsStory story = _game.Tells(_game.That(2, does => does.Any(what => what is HardensQuest)));
        Assert.Equal((Share.Percent(140), Share.Percent(140)), (_game.Now.GoldOf(card).Total, _game.Now.Raise(QuestsModule.FoeHp, card.Id, Share.All).Total));
        Assert.Equal(2, story.Did.Count);
        // No event takes more than all of it.
        _game.Tells(_game.That(4, does => does is [MovesQuestPay { Way: Way.Down }]));
        Assert.Equal(Share.Percent(40), _game.Now.GoldOf(card).Total);
    }

    /// <summary>"2 stars at level 9, four of ours can cook": what it is worth is shared among them.</summary>
    [Fact]
    public void WhatIsLearnedIsSharedByThoseWhoCan()
    {
        TestGame game = OfLevel(9);
        Id<Unit>[] cooks = [.. Enumerable.Range(0, 4).Select(_ => game.JoinsPlain(Standing.Merc, "cooking", 5))];
        Id<Unit> other = game.JoinsPlain(Standing.Merc, "melee", 5);
        NewsStory story = game.Tells(game.That(2, does => does is [TeachesThem { Skill.Name: "cooking" }]));
        Assert.Equal(4, story.Did.Count);
        Assert.All(cooks, cook => Assert.Equal(Amount.Of(13), game.Now.SkillsOf(cook)[new("cooking")].Xp));
        Assert.False(game.Now.SkillsOf(other).ContainsKey(new("cooking")));
    }

    /// <summary>Their part is lost, and the newspaper doesn't say they learned.</summary>
    [Fact]
    public void WhoIsOnVacationLearnsNothingOfIt()
    {
        TestGame game = OfLevel(9);
        game.Do(change => change.Place(new("holiday-room"), 2, change.Now.Openable()[^1]));
        Id<Unit> ann = game.JoinsPlain(Standing.Merc, "cooking", 5), bob = game.JoinsPlain(Standing.Merc, "cooking", 8);
        game.Must(new GiveJob(bob, Company.Laborer));
        Assert.Equal([ann], game.Now.OnVacation().Select(guest => guest.Unit));
        NewsStory story = game.Tells(game.That(2, does => does is [TeachesThem { Skill.Name: "cooking" }]));
        Assert.Contains(new Slot("who", new Somebody(bob)), Assert.Single(story.Did).Says.With);
        Assert.Equal((Amount.Zero, Amount.Of(26)), (Xp(ann), Xp(bob)));

        Amount Xp(Id<Unit> unit) => game.Now.SkillsOf(unit)[new("cooking")].Xp;
    }

    [Fact]
    public void FindsHaveTheStarsOfTheEventAndWhoTheyAreIsAsItSays()
    {
        NewsStory story = _game.Tells(_game.That(4, does => does.OfType<BringsFind>().Any(find => find is { Kind: FindKind.Recruit, People: not null })));
        Key<People> people = _game.Now.Def(story.Event).Does.OfType<BringsFind>().First().People!.Value;
        Find find = Assert.Single(_game.Now.Unopened());
        Assert.Equal((Star.Of(4), people), (find.Star, _game.Now.Unit(find.Unit!.Value).People));
    }

    /// <summary>The picture of each telling shows a man or a woman, and one of the two surely leads.</summary>
    [Fact]
    public void WhoComesIsAsThePictureShowsThem()
    {
        NewsStory story = _game.Tells("e8431");
        Seq<Gender> shown = _game.Now.Def(story.Event).Stories[story.Story - 1].Brings;
        Find[] come = [.. _game.Now.Unopened()];
        Assert.Equal(shown, come.Select(find => find.Leans.OfType<GenderLean>().Single().Gender));
        Assert.Contains(new SkillLean(_game.Now.The<FindNumbers>().Sure, new("leadership"), Star.Of(2)), come[0].Leans);
    }

    [Fact]
    public void AnItemIsABookOfItsSkillAndStars()
    {
        _game.Tells(_game.That(2, does => does is [BringsItem { Skill.Name: "cooking" }]));
        Assert.Equal((new Key<ItemKind>("book-of-skill"), Star.Of(2), new Key<Skill>("cooking")), _game.Now.Inventoried().Select(one => (one.Item.Kind, one.Item.Star!.Value, one.Item.Skill!.Value)).Single());
    }

    /// <summary>One more card, for this week, and its prize for sure.</summary>
    [Fact]
    public void AQuestHasItsPrizeBesidesItsLoot()
    {
        _game.Do(QuestsModule.DealBoard);
        int before = _game.Now.Board().Count;
        _game.Tells(_game.That(3, does => does is [BringsQuest { Prize: Prize.Relic }]));
        Quest card = _game.Now.Board()[^1];
        Assert.Equal((before + 1, Origin.Outside, _game.Now.Week()), (_game.Now.Board().Count, card.Origin, card.LastWeek));
        Assert.Contains(Treasures(card), loot => loot is CoveredLoot { Find: { Kind: FindKind.Relic } find } && find.Star == Star.Of(3));
    }

    /// <summary>At level 1 a week is worth 5.55: 6% of it is 0.33, and half of that is a point of favour.</summary>
    [Fact]
    public void FavourComesAndGoes()
    {
        TestGame game = Company.With(Newsreader.Embassy, 1).HasReadAll();
        Event row = game.Now.Def(new Key<Event>(game.That(2, does => does is [MovesFavour { Of: not null, Way: Way.Up }])));
        Key<Faction> faction = ((MovesFavour)row.Does[0]).Of!.Value;
        Amount before = game.Now.FavourOf(faction);
        game.Tells(row.Key.Name);
        Assert.Equal(before + Amount.Of(1), game.Now.FavourOf(faction));
    }

    /// <summary>The ten points the first envoys bring are all there is: their event gives no more (Events.md rule 23).</summary>
    [Fact]
    public void TheFirstEnvoysBringTheirFavourOnce()
    {
        TestGame game = Company.With(Newsreader.Embassy, 1).HasReadAll();
        foreach (Event row in game.Now.Defs<Event>().Where(row => row.When.OfType<SendsFirstEnvoy>().Any())) Assert.DoesNotContain(row.Does, does => does is MovesFavour);
    }

    /// <summary>A land of that kind is picked and named in the text, and it lies there for the event's weeks.</summary>
    [Fact]
    public void WhatLiesOnALandNamesIt()
    {
        string row = _game.That(3, does => does is [LaysOnQuests { Land: not null }]);
        LaysOnQuests lays = (LaysOnQuests)_game.Now.Def(new Key<Event>(row)).Does[0];
        NewsStory story = _game.Tells(row);
        LyingOn lying = Assert.Single(_game.Now.LyingOnQuests());
        Assert.Equal((lays.What, _game.Now.Week() + 1, lays.Land), (lying.What, lying.LastWeek, _game.Now.Def(lying.Land!.Value).Kind));
        Assert.Equal(new Slot("land", _game.Now.NameOf(lying.Land.Value)), Assert.Single(story.With));
    }

    [Fact]
    public void TwoBecomeWhatTheEventSays()
    {
        (Id<Unit> ann, Id<Unit> bob) = (_game.Joins(Standing.Merc), _game.Joins(Standing.Merc));
        for (int week = 0; !_game.Now.CouldBecomeTied(ann, bob, Relations.Bond.Friends); week++)
        {
            Assert.InRange(week, 0, 500);
            _game.Do(RelationsModule.PeopleMeet);
            _game.NextWeek();
            // Others, where these two will never be friends.
            if (week % 50 == 49) bob = _game.Joins(Standing.Merc);
        }
        _game.Tells(_game.That(2, does => does is [TiesThem { As: Relations.Bond.Friends }]), ann, bob);
        Assert.Equal(Status.Friends, _game.Now.PairAt(ann, bob).Status);
    }

    [Fact]
    public void CaptivesInTrainingObeySooner()
    {
        Id<Unit> captive = _game.Joins(Standing.Captive);
        Amount Left() => _game.Now.TrainingRow().Single(one => one.Captive == captive).Left;
        Amount before = Left();
        NewsStory story = _game.Tells(_game.That(2, does => does is [MovesTraining { Sooner: true }]));
        Assert.Equal(before - Company.Much(0.33), Left());
        Assert.Single(story.Did);
    }

    /// <summary>The dearest wound the event's gold pays for (D-1103 point 4319).</summary>
    [Theory]
    [InlineData(14, 2, 2.5)]
    [InlineData(14, 3, 3.0)]
    [InlineData(7, 2, 1.0)]
    [InlineData(6, 2, null)]
    [InlineData(5, 3, 1.0)]
    [InlineData(4, 3, null)]
    [InlineData(2, 5, 1.5)]
    public void AWoundIsWorthItsEvent(int level, double stars, double? wound) =>
        Assert.Equal(wound is { } star ? Company.Stars(star) : null, OfLevel(level).Now.WoundOf(Company.Stars(stars)));

    [Fact]
    public void AnEventHurtsWhoItSaysAndNobodyWhoIsLaidUp()
    {
        TestGame game = OfLevel(14);
        game.Joins(Standing.Merc);
        Event row = game.Now.Defs<Event>().First(one => one.Comes == Comes.Random && one.Star == Company.Stars(2) && one.When.Count == 0 && one.Cast is { A: Played.Merc, B: null }) with { Does = [new HurtsThem(Affects.A)] };
        int room = game.Now.Mercs().Count * game.Now.The<WoundNumbers>().Most;
        for (int had = 0; had < room; had++)
            game.Do(change =>
            {
                Telling telling = Found(change)!;
                Assert.Single(new Doing(change, telling, change.Dice("test", had)).All());
                Assert.Equal(Company.Stars(2.5), change.Now.WoundsOf(telling.A!.Value)[^1].Star);
            });
        Assert.All(game.Now.Mercs(), merc => Assert.True(game.Now.IsLaidUp(merc)));
        game.Do(change => Assert.Null(Found(change)));

        Telling? Found(Change change) => Casts.Find(change.Now, change.Dice("test"), row, null);
    }

    /// <summary>One wound of all there are, a merc's or a thrall's; and it isn't told while nobody is hurt.</summary>
    [Fact]
    public void AnEventHealsOneWoundOfAnybody()
    {
        TestGame game = OfLevel(14);
        Id<Unit> ann = game.Joins(Standing.Merc), thrall = game.Joins(Standing.Thrall), ran = game.Joins(Standing.Thrall), captive = game.Joins(Standing.Captive);
        game.Hurt(ran, 3);
        game.Hurt(captive, 3);
        game.Do(change => change.SetDuty(ran, new(DutyKind.Escaped)));
        Assert.False(game.Now.Holds([new SomebodyIsHurt()], Cast.Nobody));
        game.Hurt(ann, 1);
        game.Hurt(thrall, 2);
        Assert.True(game.Now.Holds([new SomebodyIsHurt()], Cast.Nobody));
        Event row = game.Now.Defs<Event>().First(one => one.Comes == Comes.Random && one.When.Count == 0 && one.Cast is { A: null, B: null }) with { Does = [new HealsSomebody()] };
        Dictionary<Id<Unit>, int> healed = new() { [ann] = 0, [thrall] = 0 };
        for (int number = 0; number < 300; number++)
            game.Copy().Do(change =>
            {
                Assert.Single(new Doing(change, new(row, 1, null, null), change.Dice("test", number)).All());
                healed[change.Now.WoundsOf(ann).Count == 0 ? ann : thrall]++;
                Assert.Equal(2, change.Now.WoundsOf(ann).Count + change.Now.WoundsOf(thrall).Count);
            });
        Assert.InRange(healed[thrall], 170, 230);
    }

    /// <summary>However unlikely: every event does what it says, whoever plays in it.</summary>
    [Fact]
    public void EveryEventCanBeTold()
    {
        TestGame full = FullFort.New();
        Id<Unit>[] mercs = [.. full.Now.Mercs().Take(2)], thralls = [.. full.Now.Thralls().Take(2)], captives = [.. full.Now.Captives().Take(2)];
        List<string> wrong = [];
        foreach (Event[] some in full.Now.Defs<Event>().Where(row => row.Comes == Comes.Random).Chunk(500))
        {
            TestGame game = full.Copy();
            // No quest leads yet to a land of fire. Two only become what they nearly are; and nobody is hurt before a wound is worth as much as the event.
            foreach (Event row in some.Where(row => row.Does.OfType<LaysOnQuests>().All(lays => ToTheFort.IsTimeFor(full.Now, lays)) && !row.Does.Any(what => what is TiesThem) && (full.Now.WoundOf(row.Star) is not null || !row.Does.Any(what => what is HurtsThem))))
                try
                {
                    NewsStory story = game.Tells(row.Key.Name, row.Cast.A is { } a ? Who(a)[0] : null, row.Cast.B is { } b ? Who(b)[1] : null);
                    // What there is none of can't be ruined, and whoever nobody is isn't touched.
                    if (story.Did.Count == 0 && !row.Does.Any(what => what is RuinsGoodsOfNeed or RuinsGoodsOfBuilding or MovesWork { Of: Affects.Squad } or MovesRecoveryOf { Of: Affects.Squad } or TeachesThem)) wrong.Add($"{row.Key} did nothing");
                }
                catch (Exception why)
                {
                    wrong.Add($"{row.Key}: {why.Message}");
                }
        }
        Assert.True(wrong.Count == 0, $"{wrong.Count}: {string.Join("\n", wrong.Take(15))}");

        Id<Unit>[] Who(Played played) => played switch { Played.Thrall => thralls, Played.Captive => captives, _ => mercs };
    }

    private TestGame OfLevel(int level)
    {
        TestGame game = Company.New().HasReadAll();
        Prestige.Tier tier = Prestige.Ladder.Tiers(game.Now)[level];
        game.IsKnown((int)Math.Ceiling(game.Now.Def(tier.From!.Value).At.Hundredths / 100.0));
        Assert.Equal(level, game.Now.WorldLevel());
        return game;
    }

    private Quest ACard()
    {
        _game.Do(QuestsModule.DealBoard);
        return _game.Now.Board()[0];
    }

    private static IEnumerable<Loot> Treasures(Quest card) => card.Rooms.SelectMany(room => room switch { TreasureRoom treasure => treasure.Loot, PrizeRoom prize => [prize.Prize], _ => Seq<Loot>.Empty });
}
