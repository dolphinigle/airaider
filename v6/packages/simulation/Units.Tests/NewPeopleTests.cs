using System.Globalization;
using Misfits.Core;
using Misfits.Testing;
using Xunit;
using static Misfits.Units.Tests.UnitGame;

namespace Misfits.Units.Tests;

/// <summary>Three thousand people, against what the rules of v5 made of sixty thousand.</summary>
public sealed class NewPeopleTests(NewPeopleTests.Crowd crowd) : IClassFixture<NewPeopleTests.Crowd>
{
    private readonly TestGame _game = crowd.Game;
    private readonly Id<Unit>[] _people = crowd.People;

    [Theory] // in 100 people
    [InlineData("2 skills", 4.2)]
    [InlineData("3 skills", 55.8)]
    [InlineData("4 skills", 37.1)]
    [InlineData("5 skills", 2.6)]
    [InlineData("0 for fighting", 50)]
    [InlineData("1 for fighting", 35.2)]
    [InlineData("2 for fighting", 14.8)]
    [InlineData("best 1½★", 6.9)]
    [InlineData("best 2★", 45.5)]
    [InlineData("best 2½★", 23)]
    [InlineData("best 3★", 16.4)]
    [InlineData("best 3½★", 5)]
    [InlineData("best 4★", 2.1)]
    [InlineData("alchemy", 7.5)]
    [InlineData("lore", 11.5)]
    [InlineData("smithing", 11.6)]
    [InlineData("cooking", 20.7)]
    [InlineData("nature", 20.8)]
    [InlineData("melee", 16.3)]
    [InlineData("magic", 16.4)]
    [InlineData("best is lore", 7.1)]
    [InlineData("best is cooking", 2.4)]
    [InlineData("best is melee", 3.2)]
    [InlineData("best is spirit", 7.3)]
    public void SkillsComeAsOftenAsInV5(string what, double inAHundred) => Often(inAHundred, unit =>
    {
        KeyValuePair<Key<Skill>, OwnSkill>[] starred = [.. _game.Now.SkillsOf(unit).Where(skill => skill.Value.Star > Star.Lowest)];
        return what.Split(' ') switch
        {
            [var number, "skills"] => starred.Length == Number(number),
            [var number, "for", _] => starred.Count(skill => _game.IsForFighting(skill.Key)) == Number(number),
            ["best", "is", var skill] => _game.Now.Unit(unit).MainSkill.Name == skill,
            ["best", var star] => starred.Max(skill => skill.Value.Star).ToString() == star,
            [var skill] => starred.Any(one => one.Key.Name == skill),
            _ => throw new ArgumentException(what),
        };
    });

    [Theory]
    [InlineData(5, 0.1)]
    [InlineData(8, 14)]
    [InlineData(10, 21.8)]
    [InlineData(12, 14)]
    [InlineData(15, 0.1)]
    public void AttributesAreThrownAroundTen(int points, double inAHundred) => Often(inAHundred,
        unit => _game.Now.Unit(unit).Attributes[new("strength")] is var strength && strength >= new Amount(points * 100 - 50) && strength <= new Amount(points * 100 + 40));

    [Theory]
    [InlineData("body looks", 0, 70)]
    [InlineData("body looks", 1, 25)]
    [InlineData("body looks", 2, 4)]
    [InlineData("mark", 1, 40)]
    [InlineData("personality", 1, 25)]
    [InlineData("personality", 2, 50)]
    [InlineData("personality", 3, 25)]
    [InlineData("mood", 1, 30)]
    public void TraitsComeAsThePageSays(string groups, int howMany, double inAHundred) => Often(inAHundred, unit =>
        _game.Now.Unit(unit).Traits.Count(trait => groups.Split(' ').Contains(_game.Now.Def(trait).Group.ToString(), StringComparer.OrdinalIgnoreCase)) == howMany);

    [Theory]
    [InlineData("straight", 90)]
    [InlineData("bisexual", 5)]
    [InlineData("gay", 4)]
    [InlineData("asexual", 1)]
    public void OrientationsComeAsInLife(string orientation, double inAHundred) => Often(inAHundred, unit => _game.Now.Unit(unit).Traits.Contains(new(orientation)));

    [Fact]
    public void NobodyHasATraitAndItsOpposite() => Assert.DoesNotContain(_game.All(_people), who =>
        who.Traits.Distinct().Count() != who.Traits.Count || who.Traits.Any(trait => _game.Now.Def(trait) is var row && (row.Opposite is { } other && who.Traits.Contains(other) || row.Stronger is { } stronger && who.Traits.Contains(stronger))));

    [Fact]
    public void NobodyHasASkillBelowItsLeast() => Assert.DoesNotContain(_people, unit =>
        _game.Now.SkillsOf(unit).Any(skill => skill.Value.Star < _game.Now.Def(skill.Key).LeastStar || skill.Value.Level != 1));

