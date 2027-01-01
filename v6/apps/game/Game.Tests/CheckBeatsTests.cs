using Misfits.Game.Playback.Checks;
using Xunit;

namespace Misfits.Game.Tests;

/// <summary>The spark of a check: what it shows is never other than what the rules have thrown (E-0794).</summary>
public sealed class CheckBeatsTests
{
    [Theory]
    [InlineData(.32f, .74f)]
    [InlineData(.32f, .3f)]
    [InlineData(.9f, .95f)]
    [InlineData(.9f, .6f)]
    [InlineData(0f, .5f)]
    public void OnlyTheThirdBlowDecides(float line, float ends)
    {
        Assert.Equal(0, CheckBeats.Spark(CheckBeats.Hits[0], line, ends));
        if (line > .1f) Assert.InRange(CheckBeats.Spark(CheckBeats.Last - .01, line, ends), 0, line);
        Assert.Equal(ends, CheckBeats.Spark(CheckBeats.All, line, ends), 3);
    }

    [Fact]
    public void EachBlowDrivesItOn()
    {
        float[] stands = [.. CheckBeats.Hits.Append(CheckBeats.All).Select(at => CheckBeats.Spark(at, .32f, .74f))];
        Assert.Equal(stands.Order(), stands);
    }
}
