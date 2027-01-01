using Misfits.Calendar;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Quests;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Xunit;
using static Misfits.Factions.Tests.Meeting;

namespace Misfits.Factions.Tests;

/// <summary>The quests factions bring and what they pay: Factions.md rules 14 to 21, 28.</summary>
public sealed class DealsTests
{
    private const int Rolls = 40_000;
    private static readonly Seq<FactionWork> Quest = [FactionWork.Quest], Goods = [FactionWork.Goods];
    private readonly TestGame _game = Met();

    [Theory]
    [InlineData(6.25, 0, "elven-woods", 12)]
    [InlineData(25, 50, "elven-woods", 200, "orc-horde", 45, "wolfkin-tribes", 12)]
    [InlineData(0, 0, "elven-woods", 9)]
    public void TheMoreLikeUsTheMoreAsk(double percent, double ofThose, params object[] likes)
    {
        for (int one = 0; one < likes.Length; one += 2) _game.Likes(new((string)likes[one]), (int)likes[one + 1]);
        Deal[] deals = Roll(4, Quest);
        Assert.InRange(100.0 * deals.Length / Rolls, percent - 0.8, percent + 0.8);
        if (ofThose > 0) Assert.InRange(100.0 * deals.Count(deal => deal.Faction == Elves) / deals.Length, ofThose - 2, ofThose + 2);
    }

    [Fact]
    public void AWarBringsWorkWhateverTheyThinkOfUs()
    {
        Id<Relation> war = _game.Between(Elves, Orcs, War);
        _game.Likes(Elves, -30);
        Deal[] deals = Roll(4, Quest);
        Assert.InRange(100.0 * deals.Length / Rolls, 11.7, 13.3);
        Assert.All(deals, deal => Assert.Equal(war, deal.Of));
        Assert.InRange(100.0 * deals.Count(deal => deal.Faction == Elves) / deals.Length, 47, 53);
        Assert.Empty(Roll(4, Goods));
    }

    [Fact]
    public void AnAllianceAsksOnlyThoseWhoLikeUs()
    {
        _game.Between(Elves, Orcs, Alliance);
        Assert.Empty(Roll(4, Quest));
        _game.Likes(Orcs, 10);
        // 6.25% as ever, and 12.5% for the alliance.
        Deal[] deals = Roll(4, Quest);
        Assert.InRange(100.0 * deals.Length / Rolls, 17.9, 19.6);
        Assert.All(deals, deal => Assert.Equal(Orcs, deal.Faction));
    }

    [Theory]
    [InlineData(null, 8, 0)]
    [InlineData("war", 12, -8)]
    [InlineData("military-alliance", 4, 4)]
    public void WhatItPays(string? relation, double them, double other)
    {
        if (relation is not null) _game.Between(Elves, Orcs, new(relation));
        Deal deal = _game.Now.WithPay(new(Elves), Amount.Of(400), Share.Percent(10));
        _game.Do(change => change.PayFavour(deal, Test));
        Assert.Equal((Company.Much(them), Company.Much(other)), (_game.Now.FavourOf(Elves), _game.Now.FavourOf(Orcs)));
    }

    [Fact]
    public void ItIsRoundedToATenth()
    {
        Assert.Equal(Company.Much(8.1), _game.Now.WithPay(new(Elves), Company.Much(403), Share.Percent(10)).Pays.Single().By);
        Assert.Equal(Company.Much(8.0), _game.Now.WithPay(new(Elves), Company.Much(402), Share.Percent(10)).Pays.Single().By);
    }

    [Fact]
    public void TheFirstBoardHasOneForSure()
    {
        _game.Likes(Orcs, 5);
        Quest quest = Assert.Single(_game.TheirsOn(_game.NextBoard()));
        Assert.Equal(Orcs, _game.Now.DealOf(quest.Id)!.Faction);
        Assert.Equal(_game.Now.Def(Orcs).Country, quest.Client!.Country);
        for (int week = 0; week < 10; week++) Assert.Empty(_game.TheirsOn(_game.NextBoard()));
    }

    [Fact]
    public void TheirEventBringsOne()
    {
        _game.NextBoard();
        _game.Do(change => change.GiveFirst(Elves, new(FirstKind.Quest)));
        Assert.Equal(Elves, _game.Now.DealOf(Assert.Single(_game.TheirsOn(_game.NextBoard())).Id)!.Faction);
        Assert.Empty(_game.TheirsOn(_game.NextBoard()));
    }

