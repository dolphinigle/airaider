using System.Collections.Immutable;
using Misfits.Core;
using Misfits.Testing;
using Xunit;
using static Misfits.Units.Tests.UnitGame;

namespace Misfits.Units.Tests;

public sealed class PromisesTests
{
    private static readonly Key<Skill> Cooking = new("cooking");
    private readonly TestGame _game = New();

    [Fact]
    public void APromisedStarIsTheLeast()
    {
        Star[] stars = [.. _game.Make(1_000, AMerc with { Leans = [new SkillLean(Surely, Cooking, Star.Of(4))] }).Select(unit => _game.Now.SkillsOf(unit)[Cooking].Star)];
        Assert.InRange(stars.Count(star => star == Star.Of(4)), 580, 700); // 64%
        Assert.InRange(stars.Count(star => star == new Star(9)), 210, 315); // 26%
        Assert.Equal(1_000, stars.Count(star => star >= Star.Of(4)));
    }

    [Fact]
    public void WhatIsPromisedSurelyIsAlwaysSo()
    {
        Order elfWoman = AMerc with { Leans = [new PeopleLean(Surely, new("elf")), new GenderLean(Surely, Gender.Woman), new TraitLean(Surely, new("proud")), new BackgroundLean(Surely, new("soldier"))] };
        Assert.All(_game.All(_game.Make(100, elfWoman)), who =>
        {
            Assert.Equal(("elf", Gender.Woman, "soldier"), (who.People.Name, who.Gender, who.Background.Name));
            Assert.Contains(new Key<Trait>("proud"), who.Traits);
            LookGroup group = _game.Now.Def(who.Look).Group;
            if (_game.Now.At(Looks.Of, group).Any(look => look.Background.Name == "soldier")) Assert.Equal("soldier", _game.Now.Def(who.Look).Background.Name);
        });
    }

    /// <summary>The same people, thrown with and without: five times the weight, and no more than that is changed.</summary>
    [Fact]
    public void ATasteMakesTraitsAndBackgroundsCommoner()
    {
        Taste taste = new([new("proud"), new("greedy")], [new("smith")], 5);
        Unit[] plain = [.. _game.All(_game.Make(1_500, AMerc))], tasted = [.. _game.All(_game.Make(1_500, AMerc with { Taste = taste }))];
        foreach (Key<Trait> trait in taste.Traits)
            Assert.InRange(Times(who => who.Traits.Contains(trait)), 2.5, 5);
        Assert.InRange(Times(who => who.Background.Name == "smith"), 2.5, 5);
        Assert.InRange(Times(who => who.Gender == Gender.Woman), 0.9, 1.1);

        double Times(Func<Unit, bool> which) => tasted.Count(which) / (double)plain.Count(which);
    }

    [Fact]
    public void AMaybeHoldsForTwoInFive() => Assert.InRange(
        _game.All(_game.Make(1_000, AMerc with { Leans = [new BackgroundLean(new("maybe"), new("jailer"))] })).Count(who => who.Background.Name == "jailer"), 350, 480);

    [Fact]
    public void NobodyIsPromisedMoreThanSomebodyCanBe()
    {
        Seq<Lean> tooMuch = [.. _game.Now.Defs<Skill>().Select(skill => new SkillLean(Surely, skill.Key, Star.Of(3))), .. _game.Now.Defs<Trait>().Select(trait => new TraitLean(Surely, trait.Key))];
        foreach (Unit who in _game.All(_game.Make(20, AMerc with { Leans = tooMuch })))
        {
            Star[] stars = [.. _game.Now.SkillsOf(who.Id).Values.Select(skill => skill.Star).Where(star => star > Star.Lowest)];
            Assert.Equal(7, stars.Length);
            Assert.Equal((3, 3), (who.Traits.Count(trait => _game.Now.Def(trait).Group is TraitGroup.Body or TraitGroup.Looks), who.Traits.Count(trait => _game.Now.Def(trait).Group == TraitGroup.Personality)));
        }
    }

    [Fact]
    public void ACaptivesLookGoesByHowTheyBearIt() => Assert.All(_game.All(_game.Make(200, ACaptive)), who =>
    {
        Look look = _game.Now.Def(who.Look);
        Assert.Equal(Standing.Thrall, look.For);
        Assert.Contains(_game.Now.DispositionOf(who.Id), look.Dispositions);
    });

    [Fact]
    public void ThePlayerMayWantAnOrientationMoreCommon()
    {
        _game.Must(new SetOrientations(ImmutableSortedDictionary<Key<Trait>, Key<Commonness>>.Empty.Add(new("gay"), new("lots"))));
        Assert.InRange(_game.All(_game.Make(2_000, AMerc)).Count(who => who.Traits.Contains(new("gay"))), 505, 670); // 29.4%
    }

    [Fact]
    public void AllTheSameIsAsItWas()
    {
        _game.Must(new SetOrientations(_game.Now.Defs<Trait>().Where(trait => trait.Group == TraitGroup.Orientation).ToImmutableSortedDictionary(trait => trait.Key, _ => new Key<Commonness>("extreme"))));
        Assert.InRange(_game.All(_game.Make(2_000, AMerc)).Count(who => who.Traits.Contains(new("straight"))), 1_745, 1_855);
    }

    [Fact]
    public void SettingsThatMeanNothingAreRefused()
    {
        Assert.Equal("units/no-orientation", _game.Refused(new SetOrientations(ImmutableSortedDictionary<Key<Trait>, Key<Commonness>>.Empty.Add(new("proud"), new("lots")))));
        Assert.Equal("units/nobody-shown", _game.Refused(new SetShownPeople([])));
    }

    [Fact]
    public void ElevenHundredOfOneKindHaveElevenHundredNames()
    {
        Unit[] people = [.. _game.All(_game.Make(1_100, AMerc with { Leans = [new PeopleLean(Surely, new("southerner")), new GenderLean(Surely, Gender.Woman)] }))];
        Assert.Equal(1_100, people.Select(who => who.Name.Given).Distinct(StringComparer.OrdinalIgnoreCase).Count());
        Assert.All(people, who => Assert.Contains(_game.Now.Def(who.NameList).Family, family => family == who.Name.Family));
    }

    [Fact]
    public void AGameWithoutNamesLeftGoesOn()
    {
        // 178 + 246 + 168 + 538 women's names in the South.
        Unit[] people = [.. _game.All(_game.Make(1_200, AMerc with { Leans = [new PeopleLean(Surely, new("southerner")), new GenderLean(Surely, Gender.Woman)] }))];
        Assert.Equal(1_200, people.Select(who => who.Name).Distinct().Count());
    }

    [Fact]
    public void TheyAreTheSameWheneverTheyAreMade()
    {
        TestGame later = New();
        later.WaitUntil(9);
        Unit one = _game.All(_game.Make(1, AMerc)).Single(), same = later.All(later.Make(1, AMerc)).Single();
        Assert.Equal((one.Name, one.Look, one.MainSkill, one.Background, one.Traits), (same.Name, same.Look, same.MainSkill, same.Background, same.Traits));
    }
}
