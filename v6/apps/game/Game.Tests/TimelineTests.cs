using Misfits.Game.Battle;
using Xunit;

namespace Misfits.Game.Tests;

public sealed class TimelineTests
{
    private readonly Timeline _time = new();
    private readonly List<string> _happened = [];

    /// <summary>However long a step is: whoever skips to the end skips nothing.</summary>
    [Theory]
    [InlineData(.1)]
    [InlineData(10)]
    public void EverythingHappensInOrderAndOnce(double step)
    {
        _time.At(2, () => _happened.Add("last"));
        _time.At(1, () =>
        {
            _happened.Add("first");
            _time.At(1.5, () => _happened.Add("between"));
        });
        _time.At(2, () => _happened.Add("after it"));
        for (double gone = 0; gone < 5; gone += step) _time.Pass(step);
        Assert.Equal(["first", "between", "last", "after it"], _happened);
        Assert.True(_time.IsOver);
    }

    [Fact]
    public void WhatTakesTimeEndsWhole()
    {
        List<float> shares = [];
        _time.Over(1, 1, shares.Add);
        _time.Pass(1.5);
        _time.Pass(0);
        Assert.Equal(.5f, shares[^1], .001f);
        _time.Pass(100);
        Assert.Equal((0, 1), (shares[0], shares[^1]));
        _time.Pass(1);
        Assert.Equal(1, shares.Count(share => share == 1));
    }
}