    [Fact]
    public void AllMayComeFromOneAndTheNightmareStays()
    {
        TestGame game = Company.With(new Key<BuildingKind>("war-room"), 4, new Key<UpgradeKind>("war-room/region-map"), new Key<UpgradeKind>("war-room/danger-map"), new Key<UpgradeKind>("war-room/nightmare-map"));
        game.Do(change => change.Place(Embassy, 1, change.Now.PlacesFor(Embassy)[0]));
        Id<Quest> nightmare;
        do nightmare = game.NextBoard().Single(quest => quest.Difficulty == Nightmare).Id;
        while (game.Now.DealOf(nightmare) is not null || game.Now.Quest(nightmare)!.LastWeek == game.Now.Week());
        game.Do(change => change.AllQuestsFrom(Elves));
        Seq<Quest> board = game.NextBoard();
        Assert.Equal((5, 4), (board.Count, game.TheirsOn(board).Count));
        Assert.All(game.TheirsOn(board), quest => Assert.Equal(Elves, game.Now.DealOf(quest.Id)!.Faction));
        Assert.Null(game.Now.DealOf(nightmare));
    }

    [Fact]
    public void WhatTheirQuestsAreLike()
    {
        Faction elves = _game.Now.Def(Elves);
        Quest[] all = ManyOf(Elves, 60);
        Assert.All(all, quest => Assert.NotEqual(elves.AsEnemies, _game.Now.EnemyOf(quest)));
        Quest[] odd = [.. all.Where(quest => quest.Odd is not null)];
        Assert.InRange(100.0 * odd.Length / all.Length, 20, 40);
        Assert.All(odd, quest =>
        {
            Assert.Equal((Share.Percent(60), quest.Odd!.People is null ? Share.Percent(375) : Share.Percent(400)), (quest.Odd.Damage, quest.Odd.Answered));
            Assert.True(quest.Odd.Skill is { } skill ? _game.Now.Def(skill).Group != SkillGroup.Combat : quest.Odd.People == elves.People);
        });
        Assert.InRange(100.0 * all.Count(quest => quest.Client!.Envoy == Gender.Man) / all.Length, 38, 62);
        // A curio takes only some skills, so theirs are asked for more often, but not five times.
        Assert.True(OfTheElves(all) > 1.4 * OfTheElves(ManyOf(Orcs, 60)));

        double OfTheElves(Quest[] quests)
        {
            Key<Skill>[] asked = [.. quests.Where(quest => quest.Odd is null).SelectMany(quest => quest.Rooms.OfType<CheckRoom>()).Select(room => room.Skill)];
            return (double)asked.Count(elves.Skills.Contains) / asked.Length;
        }
    }

    [Fact]
    public void InAWarTheOtherSideIsFought()
    {
        _game.Between(Elves, Orcs, War);
        Quest[] all = ManyOf(Elves, 5);
        Assert.All(all, quest => Assert.Equal(_game.Now.Def(Orcs).AsEnemies, _game.Now.EnemyOf(quest)));
    }

    [Fact]
    public void AWonOnePaysAndWhatLiesOnTheCountryBesides()
    {
        Quest quest = _game.TheirsOn(_game.NextBoard())[0];
        Deal deal = _game.Now.DealOf(quest.Id)!;
        Amount part = quest.Budget * Share.Percent(quest.Odd is null ? 10 : 30);
        Assert.InRange((deal.Pays.Single().By * 5 - part).Hundredths, -25, 25);
        foreach (Faction faction in _game.Now.Defs<Faction>()) _game.Likes(faction.Key, 0);
        Faction there = _game.Now.Defs<Faction>().Single(faction => faction.Country == _game.Now.Def(quest.Place).Country);
        _game.Wins(quest with { Conditions = [new(_game.Now.Defs<QuestCondition>()[0].Key, Amount.Of(21))] });
        Assert.Equal(Amount.Of(21) + (there.Key == deal.Faction ? deal.Pays[0].By : Amount.Zero), _game.Now.FavourOf(there.Key));
        Assert.Null(_game.Now.DealOf(quest.Id));
    }

