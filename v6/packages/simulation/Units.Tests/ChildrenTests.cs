using System.Collections.Immutable;
using Misfits.Core;
using Misfits.Testing;
using Xunit;
using static Misfits.Units.Tests.UnitGame;

namespace Misfits.Units.Tests;

public sealed class ChildrenTests
{
    private static readonly Key<Skill> Melee = new("melee"), Cooking = new("cooking"), Lore = new("lore");
    private readonly TestGame _game = New();

    [Fact]
    public void AChildTakesAfterItsParents()
    {
        Passes father = Parent("orc", 700, "Grub", "orc", [new("brave"), new("very-handsome")], (Melee, Star.Of(4)), (Cooking, Star.Of(2)));
        Passes mother = Parent("elf", 1_300, "Vale", "elf", [new("craven"), new("ugly")], (Cooking, Star.Of(3)), (Lore, new Star(5))) with { Gender = Gender.Woman };
        Ticket[] children = Born(1_000, father, mother);
        Assert.InRange(children.Count(child => child.Inborn.Skills.GetValueOrDefault(Melee) >= Star.Of(4)), 440, 600);
        Assert.InRange(children.Count(child => child.Inborn.Skills.GetValueOrDefault(Cooking) >= Star.Of(2)), 710, 850);
        Assert.InRange(children.Count(child => child.Inborn.People.Name == "elf"), 430, 570);
        Assert.InRange(children.Count(child => child.Inborn.Gender == Gender.Woman), 430, 570);
        Assert.InRange(children.Count(child => child.Name.Family == "Grub"), 430, 570);
        Assert.All(children, child =>
        {
            Assert.All(child.Inborn.Attributes.Values, points => Assert.Contains(points, new[] { new Amount(700), new Amount(1_300) }));
            Assert.Equal(child.Inborn.People.Name, child.NameList.Name);
            // Of brave and craven one, by a coin; so with their faces.
            Assert.InRange(child.Inborn.Traits.Count(trait => trait.Name is "brave" or "craven"), 0, 1);
            Assert.InRange(child.Inborn.Traits.Count(trait => _game.Now.Def(trait).Group == TraitGroup.Looks), 0, 1);
        });
        Assert.InRange(children.Count(child => child.Inborn.Traits.Contains(new("brave"))), 340, 480);
        Assert.InRange(children.Count(child => child.Inborn.Traits.Contains(new("craven"))), 340, 480);
        Assert.Equal(1_000, children.Select(child => child.Name.Given).Distinct().Count());
    }

    [Fact]
    public void AChildIsOfAGenderThePlayerShows()
    {
        _game.Must(new SetShownPeople([Gender.Man]));
        Passes father = Parent("elf", 1_000, "Vale", "elf", []), mother = father with { Gender = Gender.Woman };
        Assert.All(Born(50, father, mother), child => Assert.Equal(Gender.Man, child.Inborn.Gender));
        // Two women have a daughter all the same, and two men a son.
        Assert.All(Born(50, mother, mother), child => Assert.Equal(Gender.Woman, child.Inborn.Gender));
        Assert.All(Born(50, father, father), child => Assert.Equal(Gender.Man, child.Inborn.Gender));
    }

    [Fact]
    public void AParentPassesOnWhatTheyWereBornWith()
    {
        Id<Unit> parent = _game.Make(1, AMerc with { Leans = [new TraitLean(Surely, new("scarred")), new TraitLean(Surely, new("proud")), new SkillLean(Surely, Lore, Star.Of(3))] })[0];
        Unit who = _game.Now.Unit(parent);
        Passes passes = _game.Now.WhatIsPassedOn(parent);
        Assert.Contains(new Key<Trait>("scarred"), who.Traits);
        Assert.DoesNotContain(passes.Traits, trait => trait.Name is "scarred" or "straight" or "gay" or "bisexual" or "asexual" or "tall" or "short");
        Assert.Contains(new Key<Trait>("proud"), passes.Traits);
        Assert.True(passes.Skills[Lore] >= Star.Of(3));
        Assert.DoesNotContain(passes.Skills.Values, star => star == Star.Lowest);
        Assert.Equal((who.Attributes, who.Name.Family, who.NameList), (passes.Attributes, passes.Family, passes.NameList));
    }

