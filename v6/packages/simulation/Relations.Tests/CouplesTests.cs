using Misfits.Calendar;
using Misfits.Core;
using Misfits.Needs;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Xunit;

namespace Misfits.Relations.Tests;

public sealed class CouplesTests
{
    /// <summary>Step-brothers and step-sisters are no lovers; and two whose children are married are family already.</summary>
    [Fact]
    public void AWeddingPartsTheLoversItMakesFamilyOf()
    {
        TestGame game = Company.New();
        Id<Unit> mother = game.Comes(Gender.Woman), father = game.Comes(Gender.Man), hers = game.Comes(Gender.Woman), his = game.Comes(Gender.Man);
        game.IsParentOf(mother, hers);
        game.IsParentOf(father, his);
        game.Are(hers, his, game.Lovers());
        Seq<Fact> told = game.Do(change => change.Marry(mother, father));
        BrokeUp parted = Assert.Single(told.OfType<BrokeUp>());
        Assert.Equal(PairOf.These(hers, his), PairOf.These(parted.Leaver, parted.Left));
        Assert.Equal((RomanceStage.FormerLovers, false), (game.Now.PairAt(hers, his).Romance!.Stage, game.Now.MayPair(hers, his)));
    }

    [Fact]
    public void WhoseChildrenAreMarriedAreNoCouple()
    {
        TestGame game = Company.New();
        Id<Unit> mother = game.Comes(Gender.Woman), father = game.Comes(Gender.Man), hers = game.Comes(Gender.Woman), his = game.Comes(Gender.Man);
        game.IsParentOf(mother, hers);
        game.IsParentOf(father, his);
        Assert.True(game.Now.MayPair(mother, father));
        game.Do(change => change.Marry(hers, his));
        Assert.Equal((false, false), (game.Now.MayPair(mother, father), game.Now.MayPair(father, mother)));
        game.Are(mother, father, game.Lovers(stage: RomanceStage.Engaged));
        Assert.False(game.Now.StillDue(mother, father));
    }

    private const int Weeks = 600;
    private readonly TestGame _game = Company.New();

    [Theory]
    [InlineData("lustful straight", "straight", 0.20)]
    [InlineData("lustful straight", "gay", 0.02)]
    [InlineData("chaste", "bisexual", 0.025)]
    [InlineData("straight", "asexual", 0.01)]
    public void HowOftenFriendsFallInLove(string his, string hers, double chance)
    {
        (Id<Unit> man, Id<Unit> woman) = (_game.Comes(Gender.Man, his.Split(' ')), _game.Comes(Gender.Woman, hers.Split(' ')));
        int good = 0, love = 0;
        for (int week = 0; week < Weeks * 4; week++)
        {
            _game.Are(man, woman, new() { Status = Status.Friends });
            Seq<Fact> told = _game.MeetAWeek();
            good += _game.Now.PairAt(man, woman).Meetings.Count(meeting => meeting.WasGood);
            love += told.OfType<FellInLove>().Count();
        }
        Assert.InRange((double)love / good, chance * 0.65, chance * 1.35);
    }

    [Fact]
    public void NobodyFallsInLoveWhoMayNot()
    {
        Id<Unit> man = _game.Comes(Gender.Man, "lustful"), woman = _game.Comes(Gender.Woman, "lustful"), other = _game.Comes(Gender.Woman, "lustful"), avatar = _game.Comes(Gender.Man, "lustful"),
            thrall = _game.Comes(Standing.Thrall, Gender.Man, "lustful"), another = _game.Comes(Standing.Thrall, Gender.Woman, "lustful"), brother = _game.Comes(Gender.Man, "lustful"), sister = _game.Comes(Gender.Woman, "lustful");
        _game.IsParentOf(_game.Comes(Gender.Woman), brother, sister);
        _game.Becomes(avatar, who => who with { IsAvatar = true });
        _game.Do(change => change.Put(RelationState.BreakUps, other, new(change.Now.Week() + Weeks)));
        HashSet<(Id<Unit>, Id<Unit>)> loved = [];
        for (int week = 0; week < Weeks; week++)
        {
            foreach ((PairOf two, _) in _game.Now.Of(RelationState.Pairs.Table)) _game.Are(two.First, two.Second, Pair.Strangers);
            foreach ((Id<Unit> a, Id<Unit> b) in new[] { (man, woman), (man, other), (avatar, woman), (thrall, another), (thrall, woman), (brother, sister) }) _game.Are(a, b, new() { Status = Status.BestFriends });
            foreach (FellInLove love in _game.MeetAWeek().OfType<FellInLove>()) loved.Add((love.A, love.B));
        }
        Assert.Equal([(man, woman), (woman, thrall)], loved.Order());
    }

    [Fact]
    public void AnUnhappyCoupleIsToldOfOnceAndThenTheRestlessOneLeaves()
    {
        (Id<Unit> calm, Id<Unit> wild) = (_game.Comes(Gender.Man, "fickle"), _game.Comes(Gender.Woman, "fickle", "wrathful"));
        int parted = 0;
        for (int week = 0; week < Weeks; week++)
        {
            _game.Are(calm, wild, _game.Lovers(since: 15));
            _game.Think(calm, wild, 0);
            Seq<Fact> told = _game.MeetAWeek();
            Assert.Equal(new InTrouble(calm, wild), Assert.Single(told.OfType<InTrouble>()));
            if (told.OfType<BrokeUp>().SingleOrDefault() is not { } broke) continue;
            Assert.Equal((wild, calm), (broke.Leaver, broke.Left));
            parted++;
        }
        // 10% x 1.5 x 1.5 x 1.5.
        Assert.InRange((double)parted / Weeks, 0.29, 0.385);
        Assert.Equal((true, true), (_game.Feels(calm, "dumped"), _game.Feels(wild, "broke-it-off")));

        _game.Are(calm, wild, _game.Lovers(since: 11));
        _game.Think(calm, wild, 0);
        Seq<Fact> tooSoon = _game.MeetAWeek();
        Assert.Single(tooSoon.OfType<InTrouble>());
        Assert.Empty(tooSoon.OfType<BrokeUp>());
        Assert.Empty(_game.MeetAWeek().OfType<InTrouble>());
    }

