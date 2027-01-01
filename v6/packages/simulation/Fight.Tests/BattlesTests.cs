using Misfits.Core;
using Xunit;

namespace Misfits.Fight.Tests;

/// <summary>The course of a fight, by hand: Fight.md part 10.</summary>
public sealed class BattlesTests
{
    [Fact]
    public void AWholeSmallFight()
    {
        BattleRecord record = Fights.Fought([Fights.Ours(hit: 10, hp: 50, of: "melee")], [Fights.Theirs(hit: 6, hp: 40)], first: 1000);
        Assert.Equal(
        [
            "0.0 S1 50.00/50.00, F1 40.00/40.00",
            "1.0 F1: S1 -6.00", "1.4 S1: F1 -11.00", "3.0 F1: S1 -6.00", "3.4 S1: F1 -11.00", "5.0 F1: S1 -6.00", "5.4 S1: F1 -11.00", "7.0 F1: S1 -6.00", "7.4 S1: F1 -7.00", "7.4 F1 falls by S1",
        ], record.Told());
        Assert.Equal((Outcome.Won, Fights.Seconds(7.4)), (record.Outcome, record.Length));
        Assert.Equal(new CameOut(Amount.Of(26), IsDown: false, IsItemSpent: false, Dealt: Amount.Of(40), Taken: Amount.Of(24), Healed: Amount.Zero), Assert.Single(record.Squad));
    }

    [Fact]
    public void OursActFirstInAMoment() => Assert.Equal(["1.4 S1: F1 -10.00", "1.4 F1 falls by S1"], Fights.Fought([Fights.Ours(hp: 5)], [Fights.Theirs(hit: 10, hp: 10)], first: 1400).Told(1));

    [Fact]
    public void WhenAllOfOursAreDownItIsLost()
    {
        BattleRecord record = Fights.Fought([Fights.Ours(hp: 5)], [Fights.Theirs(hit: 10)]);
        Assert.Equal((Outcome.WipedOut, true), (record.Outcome, record.Squad[0].IsDown));
        Assert.Equal(["1.2 F1: S1 -5.00", "1.2 S1 falls by F1"], record.Told(1));
    }

    [Fact]
    public void WhoFellBeforeIsNotStruckAndDoesNothing()
    {
        BattleRecord record = Fights.Fought([Fights.Ours(hp: 0, most: 10), Fights.Ours()], [Fights.Theirs(hit: 10)]);
        Assert.Equal(["1.2 F1: S2 -10.00", "1.4 S2: F1 -100.00"], record.Told(1, 2));
        Assert.True(record.Squad[0].IsDown);
    }

    [Fact]
    public void CleaveOnTheLastOneIsSmall() => Assert.Equal("F1 -85.00", Fights.Fought([Fights.Ours(move: "cleave")], [Fights.Theirs()]).ActsOf(Fights.Squad1, 1));

    [Theory]
    [InlineData("melee", "F1 -110.00", "F1 -100.00", "F1 -90.00", "F1 -90.00")]
    [InlineData("ranged", "F1 -90.00", "F1 -100.00", "F1 -110.00", "F1 -110.00")]
    [InlineData("magic", "F1 -100.00", "F1 -100.00", "F1 -100.00", "F1 -100.00")]
    public void WhereSomebodyStandsCounts(string of, params string[] hits)
    {
        BattleRecord record = Fights.Fought([.. hits.Select(_ => Fights.Ours(of: of))], [Fights.Theirs()]);
        Assert.Equal(hits, hits.Select((_, number) => record.ActsOf($"S{number + 1}", 1)));
    }

    [Fact]
    public void WhenTheFrontFallsTheNextIsTheFront() =>
        Assert.Equal("F1 -100.00 | F1 -110.00", Fights.Fought([Fights.Ours(of: "melee", hp: 5), Fights.Ours(of: "melee")], [Fights.Theirs(hit: 10)], first: 1500).ActsOf(Fights.Squad2, 2));

    [Theory]
    [InlineData("elven-woods", "frost", "F1 -30.00")]
    [InlineData("elven-woods", "fire", "F1 -120.00")]
    [InlineData("fae", "physical", "F1 -120.00")]
    [InlineData("bandits", "fire", "F1 -60.00")]
    public void AKindIsWeakToOneDamageAndResistsAnother(string kind, string element, string does) =>
        Assert.Equal(does, Fights.Fought([Fights.Ours(hit: 60) with { Element = new(element) }], [Fights.Theirs()], kind: kind).ActsOf(Fights.Squad1, 1));

