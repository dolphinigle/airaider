using System.Collections.Immutable;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Modules;
using Misfits.Needs;
using Misfits.Records;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Misfits.Work;
using Xunit;

namespace Misfits.NewGame.Tests;

/// <summary>Who the player will be (docs/design/v6-modules/NewGame.md, part 10).</summary>
public sealed class YourselfTests
{
    private static readonly TestGame Before = new(GameModules.All());
    private static readonly Key<Skill> Melee = new("melee"), Cooking = new("cooking"), Alchemy = new("alchemy"), Magic = new("magic");
    private static readonly Key<Trait> Strong = new("strong"), Weak = new("weak"), Brave = new("brave"), Craven = new("craven");
    private static readonly Key<AttributeKind> Charisma = new("charisma");

    private readonly TestGame _game = Chosen();

    private static TestGame Chosen(PlayedBefore? before = null, ulong seed = 7)
    {
        TestGame game = Before.Again(seed);
        game.Must(new NewCompany(before ?? YoungCompany.OneGoal));
        return game;
    }

    [Fact]
    public void EverythingIsFilledInAndOneClickBegins()
    {
        Assert.NotEmpty(_game.Now.CompanyName());
        _game.Must(new Begin());
        Unit you = _game.Now.Unit(Assert.Single(_game.Now.Mercs()));
        Assert.Equal((Units.Standing.Merc, true), (you.Standing, you.IsAvatar));
        Assert.False(_game.Now.IsChoosing());
        Assert.Equal("new-game/has-begun", _game.Refused(new RollYourself()));
        Assert.Equal("new-game/is-there", _game.Refused(new NewCompany(PlayedBefore.Nothing)));
    }

    [Fact]
    public void ARollKeepsTheWishAndBringsOneSkillOfFourStars()
    {
        Key<People> elf = new("elf");
        _game.Must(new WishFor(new(Gender.Woman, elf)));
        HashSet<string> names = [];
        for (int roll = 0; roll < 200; roll++)
        {
            _game.Must(new RollYourself());
            Unit you = _game.Now.Unit(_game.Now.You());
            Assert.Equal((Gender.Woman, elf), (you.Gender, you.People));
            Assert.Contains(_game.Now.SkillsOf(you.Id).Values, skill => skill.Star >= Star.Of(4));
            names.Add(you.Name.Given);
        }
        Assert.True(names.Count > 20);
    }

    [Fact]
    public void TheSamePressesBringTheSamePeople()
    {
        TestGame other = Chosen(), another = Chosen(seed: 8);
        foreach (TestGame game in new[] { _game, other, another })
            for (int roll = 0; roll < 5; roll++) game.Must(new RollYourself());
        Assert.Equal(Seen(_game), Seen(other));
        Assert.NotEqual(_game.Now.Unit(_game.Now.You()).Name, another.Now.Unit(another.Now.You()).Name);
    }

    [Fact]
    public void ANewPlayerCanBuyOneSkillOfFiveStarsAndSomethingSmall()
    {
        Make(choices => choices with { Skills = Stars((Melee, 10), (Cooking, 3)) });
        Assert.Equal(0, _game.Now.PointsLeft());
        Assert.Null(_game.Now.Refuse(new Begin()));

        Make(choices => choices with { Traits = [Strong] });
        Assert.Equal(-8, _game.Now.PointsLeft());
        Assert.Equal("new-game/too-dear", _game.Refused(new Begin()));

        Make(choices => choices with { Attributes = choices.Attributes.SetItem(Charisma, Amount.Of(6)) });
        Assert.Equal(0, _game.Now.PointsLeft());
        _game.Must(new Begin());
        Assert.Equal(Star.Highest, _game.Now.SkillsOf(_game.Now.Mercs()[0])[Melee].Star);
    }

    [Fact]
    public void TheWorstOneCanBeGivesSixtySixPointsBack()
    {
        int before = _game.Now.PointsLeft();
        _game.Must(new TakeYourself(IsMade: true));
        Make(choices => choices with
        {
            Attributes = choices.Attributes.Keys.ToImmutableSortedDictionary(attribute => attribute, _ => Amount.Of(5)),
            Traits = [Weak, new("frail"), new("very-ugly"), new("depressive")],
        });
        Assert.Equal(before + 66, _game.Now.PointsLeft());
    }