    [Fact]
    public void WhoComesHomeIsWhoWasBorn()
    {
        Passes parent = Parent("southerner", 1_200, "Vale", "mediterranean", [new("proud")], (Melee, Star.Of(5)));
        Ticket ticket = Born(1, parent, parent)[0];
        _game.WaitUntil(30);
        Id<Unit>[] grown = new Id<Unit>[60];
        _game.Do(change =>
        {
            for (int one = 0; one < grown.Length; one++)
            {
                grown[one] = change.Make(ticket, From);
                change.Join(grown[one], Standing.Merc, Arrival.BornHere);
            }
        });
        Assert.All(_game.All(grown), who =>
        {
            Assert.Equal((ticket.Inborn.Gender, ticket.Inborn.People, ticket.Name, ticket.NameList, 30), (who.Gender, who.People, who.Name, who.NameList, who.Joined));
            Assert.Equal(ticket.Inborn.Attributes, who.Attributes);
            Assert.Equal(ticket.Inborn.Skills, _game.Now.SkillsOf(who.Id).ToImmutableSortedDictionary(skill => skill.Key, skill => skill.Value.Star));
            Assert.Equal(ticket.Inborn.Traits, who.Traits.Where(trait => _game.Now.Def(trait).Group != TraitGroup.Height));
            Assert.All(_game.Now.SkillsOf(who.Id).Values, skill => Assert.Equal(1, skill.Level));
            // Never one of the few whose background goes with nothing they can do.
            Assert.Contains(_game.Now.Def(who.Background).Suits, skill => ticket.Inborn.Skills.ContainsKey(skill));
        });
    }

    [Fact]
    public void AChildLooksLikeNobodyElseHere()
    {
        Passes parent = Parent("southerner", 1_200, "Vale", "mediterranean", [new("proud")], (Melee, Star.Of(5)));
        Ticket ticket = Born(1, parent, parent)[0];
        Dictionary<LookGroup, HashSet<Key<Look>>> worn = [];
        for (int one = 0; one < 30; one++)
        {
            Id<Unit> child = default;
            _game.Do(change =>
            {
                child = change.Make(ticket, From);
                change.Join(child, Standing.Merc, Arrival.BornHere);
            });
            Look look = _game.Now.Def(_game.Now.Unit(child).Look);
            Seq<Look> group = _game.Now.At(Looks.Of, look.Group);
            if (!worn.TryGetValue(look.Group, out HashSet<Key<Look>>? taken)) worn[look.Group] = taken = [];
            Look[] free = [.. group.Where(one => !taken.Contains(one.Key))], kin = [.. free.Where(one => one.Heritage is { } heritage && _game.Now.Def(heritage).Lists.Contains(ticket.NameList))];
            if (free.Length > 0) Assert.Contains(look, kin.Length > 0 ? kin : free);
            taken.Add(look.Key);
        }
    }

    private Ticket[] Born(int howMany, Passes one, Passes other)
    {
        Ticket[] born = new Ticket[howMany];
        _game.Do(change =>
        {
            for (int child = 0; child < howMany; child++) born[child] = change.RollChild(change.Dice("birth", child), one, other);
        });
        return born;
    }

    private Passes Parent(string people, long points, string family, string names, Seq<Key<Trait>> traits, params (Key<Skill>, Star)[] skills) => new(
        new(people), Gender.Man, _game.Now.Defs<AttributeKind>().ToImmutableSortedDictionary(attribute => attribute.Key, _ => new Amount(points)), skills.ToImmutableSortedDictionary(skill => skill.Item1, skill => skill.Item2), traits, family, new(names));

    /// <summary>Two for fighting come beside what both parents pass on only while there is room for them.</summary>
    [Fact]
    public void NobodyIsBornWithMoreSkillsThanSomebodyCanHave()
    {
        Reading now = _game.Now;
        int most = now.The<UnitNumbers>().StarredSkills.Keys.Last();
        Seq<(Key<Skill>, Star)> promised = now.Defs<Skill>().Where(skill => skill.Group is not (SkillGroup.Combat or SkillGroup.Common)).Take(most).Select(skill => (skill.Key, Star.Of(2))).ToSeq();
        _game.Do(change =>
        {
            for (int number = 0; number < 200; number++)
                Assert.InRange(SkillDeal.Throw(change.Now, change.Dice("skills", number), promised).Count(skill => change.Now.Def(skill.Key).Group != SkillGroup.Common), 1, most);
        });
    }

    [Fact]
    public void NobodyIsBornWithAScar()
    {
        Passes parent = Parent("southerner", 1_200, "Vale", "mediterranean", []);
        Assert.All(Born(200, parent, parent), child => Assert.DoesNotContain(child.Inborn.Traits, trait => _game.Now.Def(trait).IsNotInherited));
    }
}
