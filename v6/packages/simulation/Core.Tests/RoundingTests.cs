using Xunit;

namespace Misfits.Core.Tests;

public sealed class RoundingTests
{
    [Theory]
    [InlineData(5, 2, 3)]
    [InlineData(-5, 2, -3)]
    [InlineData(4, 3, 1)]
    public void HalfGoesAwayFromZero(long a, long by, long gives) => Assert.Equal(gives, Rounding.Divide(a, by));
}
