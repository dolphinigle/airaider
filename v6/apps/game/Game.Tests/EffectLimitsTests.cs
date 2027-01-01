using Misfits.Game.Effects;
using Xunit;

namespace Misfits.Game.Tests;

public class EffectLimitsTests
{
    [Fact]
    public void Half_halves_every_number_but_leaves_one_and_off_leaves_none()
    {
        try
        {
            EffectLimits.Amount = EffectAmount.Half;
            Assert.Equal((1_000, 7, 1), (EffectLimits.Most, EffectLimits.Of(13), EffectLimits.Of(1)));
            EffectLimits.Amount = EffectAmount.Off;
            Assert.Equal((0, 0), (EffectLimits.Most, EffectLimits.Of(13)));
        }
        finally { EffectLimits.Amount = EffectAmount.Full; }
        Assert.Equal(2_000, EffectLimits.Most);
    }
}
