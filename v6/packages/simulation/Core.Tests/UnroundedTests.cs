using Xunit;

namespace Misfits.Core.Tests;

public sealed class UnroundedTests
{
    [Fact]
    public void OnlyTheEndIsRounded()
    {
        Unrounded third = Unrounded.Of(Amount.Of(1)).Times(1, 3);
        Assert.Equal(new Amount(33), third.ToAmount());
        Assert.Equal(new Amount(100), third.Times(3, 1).ToAmount());
        Assert.Equal(new Amount(734), (Unrounded.Of(Amount.Of(10)).Times(2, 3) * Share.Percent(110)).ToAmount() + new Amount(1));
    }

    [Theory]
    [InlineData(101, 110)]
    [InlineData(110, 110)]
    [InlineData(1, 10)]
    public void ABattleItemsGoodsAreRoundedUpToATenth(long hundredths, long gives)
    {
        Unrounded takes = Unrounded.Of(new Amount(hundredths));
        Assert.Equal(new(gives), takes.UpToTenth());
        Assert.Equal(new(gives == hundredths ? gives + 10 : gives), (takes + Unrounded.Dust).UpToTenth());
    }

    [Fact]
    public void ItIsDividedAndAdded()
    {
        Assert.Equal(Amount.Of(8), (Unrounded.Of(Amount.Of(12)) / Share.Percent(150)).ToAmount());
        Assert.Equal(Amount.Of(20), (Unrounded.Of(Amount.Of(12)) + Unrounded.Of(Amount.Of(8))).ToAmount());
    }

    [Fact]
    public void TwoOfThemAreMultipliedAndDivided()
    {
        Unrounded seven = Unrounded.Of(7), third = Unrounded.One / Unrounded.Of(3);
        Assert.Equal(new Amount(233), (seven * third).ToAmount());
        Assert.Equal(new Share(2_100_000), (seven / third).ToShare());
        Assert.Equal((Unrounded.Of(4), seven, third), (seven - Unrounded.Of(3), Unrounded.Most(seven, third), Unrounded.Least(seven, third)));
        Assert.True(third > Unrounded.Dust && Unrounded.One - third - third - third <= Unrounded.Dust);
        // Two fights' worth of the strongest foes, the largest numbers there are.
        Assert.Equal(Amount.Of(20_000), (Unrounded.Of(20_000) * Unrounded.Of(20_000) / Unrounded.Of(20_000)).ToAmount());
    }
}
