using Misfits.Core;
using Misfits.Fight;
using Misfits.Quests;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Xunit;
using static Misfits.Epithets.Tests.Doings;

namespace Misfits.Epithets.Tests;

/// <summary>Three who did nothing yet, and what the tests of every epithet do again and again.</summary>
public abstract class EpithetCompany
{
    private protected readonly TestGame _game = Company.New();
    private protected readonly Id<Unit> _ann, _ben, _cid;

    private protected EpithetCompany()
    {
        _ann = Plain(Standing.Merc);
        _ben = Plain(Standing.Merc);
        _cid = Plain(Standing.Merc);
    }

    private protected Id<Unit> Plain(Standing standing)
    {
        Id<Unit> unit = _game.JoinsPlain(standing, "survival", 5);
        _game.FightsWith(unit, new(Melee, Star.Lowest, _game.Now.Defs<Move>()[0].Key, []), "survival");
        return unit;
    }

    private protected void Fighter(Id<Unit> unit)
    {
        _game.HasOnly(unit, ("melee", 3, 5));
        _game.FightsWith(unit, new(Melee, Star.Of(3), _game.Now.Defs<Move>()[0].Key, []) { Style = new("melee/polearm") }, "melee");
    }

    private protected Walk Quest(Key<Difficulty> difficulty, params Id<Unit>[] squad) => _game.AQuest(difficulty, squad.Length == 0 ? [_ann, _ben, _cid] : squad);

    private protected Walk ThreeChecks(Id<Unit> who, bool isPassed, int tries = 3) => Enumerable.Range(0, tries).Aggregate(Quest(Nightmare), (walk, _) => walk.Tries(who, "lore", isPassed));

    private protected Seq<string> After(Walk walk, Id<Unit>? who = null)
    {
        _game.ComesHome(walk);
        return _game.EndsWith(who ?? _ann);
    }

    /// <summary>Nobody gets it for this.</summary>
    private protected void NotAfter(string epithet, Walk walk)
    {
        _game.ComesHome(walk);
        Assert.DoesNotContain(_game.Ends(), one => one.Epithet.Name == epithet);
    }

    private protected void ByAnn(string epithet, Walk walk) => Assert.Contains(epithet, After(walk));

    private protected (string, double, int)[] Many(int count, double stars, int level) => [.. _game.Now.Defs<Skill>().Where(skill => skill.Group != SkillGroup.Combat && skill.Key.Name != "lore").Take(count).Select(skill => (skill.Key.Name, stars, level))];
}
