using Misfits.Asks;
using Misfits.Core;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Xunit;
using static Misfits.Epithets.Tests.Doings;

namespace Misfits.Epithets.Tests;

public sealed class EarningTests
{
    private static readonly Key<Epithet> Genius = new("the-genius"), Jack = new("jack-of-all-trades"), MasterCook = new("master-of-cooking"), MasterOfLore = new("master-of-lore");

    private readonly TestGame _game = Company.New();

    [Fact]
    public void WhatOnlyOneCanHaveGoesToWhoWasHereLonger()
    {
        Id<Unit> ann = _game.Joins(Standing.Merc);
        _game.NextWeek();
        Id<Unit> ben = _game.Joins(Standing.Merc);
        foreach (Id<Unit> unit in new[] { ben, ann }) _game.HasOnly(unit, [.. AtLevel(18, 6)]);
        Seq<EpithetEarned> earned = _game.Ends();
        Assert.Equal([new EpithetEarned(ann, Jack, IsFirst: true)], earned.Where(one => one.Epithet == Jack));
        Assert.DoesNotContain(_game.Ends(), one => one.Epithet == Jack);
        Assert.Equal(ann, _game.Now.FirstOf(Jack)!.Unit);
    }

    [Fact]
    public void AMasterOfSomethingCanBeSeveral()
    {
        Id<Unit> ann = Cook(), ben = Cook();
        Assert.Equal([new EpithetEarned(ann, MasterCook, IsFirst: true), new EpithetEarned(ben, MasterCook, IsFirst: false)], _game.Ends().Where(one => one.Epithet == MasterCook));
        Assert.NotEqual(NameOf(ann), NameOf(ben));
    }

    [Fact]
    public void NobodyIsCalledLikeSomebodyWhoIsStillKnown()
    {
        Id<Unit>[] cooks = [Cook(), Cook(), Cook()];
        _game.Ends();
        Nickname[] names = [.. cooks.Select(NameOf)];
        Assert.Equal(3, names.Distinct().Count());
        Assert.Equal(new NameInTheList(MasterCook), names[2]);
        // Whoever is gone for good gives theirs back.
        _game.Do(change => change.Leave(cooks[0], Departure.Dismissed));
        Id<Unit> late = Cook();
        _game.Ends();
        Assert.Equal(names[0], NameOf(late));
    }

    [Fact]
    public void TheNewestIsShownUntilThePlayerPicks()
    {
        Id<Unit> ann = Cook();
        _game.Ends();
        Assert.Equal("epithets/nothing-picked", _game.Refused(new ShowNewestEpithet(ann)));
        Assert.Equal("epithets/not-earned", _game.Refused(new ShowEpithet(ann, Jack)));
        _game.Must(new ShowEpithet(ann, MasterCook));
        _game.HasOnly(ann, ("cooking", 5, 21), ("lore", 5, 21));
        _game.Ends();
        Assert.Equal(MasterCook, _game.Now.EpithetOf(ann)!.Epithet);
        _game.Must(new ShowNewestEpithet(ann));
        Assert.Equal(_game.Now.EpithetsOf(ann)[^1], _game.Now.EpithetOf(ann));
        Assert.Contains(_game.Now.EpithetsOf(ann), one => one.Epithet == MasterOfLore);
        Assert.Contains(_game.Now.EpithetsOf(ann), one => one.Epithet == Genius);
    }

    [Fact]
    public void ADeedOfTheQuestWaitsForTheEndOfTheWeek()
    {
        Id<Unit> ann = _game.JoinsPlain(Standing.Merc, "cooking", 5);
        _game.ComesHome(_game.AQuest(Hard, ann).Tries(ann, "lore", isPassed: true, Share.Percent(1)));
        Assert.Equal(["against-the-odds"], _game.Now.DeedsOf(ann)!.Done.Select(one => one.Name));
        Assert.Empty(_game.Now.EpithetsOf(ann));
        _game.SaveAndLoad();
        Assert.Contains("against-the-odds", _game.EndsWith(ann));
        Assert.Empty(_game.Now.DeedsOf(ann)!.Done);
        Assert.Empty(_game.Ends());
    }

