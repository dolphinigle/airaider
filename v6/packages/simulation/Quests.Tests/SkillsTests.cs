using Misfits.Core;
using Misfits.Fight;
using Misfits.Items;
using Misfits.Relations;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Xunit;

namespace Misfits.Quests.Tests;

/// <summary>What somebody can do for a squad, and what they learn by it: Quests.md rules 23, 24, 35 and part 7.</summary>
public sealed class SkillsTests : Going
{
    /// <summary>Far below what their stars carry, XP from work and quests counts so many times.</summary>
    private const int ByWork = 4;

    [Theory]
    [InlineData(10, 85)]
    [InlineData(5, 40)]
    [InlineData(12, 100)]
    [InlineData(1, 4)]
    public void HowLikelySomebodyPasses(int level, int percent) => Assert.Equal(Share.Percent(percent), _game.Now.CheckChance(_game.JoinsPlain(Standing.Merc, "cooking", level), Cooking, 10, []));

    [Fact]
    public void ARopeAndAMapHelpEverybody()
    {
        Id<Unit> dag = _game.JoinsPlain(Standing.Merc, "cooking", 5);
        Assert.Equal(Share.Percent(65), _game.Now.CheckChance(dag, Cooking, 10, [Rope]));
        Assert.Equal(Share.Percent(80), _game.Now.CheckChance(dag, Cooking, 10, [Map, Whetstone]));
        Assert.Equal(Share.All, _game.Now.CheckChance(dag, Cooking, 10, [Rope, Map]));
        // Without the skill, or far below, there is always the one in a hundred.
        Assert.Equal([Share.Percent(1), Share.Percent(2), Share.Percent(52)], new Seq<Key<BattleItem>>[] { [], [Map], [Map, Rope] }.Select(pack => _game.Now.CheckChance(_ann, Cooking, 10, pack)));
    }

    [Fact]
    public void TheBestTriesAndOfTheSameTheFirst()
    {
        Id<Unit> better = _game.JoinsPlain(Standing.Merc, "cooking", 11), same = _game.JoinsPlain(Standing.Merc, "cooking", 11);
        Assert.Equal(better, _game.Now.GoesFor(Cooking, [_cid, better, same]));
        Assert.Equal(same, _game.Now.GoesFor(Cooking, [_cid, same, better]));
        Assert.Equal(_bob, _game.Now.GoesFor(Cooking, [_bob, _ann]));
    }

    [Fact]
    public void WhoIsAlongMatters()
    {
        _game.Are(_ann, _bob, new() { Status = Status.Friends });
        _game.Are(_ann, _cid, new() { Status = Status.Rivals });
        Assert.Equal(["101.000%, 103.000%", "101.000%", "103.000%"], Factors(_card, _ann, _bob, _cid));
        Assert.Equal([""], Factors(_card, _ann));
        Quest odd = _card with { Odd = new(Share.Percent(60), Share.Percent(375)) { Skill = Cooking } };
        Assert.Equal(["60.000%", "60.000%"], Factors(odd, _ann, _game.JoinsPlain(Standing.Merc, "ranged", 10)));
        Assert.Equal(["225.000%"], Factors(odd, _cid));
        Assert.Equal(["144.000%"], Factors(_card with { Odd = new(Share.Percent(60), Share.Percent(240)) { People = _game.Now.Unit(_bob).People } }, _bob));

        string[] Factors(Quest quest, params Id<Unit>[] squad) => [.. _game.Now.SquadFactors(quest, squad.ToSeq()).Select(factors => string.Join(", ", factors.Select(factor => factor.Times)))];
    }

    [Fact]
    public void ALeaderHelpsTheOthersAndNotThemselves()
    {
        TestGame game = Company.With(new CooksLead());
        Id<Unit> leader = game.JoinsPlain(Standing.Merc, "cooking", 1), other = game.JoinsPlain(Standing.Merc, "melee", 1);
        game.Becomes(leader, who => who with { MainSkill = Cooking });
        game.Becomes(other, who => who with { MainSkill = new("melee") });
        Seq<Seq<Factor>> factors = game.Now.SquadFactors(_card, [leader, other]);
        Assert.Empty(factors[0]);
        Assert.Equal(Share.Percent(110), Assert.Single(factors[1]).Times);
    }

    [Fact]
    public void AQuestTeachesWhatWasUsed()
    {
        // Two skills of Ann's, so each brings half of 2.45 ÷ 2.15 weeks; Cid's cooking is used twice and counts once.
        _game.Knows(_ann, "magic", 10);
        Goes(Of(Prize(Gold(1), "magic"), Hazard(Holds.Hurt, "cooking"), Fight(1), Treasure(1)));
        Fact[] facts = [.. _game.Do(QuestsModule.QuestLearned)];
        Amount week = _game.Now.XpOfAWeek(10);
        Assert.Equal([Xp(_ann, "melee", 2), Xp(_ann, "magic", 2), Xp(_bob, "ranged", 1), Xp(_cid, "cooking", 1)], facts.OfType<XpGained>().Select(gained => (gained.Unit, gained.Skill.Name, gained.Xp)).OrderBy(gained => gained.Unit).ThenByDescending(gained => gained.Name));

        (Id<Unit>, string, Amount) Xp(Id<Unit> unit, string skill, int of) => (unit, skill, new((long)Math.Round(week.Hundredths * 2.45 / 2.15 / of) * ByWork));
    }

    [Fact]
    public void ALostQuestTeachesAsFarAsTheyCame()
    {
        Goes(Of(Prize(Gold(1)), Hazard(Holds.Gate, "magic"), Fight(1), Treasure(1)));
        XpGained cid = _game.Do(QuestsModule.QuestLearned).OfType<XpGained>().Single(gained => gained.Unit == _cid);
        Assert.InRange(cid.Xp.Hundredths / (double)_game.Now.XpOfAWeek(10).Hundredths / ByWork, 2.45 / 2.15 / 2 - 0.003, 2.45 / 2.15 / 2 + 0.003);
    }

    /// <summary>Every cook makes the others hit a tenth harder.</summary>
    private sealed class CooksLead : Module
    {
        public override void Add(Registry to) => to.GivesTo<OneUnit>((reading, stat, whom) =>
            stat.Name == QuestsModule.LeadsSquad.Name && reading.Unit(whom.Unit).MainSkill == Cooking ? [new Bonus(Line.Of("test/leads"), whom) { Share = Share.Percent(10) }] : []);
    }
}
