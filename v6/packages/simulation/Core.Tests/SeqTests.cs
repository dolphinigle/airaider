using Xunit;

namespace Misfits.Core.Tests;

public sealed class SeqTests
{
    [Fact]
    public void TwoListsWithTheSameRowsAreEqual()
    {
        Seq<string> one = ["a", "b"], other = new[] { "a", "b" }.ToSeq();
        Assert.True(one.Equals(other));
        Assert.Equal(one.GetHashCode(), other.GetHashCode());
        Assert.False(one.Equals((Seq<string>)["b", "a"]));
        Assert.True(new Holder(1, one).Equals(new Holder(1, other)));
    }

    [Fact]
    public void ChangingWhatItWasMadeFromChangesNothing()
    {
        string[] source = ["a"];
        Seq<string> made = source.ToSeq();
        source[0] = "b";
        Assert.Equal("a", made[0]);
    }

    private sealed record Holder(int Number, Seq<string> Names);
}
