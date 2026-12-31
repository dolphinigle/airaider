using Misfits.Core;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Xunit;

namespace Misfits.Fight.Tests;

/// <summary>Who comes to a fight: Fight.md rules 26 to 34.</summary>
public sealed class DealingTests
{
    private static readonly Key<EnemyKind> Bandits = new("bandits");
    private readonly TestGame _game = Company.New();

    [Fact]
    public void OnlyClassesOfTheKindComeAndEachOfThem()
    {
        foreach (EnemyKind kind in _game.Now.Defs<EnemyKind>())
        {
            Seq<DealtFoe>[] lines = Lines(Plan("medium", last: true) with { Kind = kind.Key }, 400);
            Assert.Equal(kind.Classes.Keys, lines.SelectMany(line => line).Select(foe => foe.Class.Key).Distinct().Order());
            Assert.All(lines, line => Assert.All(line.Index(), foe => Assert.True(foe.Item.Class.Places[foe.Index] > 0)));
        }
    }

    [Fact]
    public void OneToThreeComeEachAsOften()
    {
        Seq<DealtFoe>[] lines = Lines(Plan("hard", last: false), 3000);
        Assert.All([1, 2, 3], count => Assert.InRange(lines.Count(line => line.Count == count), 900, 1100));
    }

    [Theory]
    [InlineData("easy", true, Rank.Elite)]
    [InlineData("medium", true, Rank.Boss)]
    [InlineData("nightmare", true, Rank.Boss)]
    [InlineData("hard", false, Rank.Elite)]
    public void OneLeadsAndStandsWhereItIsBest(string difficulty, bool last, Rank rank)
    {
        foreach (Seq<DealtFoe> line in Lines(Plan(difficulty, last) with { HasElite = !last }, 300))
        {
            (int place, DealtFoe leader) = Assert.Single(line.Index(), foe => foe.Item.Rank != Rank.Normal);
            Assert.Equal((rank, leader.Class.Places.Max()), (leader.Rank, leader.Class.Places[place]));
        }
    }

    [Fact]
    public void AFightWithoutAnEliteHasNoLeader() => Assert.All(Lines(Plan("hard", last: false), 100), line => Assert.DoesNotContain(line, foe => foe.Rank != Rank.Normal));

    [Theory]
    [InlineData("easy", 1, 1, 1)]
    [InlineData("medium", 1, 1, 1.5)]
    [InlineData("hard", 2, 2.5, 3.5)]
    [InlineData("nightmare", 2, 3.5, 4.5)]
    public void StarredModsGoByTheDifficulty(string difficulty, int ofBoss, double fewest, double most)
    {
        DealtFoe[] leaders = [.. Lines(Plan(difficulty, last: true), 300).SelectMany(line => line).Where(foe => foe.Rank != Rank.Normal)];
        Assert.All(leaders, foe => Assert.Equal((ofBoss, ofBoss), (foe.Starred.Count, foe.Starred.Select(one => one.Mod).Distinct().Count())));
        Assert.All(leaders, foe => Assert.Equal("tough", foe.Starred[0].Mod.Name));
        Star[] stars = [.. leaders.SelectMany(foe => foe.Starred).Select(one => one.Star).Distinct().Order()];
        Assert.Equal((Company.Stars(fewest), Company.Stars(most), (int)((most - fewest) * 2) + 1), (stars[0], stars[^1], stars.Length));
    }

    [Fact]
    public void AnEliteMayHaveAnyStarredMod() =>
        Assert.Equal(["fast", "poisonous", "resistant", "strong", "tough"], Lines(Plan("hard", last: false) with { HasElite = true }, 200).SelectMany(line => line).SelectMany(foe => foe.Starred).Select(one => one.Mod.Name).Distinct().Order());

    [Fact]
    public void ModsAreThoseAFoeMayHaveNoneTwiceAndMoreOnABoss()
    {
        DealtFoe[] foes = [.. Lines(Plan("nightmare", last: true), 1500).SelectMany(line => line)];
        Assert.Equal(["guarded", "heavy", "keen", "leeching", "poisonous", "potent", "quick"], foes.SelectMany(foe => foe.Mods).Select(mod => mod.Key.Name).Distinct().Order());
        Assert.All(foes, foe => Assert.True(foe.Mods.Distinct().Count() == foe.Mods.Count && foe.Mods.All(mod => mod.Fits(foe.Move))));
        Assert.Equal([0, 1], CountsOf(Rank.Normal));
        Assert.Equal([2, 3, 4], CountsOf(Rank.Boss));

        IEnumerable<int> CountsOf(Rank rank) => foes.Where(foe => foe.Rank == rank).Select(foe => foe.Mods.Count).Distinct().Order();
    }

