using Misfits.Captives;
using Misfits.Core;
using Misfits.Finds;
using Misfits.Fort;
using Misfits.Items;
using Misfits.Modules;
using Misfits.Stock;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Xunit;
using static Misfits.Factions.Tests.Meeting;

namespace Misfits.Factions.Tests;

/// <summary>What favour brings by and by: Factions.md rules 8 to 13, 25, and what each faction likes to give.</summary>
public sealed class LanesTests
{
    private readonly TestGame _game = Met();

    [Fact]
    public void WhatIsBegunForMoreIsSavedAndWhatIsBegunIsFinished()
    {
        Reward high = new(Eighty, RewardKind.Somebody, Amount.Of(12), Amount.Of(5)) { Star = Star.Of(3) };
        _game.Do(change => change.SetBond(Elves, bond => bond with { People = new(HasBegun: true, high, []) }));
        _game.Likes(Elves, 60);
        _game.Do(FactionsModule.LanesFill);
        Lane lane = _game.Now.BondWith(Elves).People;
        Assert.Equal((Trusted, Amount.Of(1), high), (lane.Now!.Step, lane.Now.Has, lane.Saved.Single()));
        _game.Likes(Elves, 80);
        for (int week = 6; week <= 11; week++)
        {
            // First what was begun for less, eleven weeks of it; the saved one waits.
            _game.Do(FactionsModule.LanesFill);
            Assert.Equal(Trusted, _game.Now.BondWith(Elves).People.Now!.Step);
        }
        for (int week = 0; week < 5; week++) _game.Do(FactionsModule.LanesFill);
        lane = _game.Now.BondWith(Elves).People;
        Assert.Equal((high, 0), (lane.Now! with { Has = high.Has }, lane.Saved.Count));
        _game.Do(FactionsModule.LanesFill);
        Assert.Equal(Amount.Of(6), _game.Now.BondWith(Elves).People.Now!.Has);
    }

    [Theory]
    [InlineData(71.5, 11.74)] // 24.25 fades: 12.125 work, less 0.385
    [InlineData(40, 9.12)]
    [InlineData(39.99, 0)]
    [InlineData(1_000, 46.15)]
    public void AGiftFillsByWhatFades(double favour, double work)
    {
        _game.Likes(Elves, favour);
        Assert.Equal(Company.Much(work), _game.Now.GiftRate(Elves));
    }

    [Fact]
    public void ItIsKnownWhenTheNextGiftComes()
    {
        _game.Likes(Elves, 71.5);
        Assert.Null(_game.Now.WeeksToGift(Elves));
        // Half of 73.44 is left, and 11.74 come in a week.
        _game.Do(change => change.SetBond(Elves, bond => bond with { Gifts = new(HasBegun: true, new(Forty, RewardKind.Gift, Company.Much(73.44), Company.Much(36.72)), []) }));
        Assert.Equal(4, _game.Now.WeeksToGift(Elves));
        _game.Likes(Elves, 30);
        Assert.Null(_game.Now.WeeksToGift(Elves));
    }

    [Fact]
    public void TheFirstOfEachIsHalfThere()
    {
        _game.Likes(Elves, 71.5);
        int people = 0, gift = 0;
        for (int week = 1; week <= 6; week++)
        {
            _game.Likes(Elves, 71.5);
            Seq<FirstReady> told = _game.Do(FactionsModule.LanesFill).OfType<FirstReady>().ToSeq();
            if (told.Any(first => first.What.Kind == FirstKind.Gift)) gift = week;
            if (told.Any(first => first.What.Kind is FirstKind.PeopleBlueprint or FirstKind.Recruit)) people = week;
        }
        Assert.Equal(6, people);
        Assert.InRange(gift, 3, 4); // the fourth, but for one that is a little smaller
        Reward first = _game.Now.BondWith(Elves).Firsts.Single(one => one.What.Kind == FirstKind.Gift).Held!;
        Assert.InRange(first.Needs.Hundredths, 9.18 * 8 * 90 - 1, 9.18 * 8 * 110 + 1);
        Assert.Equal(Amount.Zero, _game.Now.BondWith(Elves).People.Now!.Has);
    }