    [Fact]
    public void ALostOneCostsNothing()
    {
        Quest quest = _game.TheirsOn(_game.NextBoard())[0];
        _game.Do(change => change.Tell(new QuestGone(quest, Ending.Lost)));
        Assert.All(_game.Now.Defs<Faction>(), faction => Assert.Equal(Amount.Zero, _game.Now.FavourOf(faction.Key)));
        Assert.Null(_game.Now.DealOf(quest.Id));
    }

    [Fact]
    public void AConflictsFirstWorkComesForSure()
    {
        _game.NextBoard();
        _game.NextWeek();
        Id<Relation> war = _game.Between(Elves, Orcs, War), cold = _game.Between(Wolfkin, Northerners, ColdWar);
        _game.Do(FactionsModule.WishQuests);
        _game.Do(QuestsModule.DealBoard);
        Assert.Contains(_game.TheirsOn(_game.Now.Board()), quest => _game.Now.DealOf(quest.Id)!.Of == war);
        // There is no office to bring the other's, so it came as one more quest.
        Quest besides = _game.Now.Board().Single(quest => quest.Origin == Origin.Outside);
        Assert.Equal((cold, Easy), (_game.Now.DealOf(besides.Id)!.Of!.Value, besides.Difficulty));
        Assert.Equal(2, _game.Now.DealOf(besides.Id)!.Pays.Count);
        Assert.True(_game.Now.Holds([new FactionsAreAtOdds()], Cast.Nobody));
        Key<Faction> theirs = _game.Now.DealOf(besides.Id)!.Faction;
        Assert.Equal(new SideTaken(theirs, cold), _game.Do(change => change.Tell(new QuestGone(besides, Ending.Won))).OfType<SideTaken>().Single());
    }

    [Theory]
    [InlineData("elf", "out/job-for-my-own-people")]
    [InlineData("orc", "out/job-for-my-peoples-enemies")]
    [InlineData("wolfkin", "out/taking-a-side-in-a-conflict")]
    public void WhoeverItTouchesSaysSoAsTheyLeave(string people, string says)
    {
        _game.NextBoard();
        Id<Relation> war = _game.Between(Elves, Orcs, War);
        _game.Do(change => change.Put(FactionState.Quests, change.AddCard(new(Origin.Outside, 1) { Difficulty = new("medium") }), new Deal(Elves) { Of = war }));
        Quest quest = _game.Now.Board()[^1];
        Id<Unit>[] squad = [.. Enumerable.Range(1, quest.Size).Select(place => ComesFrom(place == 2 ? people : "wolfkin"))];
        _game.Must(new PickQuest(quest.Id));
        foreach (Id<Unit> unit in squad) _game.Must(new PutInSquad(unit, quest.Size));
        _game.Do(QuestsModule.SquadLeaves);
        Seq<Spoken> said = _game.Now.TalkNow().SaidAt(SaidWhen.Leaving);
        Assert.Equal((squad[people == "wolfkin" ? 0 : 1], says), (said[0].Remark.By, said[0].Remark.Moment.Name));
        Assert.NotEqual(said[0].Remark.By, said[1].Remark.By);
    }

    /// <summary>A merc of that people who does come from its faction.</summary>
    private Id<Unit> ComesFrom(string people)
    {
        while (true)
        {
            Id<Unit> unit = _game.JoinsPlain(Standing.Merc, "melee", 5);
            _game.Becomes(unit, who => who with { People = new(people) });
            if (_game.Now.OriginOf(unit) is not null) return unit;
        }
    }

    /// <summary>All boards of so many weeks are theirs.</summary>
    private Quest[] ManyOf(Key<Faction> faction, int weeks) => [.. Enumerable.Range(0, weeks).SelectMany(_ =>
    {
        _game.Do(change => change.AllQuestsFrom(faction));
        return _game.NextBoard();
    })];

    private Deal[] Roll(int places, Seq<FactionWork> can)
    {
        Deal?[] all = [];
        Share atMost = _game.Now.The<FactionNumbers>().Deals.Quests;
        _game.Do(change => all = [.. Enumerable.Range(0, Rolls).Select(number => Deals.Roll(change.Now, change.Dice("test", number), atMost, places, can))]);
        return [.. all.OfType<Deal>()];
    }
}
