using Xunit;

namespace Misfits.Core.Tests;

public sealed class DiceTests
{
    private const int Sides = 1_000_000;

    [Fact]
    public void TheSameQuestionThrowsTheSame() => Assert.Equal(Throw(7, "raid", 3, 1), Throw(7, "raid", 3, 1));

    [Fact]
    public void AnotherSeedPurposeSubjectOrCountThrowsAnother()
    {
        int[] thrown = [Throw(7, "raid", 3, 1), Throw(8, "raid", 3, 1), Throw(7, "loot", 3, 1), Throw(7, "raid", 4, 1), Throw(7, "raid", 3, 2), Throw(7, "raid", 1, 3), Throw(7, "raid", 3)];
        Assert.Equal(thrown.Length, thrown.Distinct().Count());
    }

    [Fact]
    public void DiceHandedToSomebodyGoOnFromThere()
    {
        Dice dice = new(7, "raid", [3, 1]);
        Assert.NotEqual(dice.Below(Sides), dice.Below(Sides));
    }

    [Fact]
    public void TheseThrowsNeverChange()
    {
        // Written down on 1 January 2027. If this fails, every recorded game would play another way.
        Dice dice = new(7, "raid", [3, 1]);
        Assert.Equal([948526, 759170, 3], new[] { dice.Below(Sides), dice.Below(Sides), dice.Below(6) });
    }

    [Fact]
    public void EverySideComesAsOften()
    {
        Dice dice = new(1, "fair", []);
        int[] sides = new int[6];
        for (int i = 0; i < 60_000; i++) sides[dice.Below(6)]++;
        Assert.All(sides, often => Assert.InRange(often, 9_600, 10_400));
    }

    [Fact]
    public void NeighboursHaveNothingInCommon()
    {
        int sixes = 0;
        for (int subject = 0; subject < 60_000; subject++) sixes += new Dice(1, "fair", [subject, 1]).Below(6) == 5 ? 1 : 0;
        Assert.InRange(sixes, 9_600, 10_400);
    }

    [Theory]
    [InlineData(0, 0)]
    [InlineData(100_000, 1000)]
    public void NoChanceNeverComesAndAFullOneAlways(long parts, int often)
    {
        Dice dice = new(1, "chance", []);
        Assert.Equal(often, Enumerable.Range(0, 1000).Count(_ => dice.Chance(new(parts))));
    }

    [Fact]
    public void ByWeightEachComesAsOftenAsItsWeightSays()
    {
        Dice dice = new(1, "weights", []);
        int[] often = new int[4];
        for (int i = 0; i < 10_000; i++) often[dice.Pick([0, 1, 2, 3], number => number)]++;
        Assert.Equal(0, often[0]);
        Assert.InRange(often[1], 1_550, 1_780);
        Assert.InRange(often[3], 4_850, 5_150);
    }

    [Fact]
    public void ShuffledEachStandsAnywhereAsOften()
    {
        Dice dice = new(1, "shuffle", []);
        int[] first = new int[4];
        for (int i = 0; i < 10_000; i++)
        {
            Seq<int> mixed = dice.Shuffle([0, 1, 2, 3]);
            Assert.Equal([0, 1, 2, 3], mixed.Order());
            first[mixed[0]]++;
        }
        Assert.All(first, often => Assert.InRange(often, 2_350, 2_650));
    }

    private static int Throw(ulong seed, string purpose, params long[] about) => new Dice(seed, purpose, about).Below(Sides);
}