    [Fact]
    public void AFirstGiftWaitsForItsEventAndTheNextIsJustThere()
    {
        FirstTime gift = new(FirstKind.Gift, Forty);
        Until(told => told.OfType<FirstReady>().Any(first => first.What == gift), 45);
        Assert.Contains((Elves, gift), _game.Now.FirstsWaiting());
        _game.SaveAndLoad();
        GiftCame came = _game.Do(change => change.GiveFirst(Elves, gift)).OfType<GiftCame>().Single();
        Assert.True(came.WithEvent);
        Assert.NotEmpty(came.Loot);
        Assert.DoesNotContain((Elves, gift), _game.Now.FirstsWaiting());
        Assert.False(Until(told => told.OfType<GiftCame>().Any(), 45).OfType<GiftCame>().Single().WithEvent);
    }

    /// <summary>One that was begun for more favour and saved is still to come: there is no second of it meanwhile.</summary>
    [Fact]
    public void ABlueprintThatIsSavedIsNotBegunAgain()
    {
        Reward saved = new(Eighty, RewardKind.PeopleBlueprint, Amount.Of(12), Amount.Of(11));
        for (int number = 0; number < 40; number++)
        {
            _game.Likes(Elves, 60);
            _game.Do(change => change.SetBond(Elves, bond => bond with { People = new(HasBegun: true, null, [saved]), Firsts = [] }));
            _game.NextWeek();
            _game.Do(FactionsModule.LanesFill);
            Assert.NotEqual(RewardKind.PeopleBlueprint, _game.Now.BondWith(Elves).People.Now!.Kind);
        }
    }

    [Fact]
    public void BlueprintsComeOnceAndForGood()
    {
        Assert.Equal("factions/no-blueprint-of-people", Inn().Refused(new SetWish(new("inn"), Wish.None with { Peoples = [new("elf")] })));
        TestGame inn = Inn();
        inn.Do(change => change.GiveFirst(Elves, new(FirstKind.PeopleBlueprint)));
        inn.Must(new SetWish(new("inn"), Wish.None with { Peoples = [new("elf")] }));
        Assert.Equal("factions/no-blueprint-of-people", inn.Refused(new SetWish(new("inn"), Wish.None with { Peoples = [new("elf"), new("orc")] })));
        Assert.Empty(inn.Do(change => change.GiveFirst(Elves, new(FirstKind.PeopleBlueprint))));

        static TestGame Inn() => Company.With(new Key<BuildingKind>("inn"), 4, new Key<UpgradeKind>("inn/races-wanted-notice"));
    }

    [Fact]
    public void EachFactionTeachesOneBuildingItsHighestTier()
    {
        foreach (Faction faction in _game.Now.Defs<Faction>()) Assert.Single(_game.Now.Defs<UpgradeKind>(), upgrade => upgrade.Building == faction.Crown && upgrade.NeedsBlueprint);
        TestGame game = Company.With(new Key<BuildingKind>("library"), 4);
        UpgradeKind crown = game.Now.Defs<UpgradeKind>().Single(upgrade => upgrade.Building.Name == "library" && upgrade.NeedsBlueprint);
        game.Hold([.. game.Now.Defs<Good>().Select(good => (good.Key.Name, 1_000_000.0))]);
        Assert.Equal("factions/no-blueprint", game.Refused(new BuyUpgrade(crown.Key)));
        game.Do(change => change.GiveFirst(Elves, new(FirstKind.BuildingBlueprint)));
        game.Must(new BuyUpgrade(crown.Key));
    }

    [Fact]
    public void WithoutACellNobodyComesInChains()
    {
        TestGame game = new(GameModules.All());
        game.Do(change =>
        {
            change.Found([Company.Dormitory, Company.WorkYard, new("gate"), new("war-room")]);
            change.Build(Embassy);
        });
        Assert.DoesNotContain(Arrivals(Orcs, 60, game), find => find.Kind == FindKind.Captive);
        game = Met();
        Assert.True(game.Now.AllPens() > 0);
        // Two to five for those who like to give captives, two to one for the others, five to one for those who like to send their own.
        Assert.InRange(Captives(game, Orcs), 125, 175);
        Assert.InRange(Captives(game, Elves), 45, 90);
        Assert.InRange(Captives(game, Northerners), 18, 55);

        static int Captives(TestGame game, Key<Faction> faction) => Arrivals(faction, 210, game).Count(find => find.Kind == FindKind.Captive);
    }

