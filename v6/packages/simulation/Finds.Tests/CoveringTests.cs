using System.Collections.Immutable;
using Misfits.Core;
using Misfits.Items;
using Misfits.Relics;
using Misfits.Stock;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Xunit;

namespace Misfits.Finds.Tests;

/// <summary>Who and what lies under a cover: Finds.md rules 12, 16 to 20, 24, 28.</summary>
public sealed class CoveringTests
{
    private static readonly Key<Strength> Sure = new("guaranteed");
    private readonly TestGame _game = Looting.FortWith("prison");

    [Fact]
    public void SomebodySurelyHasASkillOfTheirStars()
    {
        foreach (Find find in _game.Come(150, new(FindKind.Recruit, Star.Of(4))))
        {
            SkillLean lean = Assert.IsType<SkillLean>(Assert.Single(find.Leans));
            Assert.Equal((Sure, Star.Of(4)), (lean.Strength, lean.AtLeast));
            Assert.True(_game.Now.SkillsOf(find.Unit!.Value)[lean.Skill].Star >= Star.Of(4));
            Assert.Equal(Standing.Unmet, _game.Now.Unit(find.Unit!.Value).Standing);
        }
    }

    [Fact]
    public void WithOneStarNothingIsPromised() => Assert.All(_game.Come(30, new(FindKind.Recruit, Star.Lowest)), find => Assert.Empty(find.Leans));

    [Fact]
    public void OneOfTheGreatestOfTheElvesJoinsUs()
    {
        Find find = _game.Comes(new(FindKind.Recruit, Star.Of(5)) { Leans = [new PeopleLean(Sure, new("elf"))] });
        Unit who = _game.Now.Unit(find.Unit!.Value);
        Assert.Equal((new Key<People>("elf"), Star.Of(5)), (who.People, _game.Now.StarOf(who.Id)));
        Assert.IsType<SkillLean>(find.Leans[0]); // skills stand first on the card
    }

    [Fact]
    public void TheLadderPromisesMore()
    {
        Find[] finds = _game.Come(600, new(FindKind.Recruit, Star.Of(5)) { HasMoreLeans = true });
        // 45, 40 and 15 of a hundred have two, three and four more, less what is about the same thing.
        Assert.InRange(finds.Average(find => find.Leans.Count), 2.9, 3.7);
        foreach (Find find in finds)
        {
            Assert.True(find.Leans.OfType<SkillLean>().Count(lean => _game.Now.Def(lean.Skill).Group == SkillGroup.Combat) <= 1);
            Assert.Equal(find.Leans.OfType<SkillLean>().Count(), find.Leans.OfType<SkillLean>().Select(lean => lean.Skill).Distinct().Count());
            Assert.True(find.Leans.OfType<PeopleLean>().Count() <= 1 && find.Leans.OfType<GenderLean>().Count() <= 1);
        }
        Lean[] more = [.. finds.SelectMany(find => find.Leans.Where(lean => lean is not SkillLean { Strength.Name: "guaranteed", AtLeast.Halves: 10 }))];
        Assert.InRange(more.Count(lean => lean is SkillLean) / (double)more.Length, 0.5, 0.65);
        Assert.Contains(more, lean => lean is TraitLean);
    }

    [Fact]
    public void WhereWeWereThereNoStoryTellsHow()
    {
        Assert.False(StoryEnds(new Source(Line.Of("test/from"), WeWereThere: true)));
        Assert.True(StoryEnds(new Source(Line.Of("test/from"), WeWereThere: false)));

        bool StoryEnds(Source from) => _game.Now.Unit(_game.Comes(new(FindKind.Captive, Star.Of(2)), from).Unit!.Value).HasStoryEnd;
    }

    [Theory]
    [InlineData(FindKind.Recruit, 3, 55)]
    [InlineData(FindKind.Captive, 1, 10)]
    [InlineData(FindKind.Relic, 3, 27)] // what an easy quest of level 3 brings beside its gold: 89 x 0.3
    [InlineData(FindKind.Chest, 3, 277)]
    public void WhatAFindIsWorth(FindKind kind, int star, int gold) => Assert.Equal(Amount.Of(gold), _game.Now.ValueOf(_game.Comes(new(kind, Star.Of(star)) { Level = 3 })));

    [Fact]
    public void ARelicIsMadeOfItsWorth()
    {
        Find find = _game.Comes(new(FindKind.Relic, Star.Of(3)) { Worth = Amount.Of(400) });
        Relic relic = _game.Now.Relic(find.Relic!.Value);
        Assert.Equal((Star.Of(3), Amount.Of(400), false), (relic.Star, relic.Value, relic.IsOpened));
        Assert.Empty(_game.Now.Relics());
    }

    [Fact]
    public void AChestOfAnEasyQuestHoldsNothingRare()
    {
        Find[] chests = _game.Come(400, new(FindKind.Chest, Star.Of(2)) { Worth = Amount.Of(200), Level = 8, WonAt = new("easy") });
        Rarity uncommon = _game.Now.Def(new Key<Rarity>("uncommon-plus"));
        Assert.All(chests.SelectMany(chest => chest.Inside).Where(loot => loot.Rarity is not null), loot => Assert.True(_game.Now.Def(loot.Rarity!.Value).Order <= uncommon.Order));
        // Half of its draws are gold and nothing else.
        Assert.InRange(chests.Count(chest => chest.Inside is [HoldingLoot { Rarity: null }] && Within(chest).Length == 0), 150, 250);
        Assert.Equal([0, 1, 2], chests.Select(chest => chest.Picture).Distinct().Order());
    }

