using Misfits.Calendar;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Needs;
using Misfits.Testing;
using Misfits.Units;
using Xunit;
using static Misfits.TestCompany.Company;

namespace Misfits.Views.Tests;

public sealed class TopicsTests
{
    [Fact]
    public void EverythingThatCanBeAskedAboutHasAnAnswer()
    {
        TestGame game = New(Farm, Prison);
        game.Joins(Standing.Merc, "nature");
        Reading now = game.Now;
        Topic[] all =
        [
            .. now.Defs<Trait>().Select(trait => new Topic.OfMark(now.TraitMark(trait.Key).Kind, trait.Key.Name, Gender.Woman)),
            .. now.Defs<Background>().Select(was => new Topic.OfMark(MarkKind.Background, was.Key.Name, Gender.Man)),
            .. now.Defs<Style>().Select(style => new Topic.OfMark(MarkKind.Style, style.Key.Name, Gender.Man)),
            .. now.Defs<People>().Select(people => new Topic.OfPeople(people.Key)),
            .. now.Defs<AttributeKind>().Select(attribute => new Topic.OfAttribute(attribute.Key)),
            .. now.Defs<Skill>().Select(skill => new Topic.OfSkill(skill.Key)),
            .. now.Defs<InjuryKind>().Select(injury => new Topic.OfInjury(injury.Key, Star.Lowest, 1)),
            .. now.Defs<MoodKind>().Select(mood => new Topic.OfMood(mood.Key, null)),
            .. now.Defs<BuildingKind>().Select(building => new Topic.OfBuilding(building.Key)),
            .. now.Defs<Need>().Select(need => new Topic.OfNeed(need.Key)),
            .. now.Defs<Misfits.Factions.Faction>().Select(faction => new Topic.OfFaction(faction.Key)),
            .. now.Defs<Misfits.Quests.QuestCondition>().Select(condition => new Topic.OfCondition(condition.Key)),
            new Topic.OfOwnBonus(new("museum")),
            .. now.Defs<Misfits.Epithets.Epithet>().Select(epithet => new Topic.OfEpithet(epithet.Key)),
            .. now.Defs<UpgradeKind>().Select(upgrade => new Topic.OfUpgrade(upgrade.Key)),
            .. now.Defs<Misfits.Items.ItemKind>().Where(item => item.Stars.Count == 0 && item.NamesSkill == Misfits.Items.NamesSkill.Never).Select(item => new Topic.OfItem(new(item.Key))),
        ];
        FortPageView page = now.FortPageView(null);
        Assert.All(all, topic => Assert.Equal(topic, now.TopicView(topic, page, null).Topic));
        // Whatever is asked about says more than its name. What stands from the first day is never asked about before it is built.
        Assert.All(all.OfType<Topic.OfBuilding>().Where(topic => !now.Def(topic.Building).FromStart), topic => Assert.NotEqual(0, now.TopicView(topic, page, null) is var view ? view.Facts.Count + view.More.Count : 0));
    }

    [Fact]
    public void ATraitSaysWhatItChangesAndWhomItClashesWith()
    {
        TestGame game = New(Farm);
        TopicView brave = game.Now.TopicView(new Topic.OfMark(MarkKind.Character, "brave", Gender.Man), game.Now.FortPageView(null), null);
        Assert.Equal([Feel.Good, Feel.Bad, Feel.Good, Feel.Plain], brave.Facts.Select(fact => fact.Feel));
        Assert.Equal(new Topic.OfMark(MarkKind.Character, "craven", Gender.Man), brave.Facts[^1].Is);
        // The Colosseum isn't built.
        Assert.True(brave.Facts[2].IsLocked);
    }

    [Fact]
    public void WhoHasASkillStandsThereTheBestFirst()
    {
        TestGame game = New(Farm);
        game.JoinsPlain(Standing.Merc, "nature", 3);
        Id<Unit> best = game.JoinsPlain(Standing.Merc, "nature", 12);
        TopicView nature = game.Now.TopicView(new Topic.OfSkill(new("nature")), game.Now.FortPageView(null), null);
        Assert.Equal(best, nature.Who[0].Who.Unit);
        Assert.Contains(nature.Facts, fact => fact is { Is: Topic.OfBuilding { Building: var farm }, IsLocked: false } && farm == Farm);
    }

    /// <summary>What lies on the quests is told with where it lies and for how long.</summary>
    [Fact]
    public void AConditionSaysWhatItChangesAndHowLongItLasts()
    {
        TestGame game = New(Farm);
        game.Do(change => Misfits.Quests.Lying.Lay(change, new(new("blood-moon"), change.Now.Week() + 2)));
        TopicView moon = game.Now.TopicView(new Topic.OfCondition(new("blood-moon")), game.Now.FortPageView(null), null);
        Assert.Equal([Feel.Bad, Feel.Good, Feel.Plain], moon.Facts.Select(fact => fact.Feel));
        Assert.Equal(new FactNumber.Much(Amount.Of(3)), moon.Facts[^1].Number);
    }

    [Fact]
    public void AMoodIsAskedAboutAsItWeighsOnThem()
    {
        TestGame game = New(Farm);
        Id<Unit> sad = game.JoinsPlain(Standing.Merc, "nature", 8);
        game.Do(change => change.GiveMood(sad, new("divorced")));
        game.Do(NeedsModule.SetSpirits);
        SpiritsReason why = Assert.Single(game.Now.PersonPage(sad).Spirits!.Why, reason => reason.Is is Topic.OfMood);
        TopicView mood = game.Now.TopicView(why.Is!, game.Now.FortPageView(null), null);
        Assert.Equal(new FactNumber.Change(why.Points), mood.Facts[0].Number);
        Assert.Equal(Feel.Bad, mood.Facts[0].Feel);
        Assert.Equal(sad, Assert.Single(mood.Who).Who.Unit);
    }
}
