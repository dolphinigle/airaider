using System.Numerics;
using Xunit;

namespace Misfits.Core.Tests;

public sealed class NumbersTests
{
    [Theory]
    [InlineData(5, 2, 3)]
    [InlineData(-5, 2, -3)]
    [InlineData(4, 3, 1)]
    [InlineData(5, 3, 2)]
    [InlineData(-4, 3, -1)]
    [InlineData(0, 7, 0)]
    public void HalfIsRoundedAwayFromZero(long a, long by, long gives) => Assert.Equal(gives, Rounding.Divide(a, by));

    [Fact]
    public void ANumberTooLargeIsAnErrorAndNotAnotherNumber() => Assert.Throws<OverflowException>(() => Rounding.Divide(Int128.MaxValue, 1));

    [Theory]
    [InlineData(199, 1, 100)]
    [InlineData(200, 1, 200)]
    [InlineData(-1, 1, -100)]
    [InlineData(599, 3, 100)] // 1.9967: rounded twice it would be 2
    public void WhatSpoilsIsRoundedDownToAWhole(long hundredths, long by, long gives) => Assert.Equal(new(gives), Rounding.DownToWhole(hundredths, by));

    [Theory]
    [InlineData(101, 110)]
    [InlineData(110, 110)]
    [InlineData(1, 10)]
    public void ABattleItemsGoodsAreRoundedUpToATenth(long hundredths, long gives) => Assert.Equal(new(gives), Rounding.UpToTenth(new(hundredths)));

    [Fact]
    public void AShareOfAnAmountIsRoundedOnce()
    {
        Assert.Equal(new(309), Amount.Of(3) * new Share(103_000));
        Assert.Equal("-0.05", new Amount(-5).ToString());
        Assert.Equal("14.860%", new Share(14_860).ToString());
    }

    [Theory]
    [InlineData(50_000, 200_000, 25_000)]
    [InlineData(25_000, 50_000, 50_000)]
    [InlineData(100_000, 1_186_000, 100_000)]
    [InlineData(0, 100_000, 0)]
    [InlineData(37_000, 0, 100_000)]
    [InlineData(1, 1_000_000, 0)]
    public void APowerThatIsKnown(long share, long exponent, long gives) => Assert.Equal(new(gives), Power.Of(new(share), new(exponent)));

    [Fact]
    public void WholePowersAreExact()
    {
        for (int share = 1; share < Share.Whole; share += 997)
            for (int exponent = 1; exponent <= 12; exponent++)
            {
                BigInteger above = BigInteger.Pow(share, exponent) * Share.Whole, below = BigInteger.Pow(Share.Whole, exponent);
                Assert.Equal((long)((2 * above + below) / (2 * below)), Power.Of(new(share), Share.All * exponent).Parts);
            }
    }

    [Fact]
    public void BrokenPowersAgreeWithTheLibrarys()
    {
        for (int share = 1; share < Share.Whole; share += 499)
            Assert.InRange(Power.Of(new(share), new(1_186_000)).Parts - Math.Pow(share / 1e5, 11.86) * 1e5, -0.501, 0.501);
    }
}
