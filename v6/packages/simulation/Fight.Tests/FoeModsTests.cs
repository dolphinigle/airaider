using Misfits.Core;
using Misfits.Items;
using Xunit;

namespace Misfits.Fight.Tests;

/// <summary>What lies on every foe of a quest, and the battle item that answers it. Ours hits for 100 every 2 s and does 50 a second; the foe hits for 40.</summary>
public sealed class FoeModsTests
{
    /// <summary>The first two acts of ours with the mod, then with the item too.</summary>
    [Theory]
    [InlineData("ethereal", "melee", "F1 -55.00 | F1 -55.00", "soulbane-coating", "F1 -137.50 | F1 -137.50")]
    [InlineData("ethereal", "ranged", "F1 -45.00 | F1 -45.00", null, null)]
    [InlineData("ethereal", "magic", "F1 -100.00 | F1 -100.00", null, null)]
    [InlineData("ironclad", "melee", "F1 -55.00 | F1 -55.00", "melting-coating", "F1 -148.50 | F1 -148.50")]
    [InlineData("frenzied", "magic", "F1 -100.00 | F1 -100.00", "chilling-elixir", "F1 -182.25 | F1 -182.25")]
    [InlineData("herculean", "ranged", "F1 -90.00 | F1 -90.00", "blinding-smoke", "F1 -164.03 | F1 -164.03")]
    [InlineData("undying", "spirit", "F1 -100.00 | F1 -100.00", "turn-undead-scroll", "F1 -182.25 | F1 -182.25")]
    [InlineData("iron-skinned", "magic", "F1 -66.67 | F1 -66.67", "shrapnel-bomb", "F1 -100.00 | F1 -100.00")]
    [InlineData("hex-skinned", "magic", "F1 -66.67 | F1 -66.67", "spirit-bomb", "F1 -100.00 | F1 -100.00")]
    [InlineData("radiant-skinned", "magic", "F1 -66.67 | F1 -66.67", "dark-bomb", "F1 -100.00 | F1 -100.00")]
    public void OursHit(string mod, string of, string without, string? item, string? with)
    {
        Assert.Equal(without, Against(mod, of, null).ActsOf(Fights.Squad1, 2));
        if (item is not null) Assert.Equal(with, Against(mod, of, item).ActsOf(Fights.Squad1, 2));
    }

    [Theory]
    [InlineData("fire-touched", "S1 -60.00", "fire-ward-scroll", "S1 -32.00")]
    [InlineData("frost-touched", "S1 -60.00", "frost-ward-scroll", "S1 -32.00")]
    [InlineData("storm-touched", "S1 -60.00", "storm-ward-scroll", "S1 -32.00")]
    [InlineData("herculean", "S1 -80.00", "blinding-smoke", "S1 -54.00")]
    [InlineData("weakened", "S1 -20.00", "blinding-smoke", "S1 -20.00")]
    public void FoesHit(string mod, string without, string item, string with) =>
        Assert.Equal((without, with), (Against(mod, "magic", null).ActsOf(Fights.Foe1, 1), Against(mod, "magic", item).ActsOf(Fights.Foe1, 1)));

    [Fact]
    public void TheirElementIsHeardInEveryHit() => Assert.Equal("fire", Against("fire-touched", "magic", null).Blows.OfType<Acted>().First().Element?.Name);

    [Fact]
    public void AnAmbushSlowsOursAtFirst()
    {
        Assert.Equal([2.7, 6.7, 10.4, 12.4], Moments(Against("ambush", "magic", null), Side.Squad, 4)); // from 10 s on as fast as ever
        Assert.Equal(["2.7 S1: F1 -100.00"], Against("ambush", "magic", null).Told(2.7, 2.7));
        Assert.Equal(["1.4 S1: F1 -125.00"], Against("ambush", "magic", "vigil-charm").Told(1.4, 1.4));
    }

    [Fact]
    public void TheFrenziedActTwiceAsOften()
    {
        Assert.Equal([1.2, 2.2, 3.2], Moments(Against("frenzied", "magic", null), Side.Foes, 3));
        Assert.Equal([1.2, 2.7, 4.2], Moments(Against("frenzied", "magic", "chilling-elixir"), Side.Foes, 3)); // every 1.481 s
    }

    [Theory]
    [InlineData("thorns", "melee", "magic", "corrosive-coating")]
    [InlineData("mirrored", "spirit", "ranged", "null-ward")]
    public void WhoStrikesThemIsHurt(string mod, string strikes, string other, string item)
    {
        Assert.Equal("1.4 S1 -30.00 back by F1", Against(mod, strikes, null).Told(1.4, 1.4)[1]);
        Assert.Single(Against(mod, other, null).Told(1.4, 1.4));
        Assert.Single(Against(mod, strikes, item).Told(1.4, 1.4));
    }

    [Fact]
    public void AFoeTheyKillStillHurtsWhoeverKilledIt()
    {
        BattleRecord record = Fights.Fought([Fights.Ours()], [Fights.Theirs(hit: 40, hp: 50)], ["mirrored"], first: 1500);
        Assert.Equal(["1.4 S1: F1 -50.00", "1.4 F1 falls by S1", "1.4 S1 -30.00 back by F1"], record.Told(1));
    }

    [Fact]
    public void TheRegeneratingGetBackWhatOneOfOursDoes()
    {
        Assert.Equal(["2.0 S2: F1 -30.00", "3.0 F1 +30.00", "3.0 F1: S1 -1.00"], Regenerating(null).Told(2, 3));
        Assert.Equal(["2.0 S2: F1 -37.50", "3.0 F1: S1 -1.00"], Regenerating("withering-rite").Told(2, 3));

        // The two do 50 a second on average.
        static BattleRecord Regenerating(string? item) =>
            Fights.Fought([Fights.Ours(damage: 60, cooldown: 60_000, item: item), Fights.Ours(damage: 40, hit: 30, cooldown: 3000)], [Fights.Theirs(hit: 1, cooldown: 60_000)], ["regenerating"], first: 3000);
    }

