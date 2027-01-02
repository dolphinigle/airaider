using Misfits.Core;
using Misfits.Factions;
using Misfits.Fight;
using Misfits.Finds;
using Misfits.Fort;
using Misfits.Modules;
using Misfits.Prestige;
using Misfits.Quests;
using Misfits.Stock;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Misfits.Views;
using Misfits.Week;
using Xunit;

namespace Misfits.NewGame.Tests;

/// <summary>What a new company has on its first day, and what it may do (D-1103 points 4403, 4406, 4408).</summary>
public sealed class FirstDayTests
{
    private static readonly Key<BuildingKind> WorkYard = new("work-yard"), WarRoom = new("war-room");
    private readonly TestGame _game = new(GameModules.All());

    public FirstDayTests() => _game.Founds();

    [Fact]
    public void ItIsOnePersonWithADormitoryAndTheGate()
    {
        Assert.Single(_game.Now.Mercs());
        Assert.Equal(["dormitory", "gate"], _game.Now.Buildings().Select(building => building.Kind.Name).Order());
    }

    [Fact]
    public void InItsFirstWeekOnlyTheWarRoomCanBeBuilt()
    {
        Assert.Equal("prestige/opens-at", _game.Refused(Building(WorkYard)));
        SignView[] signs = [.. _game.Now.BuildView().Families.SelectMany(family => family.Signs).Where(sign => sign.Tier is null)];
        Assert.Equal([WarRoom], signs.Where(sign => sign.State == SignState.CanBuild).Select(sign => sign.Building));
        // The Build menu has one tab, and in it one building to choose (points 4676, 4678).
        Assert.Equal([WarRoom], _game.Now.BuildView().Families.Where(family => family.IsOnShelf).SelectMany(family => family.OnShelf).Select(sign => sign.Building));
        Assert.All(signs.Where(sign => sign.Building != WarRoom), sign => Assert.Equal(SignState.Locked, sign.State));
        // What needs another building says that, and that other one says when it opens.
        Assert.All(signs.Where(sign => sign.Opens is null && sign.Building != WarRoom), sign => Assert.NotEmpty(sign.First));

        _game.Must(Building(WarRoom));
        Assert.Equal("prestige/opens-at", _game.Refused(Building(WorkYard)));
        _game.Must(new EndWeek());
        _game.Must(Building(WorkYard));
    }

    /// <summary>The gate alone brings the first tier, its event a worker for a Prestige building and a fighter, and with them Farm, Work Yard and the Prestige buildings open (points 4410, 4417).</summary>
    [Fact]
    public void ItsFirstWeekEndsAtTheFirstTierWithTwoRecruits()
    {
        Assert.Equal((0, Amount.Zero), (_game.Now.TierNow().Order, _game.Now.Held(Holdings.Prestige)));
        _game.Must(Building(WarRoom));
        _game.Must(new EndWeek());

        Assert.Equal((1, Amount.Of(10)), (_game.Now.TierNow().Order, _game.Now.Held(Holdings.Prestige)));
        Assert.Empty(_game.Now.TiersWaiting());
        Find[] two = [.. _game.Now.Unopened().Where(find => find.Kind == FindKind.Recruit && find.Star == Star.Of(2)).TakeLast(2)];
        Assert.Equal([Gender.Man, Gender.Woman], two.Select(find => find.Leans.OfType<GenderLean>().Single().Gender));
        Assert.Equal([false, true], two.Select(find => _game.Now.Def(find.Leans.OfType<SkillLean>().First().Skill).Group == SkillGroup.Combat));
        Assert.All(two, find => Assert.Equal(_game.Now.Def(_game.Now.FactionAtHome()!.Value).People, find.Leans.OfType<PeopleLean>().Single().People));
        Assert.Equal(["farm", "work-yard", "library"], new[] { "farm", "work-yard", "library" }.Where(one => _game.Now.ClosedUntil(new(one)) is null));
        Assert.Equal("prestige/opens-at", _game.Refused(Building(new("mess-hall"))));
    }

    [Fact]
    public void WithBothItIsAsRichAsIfTheyHadStoodThere()
    {
        foreach (Key<BuildingKind> first in new[] { WarRoom, WorkYard }) _game.Do(change => change.Pay(change.Now.Def(first).Build, Line.Of("new-game/founded")));
        Assert.Equal((Amount.Of(200), Amount.Of(30)), (_game.Now.Held(Holdings.Gold), _game.Now.Held(Holdings.Of(new Key<Good>("wood")))));
    }

    [Fact]
    public void NoQuestIsPickedBeforeThereIsAWarRoom()
    {
        PickQuest first = new(_game.Now.Board()[0].Id);
        Assert.Equal("quests/no-board", _game.Refused(first));
        _game.Must(Building(WarRoom));
        _game.Must(first);
    }

    [Fact]
    public void OnTheFirstBoardEveryFoeIsWeakenedAndOnTheNextNone()
    {
        Assert.All(_game.Now.Board(), quest => Assert.Equal((1, [new Key<FoeMod>("weakened")]), (quest.Level, quest.Mods)));
        _game.Must(Building(WarRoom));
        _game.Must(new EndWeek());
        Assert.NotEmpty(_game.Now.Board());
        Assert.All(_game.Now.Board(), quest => Assert.Empty(quest.Mods));
    }

    private Build Building(Key<BuildingKind> building) => new(building, _game.Now.PlacesFor(building)[0]);
}