    [Fact]
    public void PoisonIsPaidInThreeWholeSeconds()
    {
        BattleRecord record = Fights.Fought([Fights.Ours(hit: 60, move: "dot", cooldown: 10_000)], [Fights.Theirs(cooldown: 60_000)], first: 30_000);
        Assert.Equal(["6.7 S1: F1 -36.00, F1 poisoned by 26.64 for 3", "7.0 F1 hurts 8.88 by S1", "8.0 F1 hurts 8.88 by S1", "9.0 F1 hurts 8.88 by S1"], record.Told(1, 12));
    }

    /// <summary>The second's damage is told once, by whoever did the most of it; whose poison took the last HP has felled them.</summary>
    [Fact]
    public void TheLastPoisonFells()
    {
        string[] told = TwoPoisons(hp: 82).Told(7, 7);
        Assert.Equal(["7.0 F1 hurts 10.00 by S1", "7.0 F1 falls by S2"], told);
    }

    [Fact]
    public void WhoRisesFeelsTheRestOfThePoison() =>
        Assert.Equal(["7.0 F1 hurts 5.00 by S1", "7.0 F1 rises with 77.00", "7.0 F1 hurts 8.88 by S2"], TwoPoisons(hp: 77, "undying").Told(7, 7));

    // Each strikes for 36, and has 8.88 a second more in them.
    private static BattleRecord TwoPoisons(double hp, params string[] mods) =>
        Fights.Fought([Fights.Ours(hit: 60, move: "dot", cooldown: 10_000), Fights.Ours(hit: 60, move: "dot", cooldown: 10_000)], [Fights.Theirs(hp: hp, cooldown: 60_000)], mods, first: 30_000);

    [Fact]
    public void WhoIsPushedAwayWaits()
    {
        // The foe would act at 1.5: 200 ms later is 1.7.
        BattleRecord record = Fights.Fought([Fights.Ours(move: "stun")], [Fights.Theirs(hit: 10)], first: 1500);
        Assert.Equal(["1.4 S1: F1 -90.50, F1 later by 0.2", "1.7 F1: S1 -10.00", "3.4 S1: F1 -90.50, F1 later by 0.2", "3.9 F1: S1 -10.00"], record.Told(1, 4));
    }

    [Fact]
    public void NobodyIsPushedFurtherThanAWholeCooldown() =>
        Assert.Equal("F1 -90.50, F1 later by 0.1", Fights.Fought([Fights.Ours(move: "stun")], [Fights.Theirs(cooldown: 1000)], first: 1300).ActsOf(Fights.Squad1, 1));

    [Fact]
    public void TheWeakHitSofterForAWhile()
    {
        BattleRecord record = Fights.Fought([Fights.Ours(move: "weaken", cooldown: 3000)], [Fights.Theirs(hit: 100, cooldown: 2500)], first: 2100);
        Assert.Equal("S1 -85.00 | S1 -85.00 | S1 -85.00", record.ActsOf(Fights.Foe1, 3));
        Assert.Equal("S1 -85.00 | S1 -100.00", Fights.Fought([Fights.Ours(mods: "weakening", cooldown: 3000)], [Fights.Theirs(hit: 100, cooldown: 2500)], first: 2100).ActsOf(Fights.Foe1, 2));
    }

    [Fact]
    public void TheMarkedAreHitHarderByEverybody() =>
        Assert.Equal("F1 -110.00", Fights.Fought([Fights.Ours(move: "mark"), Fights.Ours()], [Fights.Theirs()]).ActsOf(Fights.Squad2, 1));

    [Fact]
    public void TheNextHitIsBracedAgainstThenBlocked()
    {
        BattleRecord record = Fights.Fought([Fights.Ours(move: "brace", mods: "guarded")], [Fights.Theirs(hit: 100)], first: 1500);
        Assert.Equal("S1 -79.00 (blocked 11.00)", record.ActsOf(Fights.Foe1, 1));
        Assert.Equal("S1 -100.00", Fights.Fought([Fights.Ours(move: "brace", mods: "guarded")], [Fights.Theirs(), Fights.Theirs(hit: 100)], first: 1500).ActsOf(Fights.Foe2, 1));
    }

    [Fact]
    public void WhoBlockedForAFriendHelped()
    {
        BattleRecord record = Fights.Fought([Fights.Ours(), Fights.Ours(move: "ward")], [Fights.Theirs(hit: 15)], first: 1500);
        Assert.Equal("S1 -0.00 (blocked 15.00)", record.ActsOf(Fights.Foe1, 1));
        Assert.True(record.Squad[1].Healed >= Amount.Of(15));
    }

    [Fact]
    public void SpikesAreForTheFirstWhoStrikes()
    {
        BattleRecord record = Fights.Fought([Fights.Ours(move: "spikes")], [Fights.Theirs(hit: 10), Fights.Theirs(hit: 10)], first: 1500);
        Assert.Equal(["1.5 F1: S1 -10.00", "1.5 F1 -35.00 back by S1", "1.5 F2: S1 -10.00"], record.Told(1.5, 1.5));
    }