    [Fact]
    public void WhoeverComesIsOfTheirPeople()
    {
        Find[] all = Arrivals(Elves, 60);
        Assert.All(all, find => Assert.Equal("elf", _game.Now.Unit(find.Unit!.Value).People.Name));
        Assert.All(all, find => Assert.True(find.Star >= Star.Of(2)));
        Faction elves = _game.Now.Def(Elves);
        Assert.InRange(all.Count(find => _game.Now.Unit(find.Unit!.Value).Traits.Any(elves.Traits.Contains)), 12, 60);
    }

    [Fact]
    public void WhatEachLikesToGiveComesFiveTimesAsOften()
    {
        Assert.Equal(5, _game.Now.LootOf(Westerners, isDeal: false).GoldTimes);
        OwnLoot orcs = _game.Now.LootOf(Orcs, isDeal: false);
        Assert.Equal(1, orcs.GoldTimes);
        LootRow captives = _game.Now.Def(new Key<LootRow>("captive"));
        Assert.Equal(captives.Weight * 5, orcs.Rows.Single(row => row.Key == captives.Key).Weight);
        Assert.Equal(["stone"], orcs.Goods.Select(good => good.Name).Intersect(["stone", "wood"]));
    }

    [Fact]
    public void TheirBooksAreAboutTheirOwnSkills()
    {
        Faction orcs = _game.Now.Def(Orcs);
        List<Item> raises = [];
        bool favour = false;
        _game.Do(change =>
        {
            for (int number = 0; number < 1_500; number++)
                foreach (Loot loot in change.Now.Pull(change.Dice("test", number), new(Amount.Of(4_000), new("nightmare"), 21) { Own = change.Now.LootOf(Orcs, isDeal: true) }))
                {
                    if (loot is ItemLoot { Item: { Kind.Name: "raise-skill" or "book-of-skill" } item }) raises.Add(item);
                    if (loot is HoldingLoot { What: var what }) favour |= what == Favour.HoldingOf(Orcs);
                }
        });
        Assert.NotEmpty(raises);
        Assert.All(raises, item => Assert.Contains(item.Skill!.Value, orcs.Skills));
        Assert.True(favour);
        Assert.DoesNotContain(_game.Now.LootOf(Orcs, isDeal: false).Rows, row => row.Holds is HoldsAmount);
    }

    private Find[] Arrivals(Key<Faction> faction, int count) => Arrivals(faction, count, _game);

    /// <summary>Each stands at the end of its twelve weeks, and its first was told of long ago.</summary>
    private static Find[] Arrivals(Key<Faction> faction, int count, TestGame game)
    {
        game.Likes(faction, 25);
        game.Do(change => change.SetBond(faction, bond => bond with { Firsts = [new(new(FirstKind.Recruit, Trusted), null, IsTold: true)] }));
        List<Find> found = [];
        for (int number = 0; number < count; number++)
        {
            game.Do(change => change.SetBond(faction, bond => bond with { People = new(HasBegun: true, new(Trusted, RewardKind.Somebody, Amount.Of(12), Amount.Of(11)) { Star = Star.Of(2) }, []) }));
            Id<Find> id = game.Do(FactionsModule.LanesFill).OfType<UnitCame>().Single(came => came.Faction == faction).Find;
            found.Add(game.Now.Unopened().Single(find => find.Id == id));
            game.NextWeek();
        }
        return [.. found];
    }

    /// <summary>With so much favour every week, until it is told.</summary>
    private Seq<Fact> Until(Func<Seq<Fact>, bool> isTold, double favour)
    {
        for (int week = 0; week < 30; week++)
        {
            _game.Likes(Elves, favour);
            Seq<Fact> told = _game.Do(FactionsModule.LanesFill);
            if (isTold(told)) return told;
        }
        throw new InvalidOperationException("It never came.");
    }
}