    [Theory]
    [InlineData(1, 120_000)]
    [InlineData(3, 165_000)]
    [InlineData(5, 300_000)]
    public void TheLastStarsAddTheMost(double star, long times) => Assert.Equal(new Share(times), _game.Now.The<FoeNumbers>().With(Company.Stars(star)));

    [Fact]
    public void ASmallLineByHand()
    {
        // 5 a second, 5% more for half a mod, 12 s, 0.9 of it: 56.7. What the squad's late start costs, 0.4 s, comes off.
        Reading now = _game.Now;
        DealtFoe foe = new(now.Def<FoeClass>(new("balanced-fighter")), Rank.Elite, now.Def<Move>(new("attack")), [now.Def<Mod>(new("potent"))], [new(new("tough"), Star.Of(1))], Share.All);
        Foe made = Assert.Single(new Strength(now, Plan("easy", last: true) with { Fights = 1, Number = 1, Level = 1, Squad = 1 }, [foe]).Of(Share.Percent(90)));
        Assert.Equal((Company.Much(54.6), new Time(2000)), (made.Hp, made.Cooldown));
        // 50 HP in 12 s; it begins 0.55 s early, so 1 / (1 + 4.17 x 0.55 / 50) of that; 85% of it, every 2 s.
        Assert.Equal(Company.Much(6.77), made.Hit);
    }

    [Fact]
    public void EachIsDrawnAndOfASexThePlayerWantsToSee()
    {
        foreach (Foe foe in Dealt(Plan("medium", last: true), 200).SelectMany(line => line))
        {
            Enemy drawn = _game.Now.Def(foe.Drawn!.Value);
            Assert.Equal((Bandits, foe.Class, foe.Rank), (drawn.Kind, drawn.Class, drawn.Rank));
        }
        _game.Must(new SetShownPeople([Gender.Woman]));
        Assert.DoesNotContain(Dealt(Plan("medium", last: true), 200).SelectMany(line => line), foe => _game.Now.Def(foe.Drawn!.Value).Sex == Gender.Man);
    }

    [Fact]
    public void NoTwoOfOneFightLookTheSame() =>
        Assert.All(Dealt(Plan("hard", last: false), 500), line => Assert.Equal(line.Count, line.Select(foe => foe.Drawn).Distinct().Count()));

    /// <summary>The point of all that arithmetic: an ordinary squad wins the usual fight and loses about the share of its HP it should.</summary>
    [Fact]
    public void AnOrdinarySquadLosesWhatAFightShouldCost()
    {
        const int level = 11, fights = 300;
        Reading now = _game.Now;
        FightNumbers numbers = now.The<FightNumbers>();
        Amount hp = now.The<GrowthNumbers>().HpAt(level), damage = numbers.DamageAt(Share.All * level) * (Share.All + now.ExpectedBonus(new("medium"), level));
        Fighter one = new(new(1), new("magic"), hp, hp, numbers.Cooldown.Of(damage).ToAmount(), damage, numbers.Cooldown, Share.None, new("attack"), [], new("physical"));
        double lost = 0;
        foreach (Seq<Foe> foes in Dealt(Plan("medium", last: false) with { Level = level }, fights))
        {
            BattleRecord record = now.TryFight(new([one, one, one], foes.Select(foe => foe with { Mods = [], Move = new("attack") }).ToSeq(), Bandits, new("medium"), level), Luck.Average);
            Assert.True(record.IsWon);
            lost += record.Squad.Sum(each => (double)each.Taken.Hundredths) / (3 * hp.Hundredths) / fights;
        }
        Assert.InRange(lost, 0.11, 0.19);
    }

    private static FightPlan Plan(string difficulty, bool last) => new(Bandits, new(difficulty), Level: 8, Squad: 3, Number: last ? 3 : 1, Fights: 3, HasElite: false, Share.All);

    private Seq<DealtFoe>[] Lines(FightPlan plan, int count) => Many(count, (now, dice) => Dealing.Deal(now, dice, plan));
    private Seq<Foe>[] Dealt(FightPlan plan, int count) => Many(count, (now, dice) => now.DealFoes(dice, plan));

    private T[] Many<T>(int count, Func<Reading, Dice, T> deal)
    {
        T[] all = [];
        _game.Do(change => all = [.. Enumerable.Range(0, count).Select(number => deal(change.Now, change.Dice("test", number)))]);
        return all;
    }
}