    [Fact]
    public void WhatNobodyCanBeIsRefused()
    {
        _game.Must(new TakeYourself(IsMade: true));
        Assert.Equal("new-game/too-few-stars", Refused(choices => choices with { Skills = Stars((Alchemy, 4)) }));
        Assert.Equal("new-game/too-few-stars", Refused(choices => choices with { Skills = Stars((Magic, 3)) }));
        Assert.Equal("new-game/too-many-traits", Refused(choices => choices with { Traits = [Brave, new("calm"), new("humble"), new("kind")] }));
        Assert.Equal("new-game/too-many-traits", Refused(choices => choices with { Traits = [Strong, new("tough"), new("nimble"), new("handsome")] }));
        Assert.Equal("new-game/too-many-traits", Refused(choices => choices with { Traits = [new("optimist"), new("sanguine")] }));
        Assert.Equal("new-game/opposites", Refused(choices => choices with { Traits = [Brave, Craven] }));
        Assert.Equal("new-game/opposites", Refused(choices => choices with { Traits = [new("handsome"), new("very-ugly")] }));
    }

    [Fact]
    public void AnotherTraitOrSkillBringsNoOtherFaceAndNoOtherName()
    {
        Make(choices => choices with { Skills = Stars((Melee, 8)) });
        Unit was = _game.Now.Unit(_game.Now.You());
        Attack fought = _game.Now.AttackOf(was.Id);
        Make(choices => choices with { Skills = choices.Skills.SetItem(Cooking, Star.Of(2)), Traits = [Brave] });
        Unit now = _game.Now.Unit(_game.Now.You());
        Assert.Equal((was.Name, was.Look, was.Archetypes[0], was.Background, was.Story), (now.Name, now.Look, now.Archetypes[0], now.Background, now.Story));
        Assert.Equal(fought, _game.Now.AttackOf(now.Id));

        Make(choices => choices with { Style = _game.Now.StylesFor(now.Id).First(style => style.Key != fought.Style).Key });
        Assert.Equal(was.Name, _game.Now.Unit(now.Id).Name);
        Assert.NotEqual(fought.Style, _game.Now.AttackOf(now.Id).Style);
    }

    [Fact]
    public void WhatIsSaidOfThemMovesNoNumber()
    {
        foreach (bool isMade in new[] { false, true })
        {
            _game.Must(new TakeYourself(isMade));
            Id<Unit> you = _game.Now.You();
            (Unit was, string seen) = (_game.Now.Unit(you), Seen(_game));
            (Attack attack, string skills, int left) = (_game.Now.AttackOf(you), string.Join(' ', _game.Now.SkillsOf(you)), _game.Now.PointsLeft());
            Look other = _game.Now.LooksFor(you).First(look => look.Key != was.Look);
            _game.Must(new DescribeYourself(new()
            {
                Name = new(" Isolde ", ""),
                Background = new("soldier"),
                Archetype = _game.Now.Defs<Archetype>().First(one => one.Key != was.Archetypes[0] && one.Fits(was.People, was.Gender)).Key,
                Orientation = new("asexual"),
                Look = other.Key,
                Body = _game.Now.Defs<Body>().First(body => body.Fits(was.Gender)).Key,
                Texts = Title("Queen").Add(new("biography"), "Born in a tent."),
            }));
            Unit now = _game.Now.Unit(you);
            Assert.Equal((new FullName("Isolde", ""), new Key<Background>("soldier"), other.Key), (now.Name, now.Background, now.Look));
            Assert.Equal("Born in a tent.", _game.Now.OwnWordsOf(you).Texts[new("biography")].Says);
            Assert.Equal((attack, skills, left, was.Height), (_game.Now.AttackOf(you), string.Join(' ', _game.Now.SkillsOf(you)), _game.Now.PointsLeft(), now.Height));
            Assert.Equal(was.Attributes, now.Attributes);
            Assert.Equal(was.Traits.Where(IsNoOrientation), now.Traits.Where(IsNoOrientation));

            _game.Must(new DescribeYourself(Flavor.None));
            Assert.Equal(seen, Seen(_game));
            Assert.Empty(_game.Now.OwnWordsOf(you).Texts);
        }

        bool IsNoOrientation(Key<Trait> trait) => _game.Now.Def(trait).Group != TraitGroup.Orientation;
    }

