using Misfits.Core;
using Misfits.Quests;
using Xunit;

namespace Misfits.Views.Tests;

/// <summary>How steps sound in a room: by its ground, its cover and the weather.</summary>
public sealed class GroundsTests
{
    [Theory]
    [InlineData("step-stone", Cover.Outdoors, "snowfall", "step-snow")]
    [InlineData("step-water", Cover.Outdoors, "blizzard", "step-water")]
    [InlineData("step-stone", Cover.Indoors, "snowfall", "step-stone")]
    [InlineData("step-dirt", Cover.Outdoors, "rain", "step-mud")]
    [InlineData("step-grass", Cover.Outdoors, "rain", "step-grass")]
    [InlineData(null, Cover.Outdoors, "snowfall", null)]
    public void SnowLiesInTheOpenAndRainMakesMud(string? own, Cover cover, string weather, string? sounds) =>
        Assert.Equal(sounds, new Room("r1", cover, []) { Step = own }.StepIn(new Key<Weather>(weather)));
}
