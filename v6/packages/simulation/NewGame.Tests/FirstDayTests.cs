using Misfits.Core;
using Misfits.Factions;
using Misfits.Fight;
using Misfits.Finds;
using Misfits.Fort;
using Misfits.Modules;
using Misfits.Prestige;
using Misfits.Quests;
using Misfits.Records;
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
    private static readonly Key<BuildingKind> Dormitory = new("dormitory"), WorkYard = new("work-yard"), WarRoom = new("war-room");
    private static readonly Key<Goal> Fame = new("introduction-to-fame");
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
        _game.Must(new OpenPlace(new(0, Spot.Ground)));
        _game.Must(Building(WorkYard));
    }

    /// <summary>The three places in the middle of the ground, and no more until the first Prestige (points 4676, 4677).</summary>
    [Fact]
    public void TheFortCantGrowInItsFirstWeek()
    {
        Spot left = new(0, Spot.Ground);
        Assert.Equal([new(1, Spot.Ground), new(2, Spot.Ground), new(3, Spot.Ground)], _game.Now.OpenPlaces());
        Assert.Equal("prestige/opens-at", _game.Refused(new OpenPlace(left)));
        Assert.Equal("prestige/opens-at", _game.Refused(new AddRoom(Dormitory, new(3, Spot.Ground))));
        Assert.Empty(_game.Now.BuildView().Openings);

        _game.Must(Building(WarRoom));
        _game.Must(new EndWeek());
        Assert.Contains(left, _game.Now.BuildView().Openings.Select(opening => opening.Where));
        Amount gold = _game.Held("gold");
        _game.Must(new OpenPlace(left));
        Assert.Equal(gold - Amount.Of(10), _game.Held("gold"));
        Assert.Equal(SignState.CanBuild, _game.Now.BuildView().Sign(Dormitory).State);
    }

    /// <summary>The second week has one goal about building, and it names the building somebody is good at (points 4697, 4698).</summary>
    [Fact]
    public void TheSecondWeekSaysWhatToBuildAndForWhom()
    {
        _game.Must(Building(WarRoom));
        _game.Must(new EndWeek());
        Assert.Contains(Fame, _game.Now.FollowedGoals());
        Assert.DoesNotContain(_game.Now.OpenGoals(), goal => goal.Key == new Key<Goal>("introduction-to-production"));
        GoalStepView builds = _game.Now.GoalView(Fame).Steps[1];
        BuildHintView hint = builds.Hint!;
        SkillView best = Worked(hint.Building, hint.Who)!;
        Assert.All(_game.Now.Def(Fame).Steps[1].When.OfType<SomeStand>().Single().Of, building => Assert.All(_game.Now.Roster(), one => Assert.True((Worked(building, one)?.Own ?? 0) <= best.Own)));
        Assert.Equal([hint.Building], _game.Now.BuildView().Families.SelectMany(family => family.Signs).Where(sign => sign.GoodFor is not null).Select(sign => sign.Building));

        _game.Must(new OpenPlace(new(0, Spot.Ground)));
        _game.Do(change => change.Pay(change.Now.Def(hint.Building).Build, Line.Of("new-game/founded")));
        _game.Must(Building(hint.Building));
        Assert.Null(_game.Now.GoalView(Fame).Steps[1].Hint);
        Assert.Null(_game.Now.BuildView().Sign(hint.Building).GoodFor);

        SkillView? Worked(Key<BuildingKind> building, PersonView who) => who.Skills.FirstOrDefault(own => _game.Now.Def(building).Jobs.Any(job => job.Skill == own.Skill));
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

    /// <summary>On the free place. None: on the gate, where nothing can come, and what else is in the way is said first.</summary>
    private Build Building(Key<BuildingKind> building) => new(building, _game.Now.PlacesFor(building).Append(new(2, Spot.Ground)).First());
}
