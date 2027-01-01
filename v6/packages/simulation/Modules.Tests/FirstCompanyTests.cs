using Misfits.Core;
using Misfits.Fort;
using Misfits.Quests;
using Misfits.Stock;
using Misfits.Testing;
using Xunit;

namespace Misfits.Modules.Tests;

/// <summary>What a new company has on its first day (D-1103 point 4406).</summary>
public sealed class FirstCompanyTests
{
    private static readonly Key<BuildingKind> WorkYard = new("work-yard"), WarRoom = new("war-room");
    private readonly TestGame _game = new(GameModules.All());

    public FirstCompanyTests() => _game.Must(new BeginCompany());

    [Fact]
    public void ItHasItsDormitoryAndTheGateAndNothingElse() =>
        Assert.Equal(["dormitory", "gate"], _game.Now.Buildings().Select(building => building.Kind.Name).Order());

    [Fact]
    public void ItBuildsAWorkYardAndAWarRoomAndIsAsRichAsIfBothHadStoodThere()
    {
        foreach (Key<BuildingKind> first in new[] { WorkYard, WarRoom }) _game.Must(new Build(first, _game.Now.PlacesFor(first)[0]));
        Assert.Equal((Amount.Of(200), Amount.Of(30)), (_game.Now.Held(Holdings.Gold), _game.Now.Held(Holdings.Of(new Key<Good>("wood")))));
    }

    [Fact]
    public void NoQuestIsPickedBeforeThereIsAWarRoom()
    {
        PickQuest first = new(_game.Now.Board()[0].Id);
        Assert.Equal("quests/no-board", _game.Refused(first));
        _game.Must(new Build(WarRoom, _game.Now.PlacesFor(WarRoom)[0]));
        _game.Must(first);
    }
}