    [Fact]
    public void TheVampiricDrinkForWhoNeedsItMost()
    {
        BattleRecord record = Fights.Fought([Fights.Ours()], [Fights.Theirs(), Fights.Theirs(hit: 40)], ["vampiric"], first: 1500);
        Assert.Equal(["1.5 F1: S1 -0.00", "1.5 F2: S1 -40.00", "1.5 F1 +14.00"], record.Told(1.5, 1.5)); // (1 + 5%) / 3 of 40
        Assert.DoesNotContain(Against("vampiric", "melee", "venom-coating").Blows, blow => blow is Healed);
    }

    [Fact]
    public void TheUndyingRiseOnce()
    {
        BattleRecord record = Fights.Fought([Fights.Ours()], [Fights.Theirs(hp: 100)], ["undying"]);
        Assert.Equal(["1.4 S1: F1 -100.00", "1.4 F1 rises with 100.00", "3.4 S1: F1 -100.00", "3.4 F1 falls by S1"], record.Told(1.4).Where(blow => !blow.Contains("F1:")));
        Assert.Contains("1.4 F1 rises with 35.00", Fights.Fought([Fights.Ours(item: "turn-undead-scroll")], [Fights.Theirs(hp: 100)], ["undying"]).Told());
    }

    [Fact]
    public void BombsFlyWhoeverHasThemStandsOrNot()
    {
        BattleRecord record = Fights.Fought([Fights.Ours(hp: 5, item: "shrapnel-bomb"), Fights.Ours(damage: 30, cooldown: 60_000)], [Fights.Theirs(hit: 40), Fights.Theirs()], ["iron-skinned"]);
        // 80 a second: 6.25% of 160, twice as much where the skin was.
        Assert.Equal(["1.2 S1 falls by F1", "2.0 S1 bomb: F1 -20.00, F2 -20.00", "4.0 S1 bomb: F1 -20.00, F2 -20.00"], record.Told(1, 4).Where(blow => blow.Contains("falls") || blow.Contains("bomb")));
    }

    [Fact]
    public void WhereNothingIsToAnswerAnItemDoesNothing() => Assert.Equal(Withouts("thorns", null).Told(), Withouts("thorns", "shrapnel-bomb").Told());

    [Fact]
    public void WhatAnswersIsToldAtTheStart()
    {
        BattleRecord record = Fights.Fought([Fights.Ours(), Fights.Ours(of: "ranged", item: "blinding-smoke"), Fights.Ours(of: "melee", item: "corrosive-coating")], [Fights.Theirs()], ["thorns", "herculean"]);
        Assert.Equal(["0.0 S3: thorns gone", "0.0 S2: herculean less"], record.Told(0, 0).Skip(1));
    }

    [Fact]
    public void ADraughtIsDrunkOnceUnderHalf()
    {
        BattleRecord record = Fights.Fought([Fights.Ours(hp: 100, item: "healing-draught", cooldown: 60_000)], [Fights.Theirs(hit: 26)]);
        Assert.Equal(["1.2 F1: S1 -26.00", "3.2 F1: S1 -26.00", "3.2 S1: S1 +30.00", "5.2 F1: S1 -26.00", "7.2 F1: S1 -26.00", "9.2 F1: S1 -26.00", "9.2 S1 falls by F1"], record.Told(1));
        Assert.True(record.Squad[0].IsItemSpent);
        Assert.DoesNotContain(Fights.Fought([Fights.Ours(hp: 100, item: "healing-draught", cooldown: 60_000) with { IsItemSpent = true }], [Fights.Theirs(hit: 26)]).Blows, blow => blow is Healed);
    }

    [Fact]
    public void SmellingSaltsSetSomebodyUpOnce()
    {
        BattleRecord record = Fights.Fought([Fights.Ours(hp: 100, item: "smelling-salts", cooldown: 60_000)], [Fights.Theirs(hit: 120)]);
        Assert.Equal(["1.2 F1: S1 -100.00", "1.2 S1 stands up with 10.00", "3.2 F1: S1 -10.00", "3.2 S1 falls by F1"], record.Told(1));
    }

    [Fact]
    public void EveryModAndItemOfAFightIsTriedHere()
    {
        // The starred ones are in the numbers of the foe that has them.
        string here = File.ReadAllText(Path.Combine(Testing.TestGame.Folder, "../packages/simulation/Fight.Tests/FoeModsTests.cs"));
        IEnumerable<string> mods = Fights.Game.Now.Defs<FoeMod>().Where(mod => mod.Group != FoeModGroup.Starred).Select(mod => mod.Key.Name);
        IEnumerable<string> items = Fights.Game.Now.Defs<BattleItem>().Where(item => item.Does.Any(part => part is Answers or HealsOnce or StandsUpOnce)).Select(item => item.Key.Name);
        Assert.DoesNotContain(mods.Concat(items), one => !here.Contains($"\"{one}\""));
    }

    private static BattleRecord Withouts(string mod, string? item) => Fights.Fought([Fights.Ours(of: "melee", item: item)], [Fights.Theirs(hit: 40)], [mod]);

    private static BattleRecord Against(string mod, string of, string? item) => Fights.Fought([Fights.Ours(of: of, item: item, hp: 10_000)], [Fights.Theirs(hit: 40, hp: 10_000)], [mod]);

    private static IEnumerable<double> Moments(BattleRecord record, Side side, int count) => record.Blows.OfType<Acted>().Where(act => act.By.Side == side).Take(count).Select(act => act.At.Milliseconds / 1000.0);
}