    [Fact]
    public void AChestFromNowhereGoesByItsStars()
    {
        Find[] chests = _game.Come(600, new(FindKind.Chest, Star.Of(5)) { Worth = Amount.Of(2700), Level = 18 });
        // No draw is just gold, and none holds a chest.
        Assert.DoesNotContain(chests, chest => chest.Inside is [HoldingLoot { Rarity: null }] && Within(chest).Length == 0);
        Assert.DoesNotContain(chests.SelectMany(Within), find => find.Kind == FindKind.Chest);
        // Legendary and rarer: 18 of a hundred first draws.
        int great = chests.Count(chest => chest.Inside.Any(loot => loot is ItemLoot { Rarity.Name: var rarity } && (rarity.StartsWith("legendary") || rarity.StartsWith("mythic"))) || Within(chest).Any(find => find is { Kind: FindKind.Relic, Star.Halves: 10 }));
        Assert.InRange(great / 600.0, 0.1, 0.3);
    }

    [Fact]
    public void NobodyKnowsWhatLiesInAChest()
    {
        while (_game.Now.Of(FindState.Unopened.Table).Values.All(find => find.Within is null)) _game.Comes(new(FindKind.Chest, Star.Of(3)) { Level = 9 });
        Assert.All(_game.Now.Unopened(), find => Assert.Equal((FindKind.Chest, null), (find.Kind, find.Within)));
    }

    [Fact]
    public void TheBestLiesFirst()
    {
        _game.Comes(new(FindKind.Chest, Star.Of(2)));
        _game.Comes(new(FindKind.Relic, Star.Of(4)));
        _game.Comes(new(FindKind.Recruit, Star.Of(2)));
        _game.Comes(new(FindKind.Recruit, Star.Of(4)));
        Assert.Equal([(FindKind.Recruit, 4), (FindKind.Relic, 4), (FindKind.Recruit, 2), (FindKind.Chest, 2)], _game.Now.Unopened().Select(find => (find.Kind, find.Star.Whole)));
    }

    [Fact]
    public void AForecastSaysThatAChestComesAndNoMore()
    {
        Step gift = new("a gift", change => change.AddCovered(new(FindKind.Chest, Star.Of(3)), Looting.Gift));
        (Find seen, int within) = _game.Now.If([gift], after => (after.Now.Unopened().Single(), after.Now.Of(FindState.Unopened.Table).Count));
        Assert.Equal((FindKind.Chest, 1, 0), (seen.Kind, within, seen.Inside.Count));
        _game.Do(gift);
        Assert.NotEqual(0, _game.Now.Unopened().Single().Inside.Count + Within(_game.Now.Unopened().Single()).Length);
    }

    [Fact]
    public void TheFirstOfAllIsToldOnce()
    {
        Assert.Contains(new FirstFind(), _game.Do(change => change.AddCovered(new(FindKind.Relic, Star.Of(2)), Looting.Gift)));
        Seq<Fact> second = _game.Do(change => change.AddCovered(new(FindKind.Relic, Star.Lowest), Looting.Gift));
        Assert.DoesNotContain(new FirstFind(), second);
        Assert.False(Assert.IsType<FindCame>(second.Single(fact => fact is FindCame)).IsRare); // from two stars on
    }

    [Fact]
    public void LootIsHandedOver()
    {
        Item item = new(new("new-attack"));
        Seq<Loot> loot = [new HoldingLoot(Holdings.Gold, Amount.Of(12), null), new HoldingLoot(new("bread"), Amount.Of(3), new("common")), new ItemLoot(item, new("epic")), new CoveredLoot(new(FindKind.Captive, Star.Of(2)), new("uncommon-plus"))];
        Amount gold = _game.Held("gold"), bread = _game.Held("bread");
        Seq<Fact> told = _game.Do(change => change.GiveLoot(loot, Looting.Gift));
        Assert.Equal((gold + Amount.Of(12), bread + Amount.Of(3), 1, 1), (_game.Held("gold"), _game.Held("bread"), _game.Now.CountOf(item), _game.Now.Unopened().Count));
        Assert.Contains(new LootGiven(loot, Looting.Gift), told);
    }

    [Fact]
    public void AnEffectOfContentIsOfTheWorldsLevel()
    {
        _game.Do(change => change.Do([new AddCovered(FindKind.Relic, Star.Of(2), WeWereThere: true)], Cast.Nobody, Line.Of("test/from")));
        Assert.Equal((1, Amount.Of(7)), (_game.Now.WorldLevel(), _game.Now.Unopened().Single().Worth));
    }

    [Fact]
    public void EverythingIsSaved()
    {
        _game.Come(6, new(FindKind.Chest, Star.Of(4)) { Level = 12 });
        _game.Comes(new(FindKind.Recruit, Star.Of(3)) { HasMoreLeans = true });
        ImmutableSortedDictionary<Id<Find>, Find> before = _game.Now.Of(FindState.Unopened.Table);
        _game.SaveAndLoad();
        Assert.Equal(before, _game.Now.Of(FindState.Unopened.Table));
    }

    private Find[] Within(Find chest) => [.. _game.Now.Of(FindState.Unopened.Table).Values.Where(find => find.Within == chest.Id)];
}