    [Fact]
    public void AFriendWhoseTurnIsAlmostThereActsAtOnce()
    {
        // The second would act at 1.6 and is called at 1.4: it can be no sooner than now, and now has passed.
        BattleRecord record = Fights.Fought([Fights.Ours(cooldown: 2300), Fights.Ours(move: "rally")], [Fights.Theirs()]);
        Assert.Equal(["1.4 S2: F1 -81.00, S1 sooner by 0.133", "1.5 S1: F1 -100.00"], record.Told(1.3, 1.6));
    }

    [Theory]
    [InlineData(Rank.Normal, 30.0, "S1 -190.00")]
    [InlineData(Rank.Boss, 40.0, "S1 -100.00")]
    public void AfterAWhileFoesHitHarder(Rank rank, double from, string atForty)
    {
        BattleRecord record = Fights.Fought([Fights.Ours(hit: 1, hp: 100_000)], [Fights.Theirs(hit: 100, hp: 100_000, rank: rank)], first: 20_000);
        Assert.Equal([$"{from:0.0} harder from now"], record.Told().Where(blow => blow.Contains("harder")));
        Assert.Equal($"40.0 F1: {atForty}", record.Told(40, 40)[^1]);
    }

    [Fact]
    public void AfterFourMinutesItIsLost()
    {
        BattleRecord record = Fights.Fought([Fights.Ours(hit: 1)], [Fights.Theirs(hp: 100_000)]);
        Assert.Equal((Outcome.Stalled, Time.OfSeconds(240), false), (record.Outcome, record.Length, record.Squad[0].IsDown));
    }

    [Fact]
    public void ACriticalHitDoesDouble()
    {
        BattleRecord record = Fights.Fought([Fights.Ours(move: "cleave") with { Critical = Share.All }], [Fights.Theirs(), Fights.Theirs()]);
        Assert.Equal("F1 -170.00, F2 -80.00", record.ActsOf(Fights.Squad1, 1));
        Assert.True(record.Blows.OfType<Acted>().First(act => act.By.Side == Side.Squad).IsCritical);
    }

    [Fact]
    public void OnAverageEveryHitIsALittleCriticalAndFoesBeginHalfway()
    {
        BattleRecord record = Fights.Game.Now.Fight(Fights.BoutOf([Fights.Ours(hit: 11) with { Critical = Share.Percent(5) }], [Fights.Theirs(hit: 5)]), Luck.Average);
        Assert.Equal(["0.7 F1: S1 -5.00", "1.4 S1: F1 -11.55"], record.Told(0.1, 1.5));
    }

    [Fact]
    public void ThrownLuckIsTheSameForTheSameFight()
    {
        Bout bout = Fights.BoutOf([Fights.Ours() with { Critical = Share.Percent(50) }], [Fights.Theirs(hit: 5), Fights.Theirs(hit: 5)]);
        Assert.Equal(Thrown(1), Thrown(1));
        Assert.NotEqual(Thrown(1), Thrown(2));
        Assert.Contains(Thrown(1).Blows.OfType<Acted>(), act => act.IsCritical);
        Assert.All(Enumerable.Range(0, 20), room => Assert.InRange(Thrown(room).Blows.OfType<Acted>().First(act => act.By.Side == Side.Foes).At.Milliseconds, 1, 1400));

        BattleRecord Thrown(int room)
        {
            BattleRecord? record = null;
            Fights.Game.Copy().Do(change => record = change.Now.Fight(bout, Luck.Thrown(change.Dice, quest: 3, room)));
            return record!;
        }
    }

    [Fact]
    public void SomebodysOwnFactorsCountForAllTheyDo()
    {
        Factor friend = new(Line.Of("test/friend"), Share.Percent(110));
        Assert.Equal("F1 -90.20, S1 blocks 22.00", Fights.Fought([Fights.Ours(move: "guard") with { Factors = [friend] }], [Fights.Theirs()]).ActsOf(Fights.Squad1, 1));
    }

    [Fact]
    public void ForceIsForEyeAndEar()
    {
        BattleRecord record = Fights.Fought([Fights.Ours(hit: 149), Fights.Ours(hit: 150, cooldown: 2100), Fights.Ours(hit: 600, cooldown: 2200), Fights.Ours(hit: 1000, cooldown: 2300)], [Fights.Theirs(), Fights.Theirs()]);
        Assert.Equal([Force.Small, Force.Medium, Force.Big, Force.Medium], record.Blows.OfType<Acted>().Where(act => act.By.Side == Side.Squad).Take(4).Select(act => act.Struck[0].Force));
        Assert.Equal(Force.Big, record.Blows.OfType<Acted>().Last().Struck[0].Force);
    }
}
