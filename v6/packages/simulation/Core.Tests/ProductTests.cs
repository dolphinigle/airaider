using Xunit;

namespace Misfits.Core.Tests;

public sealed class ProductTests
{
    [Fact]
    public void OnlyTheEndIsRounded()
    {
        Product third = Product.Of(new(1_00)).Times(1, 3);
        Assert.Equal(new Amount(33), third.ToAmount());
        Assert.Equal(new Amount(100), third.Times(3, 1).ToAmount());
        Assert.Equal(new Amount(734), (Product.Of(Amount.Of(10)).Times(2, 3) * Share.Percent(110)).ToAmount() + new Amount(1));
    }

    [Fact]
    public void ItIsDividedAndAdded()
    {
        Assert.Equal(Amount.Of(8), (Product.Of(Amount.Of(12)) / Share.Percent(150)).ToAmount());
        Assert.Equal(Amount.Of(20), (Product.Of(Amount.Of(12)) + Product.Of(Amount.Of(8))).ToAmount());
    }
}
