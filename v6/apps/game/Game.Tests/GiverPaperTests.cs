using Misfits.Factions;
using Misfits.Game.Board;
using Misfits.Modules;
using Misfits.Testing;
using Xunit;

namespace Misfits.Game.Tests;

public sealed class GiverPaperTests
{
    /// <summary>A new faction needs a drawn paper for its notices.</summary>
    [Fact]
    public void EveryFactionHasItsPaper() =>
        Assert.Equal([], new TestGame(GameModules.All()).Now.Defs<Faction>().Select(faction => faction.Key.Name).Except(GiverPaper.Givers));
}