    [Fact]
    public void EverybodyKnowsAboutNatureAndExercise() => Assert.All(_people, unit => Assert.Superset(new HashSet<string> { "nature", "athletics" }, _game.Now.SkillsOf(unit).Keys.Select(skill => skill.Name).ToHashSet()));

    [Fact]
    public void OneInTenHasABackgroundThatFitsNothing() => Often(10, unit =>
        _game.Now.Unit(unit) is var who && !_game.Now.Def(who.Background).Suits.Any(skill => _game.Now.SkillsOf(unit).TryGetValue(skill, out OwnSkill? own) && own.Star > Star.Lowest));

    [Fact]
    public void AnArchetypeGoesWithTheirTraitsAndNeverAgainstThem() => Assert.All(_game.All(_people), who =>
    {
        Archetype archetype = _game.Now.Def(Assert.Single(who.Archetypes));
        Assert.True(archetype.Fits(who.People, who.Gender));
        Assert.Contains(archetype.Traits, who.Traits.Contains);
        Assert.DoesNotContain(archetype.Clashes, who.Traits.Contains);
        Assert.DoesNotContain(who.Traits, trait => _game.Now.Def(trait).Opposite is { } other && archetype.Traits.Contains(other));
    });

    [Fact]
    public void TheLookIsTheOneTheTableHasForThem() => Assert.All(_game.All(_people), who =>
    {
        Look look = _game.Now.Def(who.Look);
        Attack attack = _game.Now.AttackOf(who.Id);
        Assert.Equal(new LookGroup(who.People, who.Gender, Standing.Merc, attack.IsImprovised ? who.MainSkill : null, attack.Style), look.Group);
        Assert.Contains(who.Archetypes[0], look.Archetypes);
        Assert.Equal((look.Body, look.Height), (who.Body, who.Height));
    });

    [Fact]
    public void OneInFiveIsTallAndOneInFiveShort()
    {
        Often(20, unit => _game.Now.Unit(unit).Traits.Contains(new("tall")), within: 6);
        Often(20, unit => _game.Now.Unit(unit).Traits.Contains(new("short")), within: 6);
    }

    [Fact]
    public void WhoeverCanFightDoesAndTheOthersMakeDo() => Assert.All(_game.All(_people), who =>
    {
        Attack attack = _game.Now.AttackOf(who.Id);
        Skill main = _game.Now.Def(who.MainSkill);
        Assert.Equal(main.Group == SkillGroup.Combat, !attack.IsImprovised);
        Assert.Equal(main.Group == SkillGroup.Combat ? main.Key : _game.Now.Def(main.Attribute).FightsAs, attack.Class);
        Assert.Contains(attack.Class, _game.Now.Def(attack.Move).Classes);
        Assert.Equal(attack.Mods.Count, attack.Mods.Distinct().Count());
        Assert.All(attack.Mods, mod => Assert.True(_game.Now.Def(mod).Fits(_game.Now.Def(attack.Move))));
        Assert.InRange(attack.Mods.Count + (attack.Passive is null ? 0 : 1), _game.Now.The<UnitNumbers>().Mods[attack.Star].Keys.First(), _game.Now.The<UnitNumbers>().Mods[attack.Star].Keys.Last());
        Assert.Equal(attack.Class.Name == "magic" || attack.Mods.Any(mod => _game.Now.Def(mod).BringsElement), attack.Element is not null);
        if (attack.Style is { } style) Assert.True(_game.Now.Def(style).Fits(who.People));
    });

    [Fact]
    public void ANameFollowsTheFaceAndComesOnce()
    {
        Assert.All(_game.All(_people), who =>
        {
            Assert.Equal(who.People, _game.Now.Def(who.NameList).People);
            if (_game.Now.Def(who.Look).Heritage is { } heritage) Assert.Contains(who.NameList, _game.Now.Def(heritage).Lists);
        });
        Assert.Equal(_people.Length, _game.All(_people).Select(who => who.Name.Given).Distinct(StringComparer.OrdinalIgnoreCase).Count());
    }

    private void Often(double inAHundred, Func<Id<Unit>, bool> isSo, double within = 0)
    {
        double often = 100.0 * _people.Count(isSo) / _people.Length, share = inAHundred / 100;
        // Four times as far as chance usually strays.
        double allowed = Math.Max(within, 400 * Math.Sqrt(share * (1 - share) / _people.Length) + 0.05);
        Assert.InRange(often, inAHundred - allowed, inAHundred + allowed);
    }

    private static int Number(string text) => int.Parse(text, CultureInfo.InvariantCulture);

    public sealed class Crowd
    {
        public Crowd() => People = Game.Make(3_000, AMerc);
        public TestGame Game { get; } = New();
        public Id<Unit>[] People { get; }
    }
}
