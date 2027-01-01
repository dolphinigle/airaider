using Misfits.Core;
using Misfits.Fight;
using Misfits.Items;
using Misfits.Quests;
using Misfits.TestCompany;
using Misfits.Units;
using Xunit;
using static Misfits.Epithets.Tests.Doings;

namespace Misfits.Epithets.Tests;

/// <summary>Each epithet of a quest is earned by its deed, and a little less is not enough.</summary>
public sealed class ByTheirQuestsTests : EpithetCompany
{
    public static TheoryData<string> Backgrounds => [.. Company.New().Now.Defs<Epithet>().Where(epithet => epithet.Group == DeedGroup.Backgrounds).Select(epithet => epithet.Key.Name)];

    [Theory]
    [MemberData(nameof(Backgrounds))]
    public void EachBackgroundHasItsEnemy(string epithet)
    {
        Epithet row = _game.Now.Def(new Key<Epithet>(epithet));
        string enemy = row.When.OfType<QuestWasAgainst>().Single().Enemy.Name;
        Key<Background> background = row.When.OfType<HasBackground>().Single().Background;
        _game.Becomes(_ann, who => who with { Background = background });
        _game.Becomes(_ben, who => who with { Background = _game.Now.Defs<Background>().First(other => other.Key != background).Key });
        Assert.DoesNotContain(epithet, After(Quest(Hard).Against(_game, enemy).Boss(_ann)));
        Assert.DoesNotContain(epithet, After(Quest(Nightmare).Against(_game, enemy).Boss(_ben)));
        Assert.Contains(epithet, After(Quest(Nightmare).Against(_game, enemy).Boss(_ann)));
    }

    [Fact]
    public void AWholeArmyInTheBosssFight()
    {
        NotAfter("the-whole-army", Quest(Nightmare).Boss(_ann).Struck(_ben, 1));
        ByAnn("the-whole-army", Quest(Nightmare).Boss(_ann).Struck(_ann, 4).AlsoFought(fight => fight with { Squad = fight.Squad.Select(one => one.Unit == _ben ? one with { Struck = [KilledBy.Blow] } : one).ToSeq() }));
    }

    [Fact]
    public void ByAHair()
    {
        NotAfter("by-a-hair", Quest(Nightmare).Boss(_ben).Did(_ann, did => did with { Hp = Amount.Of(2) }));
        ByAnn("by-a-hair", Quest(Nightmare).Boss(_ben).Did(_ann, did => did with { Hp = Amount.Of(1) }));
    }

    [Fact]
    public void Thunderclap()
    {
        NotAfter("thunderclap", Quest(Nightmare).Boss(_ann, blow => blow with { Hp = Amount.Of(50) }));
        ByAnn("thunderclap", Quest(Nightmare).Boss(_ann, blow => blow with { Hp = Amount.Of(51) }));
    }

    [Fact]
    public void AFryingPanIsNoWeapon()
    {
        Fighter(_ben);
        NotAfter("frying-pan", Quest(Nightmare).Boss(_ben));
        ByAnn("frying-pan", Quest(Nightmare).Boss(_ann));
    }

    [Fact]
    public void TheLastWord()
    {
        // Whoever fell after the boss saw it die.
        NotAfter("last-word", Quest(Nightmare).Boss(_ann, blow => blow with { How = KilledBy.Poison }).Fell(2, _ann));
        ByAnn("last-word", Quest(Nightmare).Boss(_ann, blow => blow with { How = KilledBy.Poison, WasDown = true }).Fell(2, _ann));
    }

    [Fact]
    public void OneGoodArm()
    {
        Fighter(_ann);
        Fighter(_ben);
        _game.Ruined(_ann, "arm");
        _game.Ruined(_ben, "leg");
        NotAfter("one-good-arm", Quest(Nightmare).Boss(_ben));
        ByAnn("one-good-arm", Quest(Nightmare).Boss(_ann));
    }

