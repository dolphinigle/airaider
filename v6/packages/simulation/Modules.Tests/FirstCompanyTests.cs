using Misfits.Core;
using Misfits.Fight;
using Misfits.Fort;
using Misfits.Quests;
using Misfits.Stock;
using Misfits.Testing;
using Misfits.Units;
using Misfits.Views;
using Misfits.Week;
using Xunit;

namespace Misfits.Modules.Tests;

/// <summary>What a new company has on its first day, and what it may do (D-1103 points 4403, 4406, 4408).</summary>
public sealed class FirstCompanyTests
{
    private static readonly Key<BuildingKind> WorkYard = new("work-yard"), WarRoom = new("war-room");
    private readonly TestGame _game = new(GameModules.All());

    public FirstCompanyTests() => _game.Must(new BeginCompany());

    [Fact]
    public void ItIsOnePersonWithADormitoryAndTheGate()
    {
        Assert.Single(_game.Now.Mercs());
        Assert.Equal(["dormitory", "gate"], _game.Now.Buildings().Select(building => building.Kind.Name).Order());
    }

    [Fact]
    public void InItsFirstWeekOnlyTheWarRoomCanBeBuilt()
    {
        Assert.Equal("fort/opens-next-week", _game.Refused(Building(WorkYard)));
        SignView[] signs = [.. _game.Now.BuildView().Families.SelectMany(family => family.Signs).Where(sign => sign.Tier is null)];
        Assert.Equal([WarRoom], signs.Where(sign => sign.State == SignState.CanBuild).Select(sign => sign.Building));
        Assert.All(signs.Where(sign => sign.Building != WarRoom), sign => Assert.Equal((SignState.Locked, "fort/opens-next-week"), (sign.State, sign.Opens?.Key)));

        _game.Must(Building(WarRoom));
        Assert.Equal("fort/opens-next-week", _game.Refused(Building(WorkYard)));
        _game.Must(new EndWeek());
        _game.Must(Building(WorkYard));
    }

    [Fact]
    public void WithBothItIsAsRichAsIfTheyHadStoodThere()
    {
        foreach (Key<BuildingKind> first in new[] { WarRoom, WorkYard }) _game.Do(change => change.Pay(change.Now.Def(first).Build, Line.Of("session/founded")));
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