    [Fact]
    public void AfterABreakUpBothWantNobodyFor24WeeksAndAFormerCoupleMakesUpOnce()
    {
        (Id<Unit> a, Id<Unit> b) = (_game.Comes(Gender.Man, "lustful"), _game.Comes(Gender.Woman, "lustful"));
        while (_game.Now.PairAt(a, b).Romance?.Stage != RomanceStage.FormerLovers)
        {
            _game.Are(a, b, _game.Lovers(since: 20));
            _game.Think(a, b, -50);
            _game.MeetAWeek();
        }
        int ended = _game.Now.PairAt(a, b).Romance!.Since, again = 0;
        while (again == 0)
        {
            _game.Think(a, b, 60);
            int week = _game.Now.Week();
            Seq<Fact> told = _game.MeetAWeek();
            Assert.Empty(told.OfType<FellInLove>());
            if (told.OfType<MadeUp>().Any()) again = week;
        }
        Assert.InRange(again, ended + 24, ended + 100);
        _game.Are(a, b, _game.Now.PairAt(a, b) with { Romance = new(RomanceStage.FormerLovers, 0), Status = Status.BestFriends });
        for (int week = 0; week < 100; week++)
        {
            _game.Think(a, b, 60);
            Assert.Empty(_game.MeetAWeek().OfType<MadeUp>());
        }
    }

    [Fact]
    public void LoversWhoThinkMuchOfEachOtherGetEngagedAndTheirWeddingIsDueInTime()
    {
        Id<Unit> a = _game.Comes(Gender.Man), b = _game.Comes(Gender.Woman), guest = _game.Comes(Gender.Man), thrall = _game.Comes(Standing.Thrall, Gender.Man), hers = _game.Comes(Gender.Woman);
        _game.Are(a, b, _game.Lovers());
        _game.Are(thrall, hers, _game.Lovers());
        int began = _game.Now.Week();
        List<Fact> told = [];
        while (!told.OfType<WeddingDue>().Any())
        {
            _game.Think(a, b, 90);
            _game.Think(thrall, hers, 90);
            Assert.False(_game.Now.StillDue(a, b));
            told.AddRange(_game.MeetAWeek());
        }
        GotEngaged engaged = Assert.Single(told.OfType<GotEngaged>());
        Assert.Equal((a, b), (engaged.A, engaged.B));
        Assert.InRange(engaged.WeddingIn, began + 7 + 4, began + 100);
        // It is told at the end of the week before, and nobody is married yet.
        Assert.Equal(engaged.WeddingIn, _game.Now.Week());
        Assert.Equal((true, RomanceStage.Engaged, began), (_game.Now.StillDue(a, b), _game.Now.PairAt(a, b).Romance!.Stage, _game.Now.PairAt(a, b).Romance!.Since));
        for (int week = 0; week < 3; week++) Assert.Empty(_game.MeetAWeek().OfType<WeddingDue>());

        Assert.Equal([new GotMarried(a, b)], _game.Do(change => change.Marry(a, b)));
        Assert.Equal((RomanceStage.Married, false), (_game.Now.PairAt(a, b).Romance!.Stage, _game.Now.StillDue(a, b)));
        Assert.Equal((true, true, true, false), (_game.Feels(a, "got-married"), _game.Feels(b, "got-married"), _game.Feels(guest, "at-the-wedding"), _game.Feels(thrall, "at-the-wedding")));
        Assert.Equal((b, a), (_game.Now.PartnerOf(a), _game.Now.PartnerOf(b)));
    }

    [Fact]
    public void AWeddingFallsThroughWhenOneOfThemLeaves()
    {
        (Id<Unit> a, Id<Unit> b) = (_game.Comes(Gender.Man), _game.Comes(Gender.Woman));
        _game.Are(a, b, _game.Lovers(stage: RomanceStage.Engaged));
        Assert.True(_game.Now.StillDue(a, b));
        _game.Do(change => change.Leave(a, Departure.Sold));
        Assert.False(_game.Now.StillDue(a, b));
    }

    [Fact]
    public void ThoseWhoAreLovedFeelItByHowMuch()
    {
        (Id<Unit> a, Id<Unit> b) = (_game.Comes(Gender.Man), _game.Comes(Gender.Woman));
        foreach (Id<Unit> one in new[] { a, b }) _game.Knows(one, "nature", level: 60);
        foreach (int opinion in new[] { 200, 60, 40, -40 })
        {
            _game.Are(a, b, _game.Lovers());
            _game.Think(a, b, opinion);
            _game.Do(RelationsModule.PeopleMeet);
            Assert.True(_game.Now.PairAt(a, b).IsCouple);
            // A tenth of it, ten at most. Like every mood it weighs more on those of a higher level.
            Amount points = Company.Much(Math.Clamp(_game.Now.OpinionOf(a, b).Hundredths / 1000.0, -10, 10));
            _game.Do(change => change.GiveMood(a, new("got-married"), points, weeks: 1));
            Assert.Equal(Weighs("got-married"), Weighs("my-love"));
        }

        Amount Weighs(string mood) => _game.Now.MoodsNow(a).Single(one => one.Kind.Name == mood).Points;
    }
}