    [Fact]
    public void OnTheirFirstDay()
    {
        ByAnn("first-day", Quest(Nightmare));
        _game.NextWeek();
        Assert.DoesNotContain("first-day", After(Quest(Nightmare), _ben));
    }

    [Fact]
    public void TheBrains()
    {
        NotAfter("the-brains", ThreeChecks(_ann, isPassed: true, tries: 2));
        ByAnn("the-brains", ThreeChecks(_ann, isPassed: true));
    }

    [Fact]
    public void AgainstTheOdds()
    {
        NotAfter("against-the-odds", Quest(Hard).Tries(_ann, "lore", isPassed: true, new(1001)));
        ByAnn("against-the-odds", Quest(Hard).Tries(_ann, "lore", isPassed: true, Share.Percent(1)));
    }

    [Fact]
    public void ALuckyBoot()
    {
        NotAfter("lucky-boot", Quest(Hard).Tries(_ann, "lore", isPassed: true, prize: "legendary"));
        ByAnn("lucky-boot", Quest(Hard).Tries(_ann, "lore", isPassed: true, prize: "mythic"));
    }

    [Fact]
    public void Butterfingers()
    {
        NotAfter("butterfingers", ThreeChecks(_ann, isPassed: true));
        ByAnn("butterfingers", ThreeChecks(_ann, isPassed: false));
    }

    [Fact]
    public void WithoutTheBag()
    {
        NotAfter("forgot-the-bag", Quest(Nightmare).Takes(_ben, "fire-ward-scroll").Boss(_ann));
        ByAnn("forgot-the-bag", Quest(Nightmare).Boss(_ann));
    }

    [Fact]
    public void WithoutWhatHelpsAgainstTheBoss()
    {
        Key<FoeMod> mod = new("ironclad");
        string answer = _game.Now.Defs<BattleItem>().First(item => item.Does.OfType<Answers>().Any(answers => answers.Mod == mod)).Key.Name;
        NotAfter("the-hard-way", Of(Quest(Nightmare)).Takes(_ben, answer).Boss(_ann));
        ByAnn("the-hard-way", Of(Quest(Nightmare)).Takes(_ben, "fire-ward-scroll").Boss(_ann));

        Walk Of(Walk walk) => walk with { Quest = walk.Quest with { Mods = [mod] } };
    }

    [Fact]
    public void ItStartedBadly()
    {
        NotAfter("started-badly", Quest(Nightmare).Fell(1, _ben, _cid));
        NotAfter("started-badly", Quest(Nightmare).Fell(0, _ben));
        ByAnn("started-badly", Quest(Nightmare).Fell(0, _ben, _cid));
    }

    [Fact]
    public void TheSameLegAgain()
    {
        HealedLeg(_ann);
        _game.ComesHome(Quest(Hard), change => change.Wounds(_ann, "arm", 5));
        Assert.DoesNotContain("same-leg-again", _game.EndsWith(_ann));
        _game.HealAll(_ann);
        HealedLeg(_ann);
        _game.ComesHome(Quest(Hard), change => change.Wounds(_ann, "leg", 5));
        Assert.Contains("same-leg-again", _game.EndsWith(_ann));

        void HealedLeg(Id<Unit> unit)
        {
            _game.Ruined(unit, "leg");
            _game.HealAll(unit);
        }
    }

    [Fact]
    public void Patchwork()
    {
        _game.Ruined(_ann, "leg");
        NotAfter("patchwork", Quest(Nightmare).Boss(_ann));
        _game.Ruined(_ann, "chest");
        ByAnn("patchwork", Quest(Nightmare).Boss(_ann));
    }

