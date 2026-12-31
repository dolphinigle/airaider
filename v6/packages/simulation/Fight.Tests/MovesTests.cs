using Misfits.Core;
using Misfits.Units;
using Xunit;

namespace Misfits.Fight.Tests;

/// <summary>What each move and each mod does, by hand.</summary>
public sealed class MovesTests
{
    private const string EachWeaker = "F1 weaker by 15% for 2.0", EachLater = "F1 later by 0.2";

    /// <summary>Of somebody who hits for 100 and does 50 a second, every 2 s, and has lost 400 of 1,000 HP. Before them stands one who has half of theirs, behind them one with nine tenths.</summary>
    public static TheoryData<string, string> Moves => new()
    {
        { "attack", "F1 -100.00" },
        { "heavy-attack", "F1 -105.00" },
        { "quick-attack", "F1 -98.00" },
        { "area-attack", "F1 -65.00, F2 -65.00, F3 -65.00" },
        { "slow-area-attack", "F1 -68.25, F2 -68.25, F3 -68.25" },
        { "cleave", "F1 -85.00, F2 -40.00" },
        { "slow-cleave", "F1 -89.00, F2 -42.00" },
        { "double-attack", "F1 -75.00, F2 -75.00" },
        { "dot", "F1 -60.00, F1 poisoned by 44.40 for 3" },
        { "pure-dot", "F1 -20.00, F1 poisoned by 88.90 for 3" },
        { "slow-pure-dot", "F1 -21.00, F1 poisoned by 93.30 for 3" },
        { "area-dot", "F1 -13.00, F2 -13.00, F3 -13.00, F1 poisoned by 57.70 for 3, F2 poisoned by 57.70 for 3, F3 poisoned by 57.70 for 3" },
        { "stun", $"F1 -90.50, {EachLater}" },
        { "area-stun", $"F1 -46.80, F2 -46.80, F3 -46.80, {EachLater}, F2 later by 0.2, F3 later by 0.2" },
        { "weaken", $"F1 -86.50, {EachWeaker}" },
        { "area-weaken", $"F1 -39.00, F2 -39.00, F3 -39.00, {EachWeaker}, F2 weaker by 15% for 2.0, F3 weaker by 15% for 2.0" },
        { "mark", "F1 -77.00, F1 marked by 10% for 2.0" },
        { "berserk", "F1 -104.72" }, // 77 x 1.36
        { "execute", "F1 -77.00" },
        { "brace", "F1 -91.00, S2 braced by 10%" },
        { "spikes", "F1 -68.50, S2 bristles" },
        { "guard", "F1 -82.00, S2 blocks 20.00" },
        { "shield-wall", "F1 -64.00, S2 blocks 40.00" },
        { "ward", "F1 -82.00, S1 blocks 20.00" },
        { "heal", "F1 -81.00, S1 +20.00" },
        { "self-heal", "F1 -81.00, S2 +20.00" },
        { "rally", "F1 -81.00, S1 sooner by 0.2, S3 sooner by 0.2" },
        { "inspire", "F1 -73.00, S1 stronger by 15% for 2.0, S3 stronger by 15% for 2.0" },
        { "empower", "F1 -88.00, S1 stronger by 15% for 2.0" },
    };

    /// <summary>With a plain attack, twice.</summary>
    public static TheoryData<string, string> Mods => new()
    {
        // These are in the hit, the cooldown or the chance before the fight begins: FightersTests.
        { "element", "F1 -100.00 | F1 -100.00" },
        { "heavy", "F1 -100.00 | F1 -100.00" },
        { "keen", "F1 -100.00 | F1 -100.00" },
        { "potent", "F1 -100.00 | F1 -100.00" },
        { "quick", "F1 -100.00 | F1 -100.00" },
        { "berserking", "F1 -108.80 | F1 -108.80" },
        { "executioner", "F1 -100.00 | F1 -102.20" },
        { "slow-start", "F1 -102.00 | F1 -104.00" },
        { "lumbering", "F1 -115.00 | F1 -113.00" },
        { "guarded", "F1 -100.00, S2 blocks 11.00 | F1 -100.00, S2 blocks 22.00" },
        { "leeching", "F1 -100.00, S2 +10.50 | F1 -100.00, S2 +10.50" },
        { "poisonous", "F1 -100.00, F1 poisoned by 11.00 for 3 | F1 -100.00, F1 poisoned by 11.00 for 3" },
        { "stunning", "F1 -100.00, F1 later by 0.2 | F1 -100.00, F1 later by 0.2" },
        { "weakening", "F1 -100.00, F1 weaker by 15% for 1.5 | F1 -100.00, F1 weaker by 15% for 1.5" },
        { "strengthening", "F1 -100.00, S1 stronger by 15% for 1.5 | F1 -100.00, S1 stronger by 15% for 1.5" },
    };

