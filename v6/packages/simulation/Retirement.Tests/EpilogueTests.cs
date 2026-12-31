using Misfits.Asks;
using Misfits.Core;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Xunit;

namespace Misfits.Retirement.Tests;

public sealed class EpilogueTests
{
    private readonly TestGame _game = PostGame.New();

    [Fact]
    public void ItIsMadeOnceAndForGood()
    {
        Id<Unit> ann = _game.Veteran("cooking", 17);
        _game.Must(new Retire(ann));
        Epilogue epilogue = _game.Now.EpilogueOf(ann)!;
        WrittenLetter letter = Assert.IsType<WrittenLetter>(epilogue.Letter);
        Assert.Equal((new Key<Skill>("cooking"), true), (letter.Life.BestSkill, letter.Life.IsMaster));
        Life life = _game.Now.Def(letter.Voice).LivesOf(letter.Life.BestSkill, isMaster: true)[letter.Life.Number];
        Assert.Equal((life.Job, life.Home), (epilogue.Job, epilogue.Home));
        Assert.Contains(epilogue.Zone, _game.Now.Def(life.Home).Zones);
        Assert.StartsWith($"retirement/jobs/{life.Job}/retires-", Assert.IsType<Phrase>(epilogue.Title).Line.Key, StringComparison.Ordinal);
        Assert.Equal([new Slot("name", new Somebody(ann))], ((Phrase)epilogue.Title).Line.With);

        _game.Must(new Stay(ann));
        Assert.Null(_game.Now.NewsOfRetirement(2).Leaver);
        _game.EndAWeek();
        _game.Knows(ann, "mining", 20);
        _game.Must(new Retire(ann));
        Assert.Equal((epilogue, ann), (_game.Now.EpilogueOf(ann), _game.Now.NewsOfRetirement(3).Leaver!.Unit));
        _game.SaveAndLoad();
        Assert.Equal(epilogue, _game.Now.EpilogueOf(ann));
    }

    [Theory]
    [InlineData(14, false)]
    [InlineData(15, true)]
    public void AMasterLeadsAGranderLife(int level, bool isMaster)
    {
        Id<Unit> ann = _game.Veteran("smithing", level);
        _game.Must(new Retire(ann));
        Assert.Equal(isMaster, ((WrittenLetter)_game.Now.EpilogueOf(ann)!.Letter).Life.IsMaster);
    }

    [Fact]
    public void AtWorkOnlyInTheCraftTheyWereDrawnWith()
    {
        Id<Unit> smith = _game.Veteran();
        Key<Look> look = _game.Now.Defs<Look>().First(one => one.Skill?.Name == "smithing").Key;
        _game.Becomes(smith, who => who with { Look = look });
        Assert.Equal(
            (HomePose.Work, HomePose.Idle, HomePose.Rest),
            (Pose("blacksmith", HomePose.Work), Pose("baker", HomePose.Work), Pose("baker", HomePose.Rest)));
        Key<Look> fighter = _game.Now.Defs<Look>().First(one => one.Style is { } style && _game.Now.Def(style).Class.Name == "melee").Key;
        _game.Becomes(smith, who => who with { Look = fighter });
        Assert.Equal((HomePose.Work, HomePose.Idle), (Pose("sword-teacher", HomePose.Work), Pose("retiree", HomePose.Work)));

        HomePose Pose(string job, HomePose pose) => Epilogues.PoseOf(_game.Now, smith, new(job), pose);
    }

    [Fact]
    public void ACommonGreetingComesTwiceOnlyWhenAllWereRead()
    {
        Id<Unit> ann = _game.Veteran();
        Unit who = _game.Now.Unit(ann);
        int all = _game.Now.Defs<LetterVoice>().Single(voice => (voice.Archetype, voice.Gender) == (who.Archetypes[0], who.Gender)).Greetings;
        List<int?> greetings = [];
        while (greetings.OfType<int>().Count() < all)
        {
            Id<Unit> other = _game.Veteran();
            _game.Becomes(other, one => one with { Archetypes = who.Archetypes, Gender = who.Gender });
            _game.Do(change => change.WriteEpilogue(other, []));
            greetings.Add(((WrittenLetter)_game.Now.EpilogueOf(other)!.Letter).Greeting);
        }
        Assert.Equal(all, greetings.OfType<int>().Distinct().Count());
        Assert.InRange(greetings.Count(greeting => greeting is null), all / 3, all * 3);
    }