    [Theory]
    [InlineData("the-big-speech", "quiet", "negotiation")]
    [InlineData("had-a-thought", "dim", "lore")]
    [InlineData("raised-their-voice", "calm", "intimidation")]
    [InlineData("steady-hands", "reckless", "doctor")]
    [InlineData("even-the-dog-likes-them", "cruel", "animal-handling")]
    [InlineData("trusted-the-science", "zealous", "alchemy")]
    [InlineData("sang-from-the-heart", "cynical", "artistry")]
    [InlineData("picked-the-lock", "honest", "roguery")]
    [InlineData("follow-me-im-honest", "deceitful", "leadership")]
    [InlineData("took-a-step-back", "stubborn", "athletics")]
    public void AgainstTheirNatureAtACheck(string epithet, string trait, string skill)
    {
        NotAfter(epithet, Quest(Nightmare).Tries(_ann, skill, isPassed: true));
        _game.IsOnly(_ann, trait);
        NotAfter(epithet, Quest(Nightmare).Tries(_ann, skill, isPassed: false).Tries(_ann, "survival", isPassed: true));
        NotAfter(epithet, Quest(Hard).Tries(_ann, skill, isPassed: true));
        ByAnn(epithet, Quest(Nightmare).Tries(_ann, skill, isPassed: true));
    }

    [Fact]
    public void ACravenWithNowhereToRun()
    {
        _game.IsOnly(_ann, "craven");
        NotAfter("nowhere-to-run", Quest(Nightmare).Boss(_ben).Fell(3, _ben));
        ByAnn("nowhere-to-run", Quest(Nightmare).Boss(_ben).Fell(3, _ben, _cid));
    }

    [Fact]
    public void AKindOneStrikesDownEverybody()
    {
        _game.IsOnly(_ann, "kind");
        NotAfter("wouldnt-hurt-a-fly", Quest(Nightmare).Boss(_ann).AlsoFought(fight => fight with { Squad = fight.Squad.Select(one => one with { Struck = [] }).ToSeq() }));
        ByAnn("wouldnt-hurt-a-fly", Quest(Nightmare).Boss(_ann).AlsoFought(fight => fight with { Squad = fight.Squad.Select(one => one.Unit == _ann ? one with { Struck = [KilledBy.Blow] } : one).ToSeq() }));
    }

    [Fact]
    public void NotTheFace()
    {
        _game.Ruined(_ann, "face");
        NotAfter("not-the-face", Quest(Nightmare).Boss(_ann));
        _game.IsOnly(_ann, "very-handsome");
        ByAnn("not-the-face", Quest(Nightmare).Boss(_ann));
    }

    [Fact]
    public void ALazyOneNeverSatDown()
    {
        _game.IsOnly(_ann, "lazy");
        for (int week = 0; week < 10; week++) Weekly();
        _game.NextWeek();
        for (int week = 0; week < 15; week++) Weekly();
        Assert.DoesNotContain(_game.Now.EpithetsOf(_ann), one => one.Epithet.Name == "never-sat-down");
        Weekly();
        Assert.Contains(_game.Now.EpithetsOf(_ann), one => one.Epithet.Name == "never-sat-down");

        void Weekly() => After(Quest(Hard));
    }

    [Fact]
    public void EverybodyElseWasPretty()
    {
        _game.IsOnly(_ann, "lustful");
        _game.IsOnly(_ben, "very-handsome");
        NotAfter("only-looked-at-the-monster", Quest(Nightmare));
        _game.IsOnly(_cid, "very-handsome");
        ByAnn("only-looked-at-the-monster", Quest(Nightmare));
    }

    [Fact]
    public void AThrallWhoCouldHaveRun()
    {
        Id<Unit> thrall = Plain(Standing.Thrall), other = Plain(Standing.Thrall);
        After(Quest(Nightmare, thrall, other, _cid).Boss(_cid).Fell(3, other, _cid), thrall);
        Assert.DoesNotContain(_game.Now.EpithetsOf(thrall), one => one.Epithet.Name == "could-have-run");
        NotAfter("could-have-run", Quest(Nightmare).Boss(_cid).Fell(3, _ben, _cid));
        Assert.Contains("could-have-run", After(Quest(Nightmare, thrall, _ben, _cid).Boss(_cid).Fell(3, _ben, _cid), thrall));
    }
}