    [Fact]
    public void WhoeverRetiresKeepsTheirs()
    {
        Id<Unit> ann = Cook();
        _game.Ends();
        Seq<Earned> before = _game.Now.EpithetsOf(ann);
        Deeds deeds = _game.Now.DeedsOf(ann)!;
        _game.Do(change => change.SetLeaving(ann, Departure.Retired));
        _game.Do(UnitsModule.LeaversGo);
        _game.NextWeek();
        Assert.Equal(Standing.Retired, _game.Now.Unit(ann).Standing);
        Assert.Equal(before, _game.Now.EpithetsOf(ann));
        Assert.Equal(deeds, _game.Now.DeedsOf(ann));
        Id<Unit> ben = Cook();
        _game.Ends();
        Assert.NotEqual(NameOf(ann), NameOf(ben));
        _game.Do(change => change.Return(ann));
        Assert.Equal(deeds, _game.Now.DeedsOf(ann));
    }

    [Fact]
    public void WhoeverLeavesForGoodDoesNoMoreDeeds()
    {
        Id<Unit> ann = Cook();
        _game.Ends();
        _game.Do(change => change.Leave(ann, Departure.Dismissed));
        Assert.Null(_game.Now.DeedsOf(ann));
        Assert.Equal(ann, _game.Now.FirstOf(MasterCook)!.Unit);
    }

    [Fact]
    public void TheirFirstKillIsNewForAWeek()
    {
        Id<Unit> ann = _game.JoinsPlain(Standing.Merc, "cooking", 5);
        _game.ComesHome(_game.AQuest(Hard, ann).Struck(ann, 1));
        _game.NextWeek();
        Assert.True(IsNew());
        _game.ComesHome(_game.AQuest(Hard, ann).Struck(ann, 1));
        _game.NextWeek();
        Assert.False(IsNew());

        bool IsNew() => _game.Now.Holds([new FirstKillJustNow(UnitsModule.A)], Cast.Nobody.With(UnitsModule.A, ann));
    }

    [Fact]
    public void TheAiMayNameThem()
    {
        Id<Unit> ann = Cook(), ben = Cook();
        _game.Ends();
        Request asked = Asked(ann);
        NicknameDealt dealt = Assert.IsType<NicknameDealt>(asked.Dealt);
        Assert.Equal((MasterCook, "cooking", 2), (dealt.Deed, dealt.Craft, dealt.Like.Count));
        _game.Must(new AnswerRequest(asked.Id, [new("name", "Stockpot")]));
        Assert.Equal(new NicknameFromAi("Stockpot"), NameOf(ann));
        Nickname written = NameOf(ben);
        _game.Must(new AnswerRequest(Asked(ben).Id, [new("name", "stockpot")]));
        Assert.Equal(written, NameOf(ben));

        Request Asked(Id<Unit> unit) => _game.Now.RequestOf<NicknameDealt>(new NicknameOf(unit, MasterCook))!;
    }

    /// <summary>It is earned while a week ends, and the week after is the one that waits for the name.</summary>
    [Fact]
    public void TheAiHasAWeekForIt()
    {
        Id<Unit> ann = Cook();
        EndOfWeek();
        Assert.Equal(RequestState.Open, Asked()!.State);
        EndOfWeek();
        Assert.Null(Asked());

        void EndOfWeek()
        {
            _game.Do(AsksModule.RoundBegins);
            _game.Ends();
            _game.Do(AsksModule.OldOnesClose);
        }

        Request? Asked() => _game.Now.RequestOf<NicknameDealt>(new NicknameOf(ann, MasterCook));
    }

    [Fact]
    public void WhoTheyAreIsNotWhatTheyDid()
    {
        Id<Unit> ann = _game.JoinsPlain(Standing.Merc, "cooking", 5);
        _game.Becomes(ann, who => who with { WeeksAway = -400 });
        _game.Ends();
        Assert.Null(Assert.IsType<NicknameDealt>(_game.Now.RequestOf<NicknameDealt>(new NicknameOf(ann, new("twenty-years")))!.Dealt).Deed);
    }

    [Fact]
    public void FewAreEarnedAtFirst()
    {
        for (int one = 0; one < 20; one++) _game.Joins(one % 2 == 0 ? Standing.Merc : Standing.Thrall);
        Assert.Empty(_game.Ends());
    }

    private Nickname NameOf(Id<Unit> cook) => _game.Now.EpithetsOf(cook).Single(one => one.Epithet == MasterCook).Name;

    /// <summary>A master of cooking, always somebody of the same kind.</summary>
    private Id<Unit> Cook()
    {
        Id<Unit> unit = _game.JoinsPlain(Standing.Merc, "cooking", 21);
        _game.Becomes(unit, who => who with { Archetypes = [new("bard")], Gender = Gender.Man });
        return unit;
    }

    private IEnumerable<(string, double, int)> AtLevel(int level, int count) => _game.Now.Defs<Skill>().Where(skill => skill.Group != SkillGroup.Combat).Take(count).Select(skill => (skill.Key.Name, 5.0, level));
}
