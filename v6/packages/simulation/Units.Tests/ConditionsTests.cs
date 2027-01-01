using Misfits.Core;
using Misfits.Testing;
using Xunit;
using static Misfits.Units.Tests.UnitGame;

namespace Misfits.Units.Tests;

/// <summary>What content can ask about people, asked of one elf who is a merc, and of an orc who is a thrall.</summary>
public sealed class ConditionsTests
{
    private static readonly Role<Id<Unit>> A = new("A"), B = new("B");
    private static readonly Key<Skill> Lore = new("lore");
    private readonly TestGame _game = New();
    private readonly Id<Unit> _elf, _orc;

    public ConditionsTests()
    {
        _elf = _game.Make(1, AMerc with { Leans = [new PeopleLean(Surely, new("elf")), new TraitLean(Surely, new("proud")), new BackgroundLean(Surely, new("scholar")), new SkillLean(Surely, Lore, Star.Of(3))] })[0];
        _orc = _game.Make(1, ACaptive with { Leans = [new PeopleLean(Surely, new("orc"))] })[0];
        _game.Do(change =>
        {
            change.Join(_elf, Standing.Merc, Arrival.Hired);
            change.Join(_orc, Standing.Captive, Arrival.Captured);
            change.ChangeStanding(_orc, Standing.Thrall);
        });
    }

    [Fact]
    public void WhoSomebodyIs()
    {
        Unit elf = _game.Now.Unit(_elf), orc = _game.Now.Unit(_orc);
        Only(_elf, new StandingIs(A, Standing.Merc));
        Only(_orc, new StandingIs(A, Standing.Thrall));
        Only(_elf, new IsOfPeople(A, new("elf")));
        Only(_elf, new HasBackground(A, new("scholar")));
        Only(_orc, new HasDisposition(A, orc.Disposition!.Value));
        Assert.False(Holds(new HasDisposition(A, _game.Now.DispositionOf(_elf)), _elf)); // a merc bears nothing
        Assert.True(Holds(new HasTrait(A, new("proud")), _elf));
        Assert.False(Holds(new HasTrait(A, new("humble")), _elf));
        Assert.True(Holds(new HasBody(A, elf.Body), _elf));
        Assert.False(Holds(new HasBody(A, _game.Now.Defs<Body>().First(body => body.Key != elf.Body).Key), _elf));
    }

    [Fact]
    public void HowGoodSomebodyIs()
    {
        Star best = _game.Now.StarOf(_elf);
        Assert.True(Holds(new HasStars(A, best), _elf));
        Assert.False(Holds(new HasStars(A, new(best.Halves + 1)), _elf));
        Assert.False(Holds(new HasMasteredSkill(A), _elf));
        Assert.False(Holds(new JustLevelledUp(A), _elf));
        _game.Do(change => change.GiveXp(_elf, Lore, _game.Now.XpToRise(1), Teacher.Item));
        Only(_elf, new JustLevelledUp(A));
        Only(_elf, new LevelAtLeast(A, 2));
        _game.WaitUntil(2);
        Only(_elf, new JustLevelledUp(A));
        _game.WaitUntil(3);
        Assert.False(Holds(new JustLevelledUp(A), _elf));
        _game.Do(change => change.PutSkill(_elf, new("nature"), new(Star.Lowest, 12, Amount.Zero)));
        Only(_elf, new HasMasteredSkill(A));
    }

    [Fact]
    public void HowTheyAre()
    {
        _game.Do(change => change.Wound(change.Dice("test"), _elf, Star.Of(2)));
        Only(_elf, new IsHurt(A));
        Only(_elf, new IsHurt(A) { AtLeast = Star.Of(2) });
        Assert.False(Holds(new IsHurt(A) { AtLeast = new(5) }, _elf));
        Assert.True(Holds(new IsNew(A), _elf));
        Assert.False(Holds(new HereForWeeks(A, 4), _elf));
        _game.WaitUntil(5);
        Assert.False(Holds(new IsNew(A), _elf));
        Assert.True(Holds(new HereForWeeks(A, 4), _elf));
    }

    [Fact]
    public void WhoElseIsHere()
    {
        Assert.True(Holds(new OnlyOneOfTheirPeople(A), _elf));
        Assert.True(Holds(new PeopleHere(), _elf));
        Assert.True(Holds(new PeopleHere { AtLeast = 2 }, _elf));
        Assert.False(Holds(new PeopleHere { AtLeast = 3 }, _elf));
        Assert.True(Holds(new PeopleHere { Standing = Standing.Thrall, People = new("orc") }, _elf));
        Assert.False(Holds(new PeopleHere { Standing = Standing.Captive }, _elf));
        Assert.True(Holds(new PeopleHere { Skill = Lore }, _elf));
        Assert.False(Holds(new ThrallsAreMany(), _elf));
        Id<Unit>[] thralls = [.. _game.Make(3, AMerc)];
        _game.Do(change => { foreach (Id<Unit> who in thralls) change.Join(who, Standing.Thrall, Arrival.Hired); });
        Assert.True(Holds(new ThrallsAreMany(), _elf));
        _game.Do(change => { foreach (Id<Unit> who in thralls) change.Leave(who, Departure.Sold); });
        _game.Do(change => change.Leave(_orc, Departure.Sold));
        Assert.False(Holds(new PeopleHere { Standing = Standing.Thrall }, _elf));
        Id<Unit> another = _game.Make(1, AMerc with { Leans = [new PeopleLean(Surely, new("elf"))] })[0];
        _game.Do(change => change.Join(another, Standing.Merc, Arrival.Hired));
        Assert.False(Holds(new OnlyOneOfTheirPeople(A), _elf));
    }

    [Fact]
    public void TwoPeopleAreCastTogether()
    {
        Cast cast = Assert.Single(_game.Now.Casts([new StandingIs(A, Standing.Thrall), new StandingIs(B, Standing.Merc)], Cast.Nobody, A, B));
        Assert.Equal((_orc, _elf), (cast.Who(A), cast.Who(B)));
        _game.Do(change => change.Leave(_orc, Departure.Escaped));
        Assert.Empty(_game.Now.Casts([new StandingIs(A, Standing.Thrall)], Cast.Nobody, A));
        Assert.Empty(_game.Now.Casts([new StandingIs(A, Standing.Gone)], Cast.Nobody, A));
    }

    private bool Holds(Condition condition, Id<Unit> who) => _game.Now.Holds([condition], Cast.Nobody.With(A, who));

    private void Only(Id<Unit> who, Condition condition) => Assert.Equal([who], _game.Now.Casts([condition], Cast.Nobody, A).Select(cast => cast.Who(A)));
}