    [Fact]
    public void ALetterTellsTheRarest()
    {
        Seq<Remembered> lived =
        [
            Memory("joined", MemoryRarity.Legendary), Memory("raid", MemoryRarity.Uncommon), Memory("best-friends", MemoryRarity.Uncommon), Memory("level", MemoryRarity.Uncommon),
            Memory("star", MemoryRarity.Epic), Memory("first-good", MemoryRarity.Rare),
        ];
        // The designer's own example, with a raid besides.
        Assert.Equal(["joined", "star", "best-friends"], Told(lived));
        // More than five, and two of one kind.
        Assert.Equal(["engaged", "joined", "love", "married", "star"], Told(
        [
            Memory("best-friends", MemoryRarity.Uncommon), Memory("love", MemoryRarity.Rare), Memory("married", MemoryRarity.Legendary), Memory("joined", MemoryRarity.Legendary), Memory("star", MemoryRarity.Epic, "a"),
            Memory("engaged", MemoryRarity.Epic), Memory("star", MemoryRarity.Epic, "b"),
        ]).Order(StringComparer.Ordinal));
        // Too little to tell: others that are rare, then one last resort, then anything uncommon.
        Assert.Equal(["joined", "made-up", "raid"], Told([Memory("raid", MemoryRarity.Uncommon), Memory("level", MemoryRarity.Uncommon), Memory("made-up", MemoryRarity.Rare), Memory("joined", MemoryRarity.Legendary)]));
        Assert.Equal(2, Told([Memory("raid", MemoryRarity.Uncommon), Memory("won-nightmare", MemoryRarity.Uncommon), Memory("level", MemoryRarity.Uncommon)]).Length);
        Assert.Empty(Told([Memory("level", MemoryRarity.Common)]));
    }

    [Fact]
    public void AmongEquallyRareOnesChanceDecides()
    {
        Seq<Remembered> lived = [.. new[] { "star", "new-skill", "engaged", "divorced", "birth", "epithet", "thrall" }.Select(kind => Memory(kind, MemoryRarity.Epic))];
        string[][] letters = [.. Enumerable.Range(0, 20).Select(number => Told(lived, number))];
        Assert.All(letters, letter => Assert.Equal(5, letter.Length));
        Assert.True(letters.Select(letter => string.Join(",", letter)).Distinct().Count() > 5);
        Assert.All(letters, letter => Assert.Equal(lived.Select(one => one.Of.Name).Where(letter.Contains), letter)); // the older one first
    }

    [Fact]
    public void WhetherTheAiAnswersMovesNobodysLuck()
    {
        Id<Unit> ann = _game.Veteran();
        TestGame other = _game.Copy();
        _game.Must(new Retire(ann));
        other.Must(new Retire(ann));
        other.Must(new AnswerRequest(other.Asked<EpilogueDealt>(ann)!.Id, [new("title", "Off She Goes")]));
        Assert.Equal(_game.Now.EpilogueOf(ann), other.Now.EpilogueOf(ann)); // a title alone is no life
        Id<Unit> next = _game.Veteran();
        Assert.Equal(next, other.Veteran());
        Assert.Equal(_game.Now.Unit(next).Attributes, other.Now.Unit(next).Attributes);
    }

    private Remembered Memory(string kind, MemoryRarity rarity, string about = "") => _game.Memory(kind, rarity, about);

    private string[] Told(Seq<Remembered> lived, int number = 0)
    {
        Seq<Remembered> told = [];
        _game.Do(change => told = Remembering.WhatALetterTells(change.Now, change.Dice("test", number), lived));
        return [.. told.Select(one => one.Of.Name)];
    }
}