    /// <summary>But a look and a voice were those of somebody else.</summary>
    [Fact]
    public void WhatIsWrittenStaysWithTheNextRoll()
    {
        Unit was = _game.Now.Unit(_game.Now.You());
        _game.Must(new DescribeYourself(new() { Name = new("Ash", "Vale"), Look = _game.Now.LooksFor(was.Id)[0].Key, Archetype = was.Archetypes[0], Texts = Title("Queen") }));
        for (int roll = 0; roll < 30; roll++)
        {
            _game.Must(new RollYourself());
            Unit now = _game.Now.Unit(was.Id);
            Assert.Equal(new("Ash", "Vale"), now.Name);
            Assert.Equal("Queen", _game.Now.OwnWordsOf(was.Id).Texts[new("title")].Says);
            Assert.Equal((null, null), (_game.Now.SaidOfYou().Look, _game.Now.SaidOfYou().Archetype));
            Assert.True(_game.Now.Def(now.Archetypes[0]).Fits(now.People, now.Gender));
            Assert.Equal((now.Gender, now.People), (_game.Now.Def(now.Look).Gender, _game.Now.Def(now.Look).People));
        }
        Assert.Equal("units/no-name", _game.Refused(new DescribeYourself(new() { Name = new(" ", "Vale") })));
    }

    [Fact]
    public void AnIdeaForANameIsAnotherOneAndGoesWithThePersonItWasFor()
    {
        foreach (bool isMade in new[] { false, true })
        {
            _game.Must(new TakeYourself(isMade));
            Id<Unit> you = _game.Now.You();
            FullName was = _game.Now.Unit(you).Name;
            _game.Must(new DealYourName());
            FullName first = _game.Now.Unit(you).Name;
            _game.Must(new DealYourName());
            FullName second = _game.Now.Unit(you).Name;
            Assert.Equal(3, new[] { was, first, second }.Distinct().Count());
            if (isMade) Make(choices => choices with { Gender = choices.Gender == Gender.Man ? Gender.Woman : Gender.Man });
            else _game.Must(new RollYourself());
            Assert.NotEqual(second, _game.Now.Unit(you).Name);
            Assert.Null(_game.Now.SaidOfYou().Name);
        }
    }

    /// <summary>What was said of the one they rolled doesn't keep them from saying something of the one they make.</summary>
    [Fact]
    public void ALookOfTheOtherOneIsPassedOver()
    {
        Make(choices => choices with { Gender = Gender.Man });
        _game.Must(new TakeYourself(IsMade: false));
        _game.Must(new WishFor(new(Gender.Woman, null)));
        _game.Must(new RollYourself());
        _game.Must(new DescribeYourself(Flavor.None with { Look = _game.Now.LooksFor(_game.Now.You())[0].Key }));
        _game.Must(new TakeYourself(IsMade: true));
        _game.Must(new DescribeYourself(_game.Now.SaidOfYou() with { Name = new("Bo", "") }));
        Assert.Equal("Bo", _game.Now.Unit(_game.Now.You()).Name.Given);
    }

    /// <summary>Who plays for the first time rolls (D-1103 point 4542).</summary>
    [Fact]
    public void OnlyWhoHasDoneAGoalMakesAPersonOfTheirOwn()
    {
        TestGame first = Chosen(PlayedBefore.Nothing);
        Assert.Equal("new-game/needs-a-goal", first.Refused(new TakeYourself(IsMade: true)));
        first.Must(new RollYourself());
        Goal goal = first.Now.Defs<Goal>().First(one => one.Steps.Count > 1);
        string[] steps = [.. goal.Steps.Select(step => Kept.NameOf(new StepDone(goal.Key, step.Name)))];
        Assert.False(Kept.Of(first.Now, steps[1..], null).HasDoneAGoal);
        Chosen(Kept.Of(first.Now, steps, null)).Must(new TakeYourself(IsMade: true));
    }

    /// <summary>From scratch is from the one who was rolled, never more than the points pay, and the same face, name and life (D-1103 point 4552).</summary>
    [Fact]
    public void WhoeverTheDiceBroughtIsWhereOnesOwnBegins()
    {
        for (int roll = 0; roll < 30; roll++)
        {
            _game.Must(new RollYourself());
            Unit rolled = _game.Now.Unit(_game.Now.You());
            _game.Must(new BeginFromTheDice());
            _game.Must(new TakeYourself(IsMade: true));
            Unit made = _game.Now.Unit(_game.Now.You());
            Assert.NotEqual(rolled.Id, made.Id);
            Assert.Equal((rolled.Name, rolled.Gender, rolled.People, rolled.Background, rolled.Archetypes[0], rolled.Story), (made.Name, made.Gender, made.People, made.Background, made.Archetypes[0], made.Story));
            if (made.MainSkill == rolled.MainSkill && _game.Now.AttackOf(made.Id).Style == _game.Now.AttackOf(rolled.Id).Style) Assert.Equal(rolled.Look, made.Look);
            Assert.InRange(_game.Now.PointsLeft(), 0, int.MaxValue);
            Assert.False(_game.Now.HasOwnChoices());
            _game.Must(new TakeYourself(IsMade: false));
        }
        Make(choices => choices);
        Assert.True(_game.Now.HasOwnChoices());
    }

