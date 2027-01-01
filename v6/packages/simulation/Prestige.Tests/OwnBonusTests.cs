using Misfits.Core;
using Misfits.Fight;
using Misfits.Fort;
using Misfits.Items;
using Misfits.Needs;
using Misfits.Quests;
using Misfits.Stock;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Misfits.Work;
using Xunit;
using static Misfits.Prestige.Tests.Earning;

namespace Misfits.Prestige.Tests;

public sealed class OwnBonusTests
{
    private static readonly Key<BuildingKind> Armory = new("armory"), Zoo = new("zoo");
    private readonly TestGame _game = Company.New(Armory, Library, Zoo);

    [Theory]
    [InlineData("guild-hall", Measure.Epithets, 4, 10, 12_000)]
    [InlineData("guild-hall", Measure.Epithets, 30, 10, 30_000)]
    [InlineData("colosseum", Measure.EnemiesBeaten, 100, 576, 5_208)]
    [InlineData("tournament-grounds", Measure.PlacesWon, 36, 360, 3_000)]
    [InlineData("museum", Measure.CuriosMet, 468, 4_680, 3_000)]
    [InlineData("garden", Measure.GoodsMade, 60, 121, 14_876)]
    [InlineData("salon", Measure.Blueprints, 9, 18, 15_000)]
    [InlineData("armory", Measure.TraitsMet, 12, 48, 7_500)]
    [InlineData("port", Measure.ItemsGained, 35, 105, 10_000)]
    public void EachBuildingCountsSomethingElse(string building, Measure counts, int have, int all, int share)
    {
        _game.Met(counts, have);
        Assert.Equal(new OwnBonus(counts, Amount.Of(have), Amount.Of(all), new(share)), _game.Now.OwnBonusOf(new(building)));
    }

    [Fact]
    public void TheLibraryCountsWhatIsInUseNow()
    {
        Assert.Equal(Share.None, _game.Now.OwnBonusOf(Library)!.Share);
        _game.Uses(637);
        Assert.Equal(new(3_001), _game.Now.OwnBonusOf(Library)!.Share); // 637 of 6,368
        Assert.Equal(Share.All + new Share(3_001), _game.Now.EffectivenessOf(Library).Total);
        Assert.Null(_game.Now.OwnBonusOf(Gate));
    }

    [Fact]
    public void TheZooCountsTheBetterSpiritsOfTheTwo()
    {
        Id<Unit> merc = _game.JoinsPlain(Standing.Merc, "survival", 10), thrall = _game.JoinsPlain(Standing.Thrall, "survival", 10);
        Assert.Equal(Share.None, _game.Now.OwnBonusOf(Zoo)!.Share);
        Amount morale = Becomes(merc, 100);
        Assert.Equal(new(Measure.MoraleOrTerror, morale, Amount.Of(173), (Unrounded.Of(Share.Percent(30)) * (Unrounded.Of(morale) / Unrounded.Of(Amount.Of(173)))).ToShare()), _game.Now.OwnBonusOf(Zoo));
        Amount terror = Becomes(thrall, 200);
        Assert.True(terror > morale);
        Assert.Equal((terror, Company.Much(177.22)), (_game.Now.OwnBonusOf(Zoo)!.Have, _game.Now.OwnBonusOf(Zoo)!.All));

        Amount Becomes(Id<Unit> unit, int mood)
        {
            _game.Do(change => change.GiveMood(unit, new("a-good-song"), Amount.Of(mood), 1));
            _game.Do(NeedsModule.SetSpirits);
            return _game.Now.SpiritsNow(unit).Points;
        }
    }

    [Fact]
    public void AConditionCanAskForABonusOfAnyBuildingThatStands()
    {
        _game.Met(Measure.TraitsMet, 24);
        _game.Met(Measure.Epithets, 10); // no Guild Hall stands
        Assert.Equal((true, false), (Holds(15), Holds(16)));

        bool Holds(int percent) => _game.Now.Holds([new OwnBonusAtLeast(Share.Percent(percent))], Cast.Nobody);
    }

    [Fact]
    public void EverythingIsCollectedTheFirstTime()
    {
        Place place = _game.Now.Defs<Place>().First(one => one.Curios.Any(curio => curio.Other is not null));
        Curio both = place.Curios.First(curio => curio.Other is not null);
        Quest quest = new(new(1), Origin.Ordinary, new("easy"), 1, 1, place.Key, new("sun"), 12, Amount.Zero, Amount.Zero, [], 1);
        Seq<Key<FoeClass>> classes = _game.Now.Def(place.Enemy).Classes.Keys.Take(2).ToSeq();

        Assert.Equal([$"PlacesWon {place.Key}"], Grew(new QuestWon(quest)));
        Assert.Empty(Grew(new QuestWon(quest)));
        Assert.Empty(Grew(new QuestWon(quest with { Origin = Origin.AtHome, Place = _game.Now.Defs<Place>().First(one => one != place).Key })));
        Assert.Equal([$"CuriosMet {place.Key}/{both.Key}"], Grew(new CurioMet(place.Key, both.Other!)));
        Assert.Empty(Grew(new CurioMet(place.Key, both.Key))); // the same one, with somebody of the other sex
        Assert.Empty(Grew(Fought(Outcome.WipedOut)));
        Assert.Equal(classes.Select(one => $"EnemiesBeaten {place.Enemy}/{one}"), Grew(Fought(Outcome.Won)));
        Assert.Equal(["GoodsMade bread"], Grew(new GoodFirstMade(new("bread"), 1)));
        Assert.Equal(2, _game.Now.HowManyOf(Measure.EnemiesBeaten));
        Assert.Equal(1, _game.Now.MetIn(Measure.GoodsMade, "bread"));

        FightEnded Fought(Outcome outcome) => new(quest.Id, 1, new([], classes.Select(one => new Foe(one, Rank.Normal, default, [], [], Amount.Zero, Amount.Zero, default)).ToSeq(), place.Enemy, quest.Difficulty, 1), new(outcome, default, [], []), []);
    }

    [Fact]
    public void AnItemCountsOnceForEachOfItsStars()
    {
        string[] Given(double stars, string skill) => [.. _game.Do(change => change.GiveItem(new(new("raise-skill"), Company.Stars(stars), new(skill)))).OfType<CollectionGrew>().Select(grew => grew.What)];
        Assert.Equal(["raise-skill/3★"], Given(3, "cooking"));
        Assert.Empty(Given(3, "lore"));
        Assert.Equal(["raise-skill/3½★"], Given(3.5, "cooking"));
    }

    [Fact]
    public void ATraitCountsOnceSomebodyWithItIsOneOfUs()
    {
        Id<Unit> captive = _game.Joins(Standing.Captive);
        int before = _game.Now.HowManyOf(Measure.TraitsMet);
        Assert.Equal(0, before);
        _game.IsOnly(captive, "handsome", "deceitful");
        _game.Do(change => change.ChangeStanding(captive, Standing.Thrall));
        Assert.Equal(2, _game.Now.HowManyOf(Measure.TraitsMet));
        _game.Do(change => change.Leave(captive, Departure.Dismissed));
        Assert.Equal(2, _game.Now.HowManyOf(Measure.TraitsMet));
    }

    private string[] Grew(Fact fact) => [.. _game.Do(change => change.Tell(fact)).OfType<CollectionGrew>().Select(grew => $"{grew.Collection} {grew.What}")];
}