    [Theory]
    [MemberData(nameof(Moves))]
    public void AMoveDoes(string move, string does) => Assert.Equal(does, Between(Fights.Ours(hp: 600, most: 1000, move: move)).ActsOf(Fights.Squad2, 1));

    [Theory]
    [MemberData(nameof(Mods))]
    public void AModDoes(string mod, string does) => Assert.Equal(does, Between(Fights.Ours(hp: 600, most: 1000, mods: mod)).ActsOf(Fights.Squad2, 2));

    [Fact]
    public void NoneIsLeftOut()
    {
        Assert.Equal(Fights.Game.Now.Defs<Move>().Select(move => move.Key.Name).Order(), Moves.Select(row => row.Data.Item1).Order());
        Assert.Equal(Fights.Game.Now.Defs<Mod>().Select(mod => mod.Key.Name).Order(), Mods.Select(row => row.Data.Item1).Order());
    }

    [Fact]
    public void ExecuteHitsTheHurtHarder() => Assert.Equal("F1 -77.00 | F1 -111.65", // 77 x 1.45, the friend hit it to half its HP in between
        Fights.Fought([Fights.Ours(move: "execute"), Fights.Ours(hit: 423, cooldown: 2400)], [Fights.Theirs()]).ActsOf(Fights.Squad1, 2));

    [Fact]
    public void WhoIsNoFighterDoesLessOfEverything()
    {
        // The sizes in HP are less already: they go by what they do in a second.
        Fighter one = Fights.Ours(hit: 66.67, damage: 33.33, move: "stun", mods: ["weakening", "leeching"], hp: 600, most: 1000) with { Effect = new(66_667) };
        Assert.Equal("F1 -60.34, F1 later by 0.133, F1 weaker by 10% for 1.5, S1 +7.00", Fights.Fought([one], [Fights.Theirs()]).ActsOf(Fights.Squad1, 1));
    }

    [Fact]
    public void FoesHealAndBlockByWhatTheSquadDoes()
    {
        BattleRecord record = Fights.Fought([Fights.Ours(damage: 40, hit: 200), Fights.Ours(damage: 60, cooldown: 60_000)], [Fights.Theirs(hit: 10, move: "guard", cooldown: 4000), Fights.Theirs(hit: 10, move: "self-heal", cooldown: 4000)], first: 1500);
        Assert.Equal("S1 -8.20, F1 blocks 40.00", record.ActsOf(Fights.Foe1, 1));
        Assert.Equal("F1 -200.00 | F1 -160.00 (blocked 40.00)", record.ActsOf(Fights.Squad1, 2));
    }

    [Fact]
    public void NobodyHelpsASpiritFighterButThemselves()
    {
        Fighter spirit = Fights.Ours(of: "spirit", hp: 100, most: 1000, cooldown: 60_000);
        Assert.Equal("F1 -81.00, S3 +20.00", Fights.Fought([spirit, Fights.Ours(move: "heal"), Fights.Ours(hp: 900, most: 1000, cooldown: 60_000)], [Fights.Theirs()]).ActsOf(Fights.Squad2, 1));
        Assert.Equal("F1 -73.00", Fights.Fought([spirit, Fights.Ours(move: "inspire")], [Fights.Theirs()]).ActsOf(Fights.Squad2, 1));
        Assert.Equal("F1 -81.00, S1 +20.00", Fights.Fought([spirit with { Cooldown = new(2000), Move = new("self-heal") }], [Fights.Theirs()]).ActsOf(Fights.Squad1, 1));
    }

    private static BattleRecord Between(Fighter one) =>
        Fights.Fought([Fights.Ours(hp: 500, most: 1000, cooldown: 60_000), one, Fights.Ours(hp: 900, most: 1000, cooldown: 60_000)], [Fights.Theirs(), Fights.Theirs(), Fights.Theirs()]);
}