    /// <summary>Forty, three for a goal that is done and one for each epithet; a goal half done brings none yet.</summary>
    [Fact]
    public void WhatWasDoneBeforeBringsPointsAndDecorations()
    {
        Goal[] goals = [.. _game.Now.Defs<Goal>().Where(goal => goal.Steps.Count > 1 && goal.Wins is not null).Take(2)];
        PlayedBefore before = new([new(goals[0].Key, goals[0].Steps.Select(step => step.Name).ToSeq()), new(goals[1].Key, [goals[1].Steps[0].Name])], Epithets: 5, [goals[0].Wins!.Value]);
        TestGame game = Chosen(before);
        Assert.Equal(48, game.Now.Budget());
        game.Must(new Begin());
        Assert.True(game.Now.IsDone(goals[0].Key));
        Assert.Equal([goals[1].Steps[0].Name], game.Now.StepsDone(goals[1].Key));
        Assert.Contains(goals[0].Wins!.Value, game.Now.Chest());
    }

    /// <summary>Of twenty they use 20, 15 or 10.</summary>
    [Theory]
    [InlineData("hard", 100_000, 0)]
    [InlineData("normal", 75_000, 1)]
    [InlineData("easy", 50_000, 2)]
    public void HowHardTheGameIsChangesWhatPeopleUseAndHowManyThereCanBe(string difficulty, int uses, int more)
    {
        _game.Must(new PickDifficulty(new(difficulty)));
        _game.Must(new Begin());
        Assert.Equal(new Share(uses), _game.Now.Raise(NeedsModule.ByDifficulty, Share.All).Total);
        Assert.Equal(Amount.Of(5 + more), _game.Now.Raise(WorkModule.Manpower, Amount.Of(5)).Total);
    }

    [Fact]
    public void TheGameIsOnlyEverMadeEasier()
    {
        _game.Must(new PickDifficulty(new("normal")));
        Assert.Equal("new-game/only-easier", _game.Refused(new LowerDifficulty(new("easy"))));
        _game.Must(new Begin());
        Assert.Equal("new-game/only-easier", _game.Refused(new LowerDifficulty(new("hard"))));
        _game.Must(new LowerDifficulty(new("easy")));
        Assert.Equal("easy", _game.Now.GameDifficulty().Key.Name);
    }

    [Fact]
    public void WhatIsChosenIsSavedToo()
    {
        Make(choices => choices with { Skills = Stars((Melee, 8)) });
        string you = Seen(_game);
        _game.SaveAndLoad();
        Assert.Equal(you, Seen(_game));
        _game.Must(new Begin());
    }

    /// <summary>All of them in words, for an attribute is the same wherever it lies.</summary>
    private static string Seen(TestGame game)
    {
        Id<Unit> you = game.Now.You();
        return $"{game.Now.Unit(you)} {string.Join(' ', game.Now.Unit(you).Attributes)} {string.Join(' ', game.Now.SkillsOf(you))} {game.Now.AttackOf(you)}";
    }

    private static ImmutableSortedDictionary<Key<Skill>, Star> Stars(params (Key<Skill> Skill, int Halves)[] all) => all.ToImmutableSortedDictionary(one => one.Skill, one => new Star(one.Halves));

    private void Make(Func<SelfMade, SelfMade> set)
    {
        _game.Must(new TakeYourself(IsMade: true));
        _game.Must(new MakeYourself(set(_game.Now.ChoicesOf())));
    }

    private string? Refused(Func<SelfMade, SelfMade> set) => _game.Refused(new MakeYourself(set(_game.Now.ChoicesOf())));

    private static ImmutableSortedDictionary<Key<OwnText>, string> Title(string title) => ImmutableSortedDictionary<Key<OwnText>, string>.Empty.Add(new("title"), title);
}
