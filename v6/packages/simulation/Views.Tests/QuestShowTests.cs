using Misfits.Core;
using Misfits.Quests;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Misfits.Week;
using Xunit;

namespace Misfits.Views.Tests;

/// <summary>A quest as it is watched: every stop once, in order, each beginning where the last one left them, and every word said where it was said.</summary>
public sealed class QuestShowTests
{
    private static readonly Key<Skill>[] Fighters = [new("melee"), new("ranged"), new("magic")];

    private static (QuestShow Show, TestGame Game, Seq<Fact> Facts) Watched(bool isHopeless = false)
    {
        TestGame game = FullFort.LeavingFor(new("the-captured-fort"), Fighters);
        if (isHopeless)
            foreach ((Id<Unit> unit, Key<Skill> skill) in game.Now.PlanNow().Squad.SelectMany(goer => game.Now.SkillsOf(goer.Unit).Keys.Select(skill => (goer.Unit, skill))).ToArray()) game.Knows(unit, skill.Name, 1);
        Reading before = game.Copy().Now;
        Seq<Fact> facts = game.Must(new EndWeek());
        return (before.QuestShow(game.Now, facts)!, game, facts);
    }

    [Fact]
    public void TheStopsAreTheRoomsTheyCameTo()
    {
        (QuestShow show, _, Seq<Fact> facts) = Watched();
        Walk walk = facts.OfType<QuestEnded>().Single().Walk;
        Assert.Equal(Enumerable.Range(0, walk.Rooms), show.Stops.Select(stop => stop.Number));
        Assert.Equal(walk.Fights.Select(fight => fight.Room), show.Stops.OfType<FightStop>().Select(stop => stop.Number));
        Assert.Equal(walk.Checks.Select(check => (check.Room, check.By, check.IsPassed)), show.Stops.OfType<CheckStop>().Select(stop => (stop.Number, stop.By, stop.IsPassed)));
        Seq<Amount> hp = show.Squad.Select(goer => goer.Hp).ToSeq();
        foreach (StopView stop in show.Stops.AsEnumerable())
        {
            Assert.Equal(hp, stop.Hp);
            hp = stop.HpAfter;
        }
        Assert.Equal(walk.Squad.Select(walker => walker.Hp), hp);
        Assert.Equal(walk.End, show.Home.End);
    }

    [Fact]
    public void EveryWordIsHeardOnce()
    {
        (QuestShow show, TestGame game, _) = Watched();
        Spoken[] heard = [.. show.Leaving, .. show.Stops.SelectMany(stop => stop.Before.Concat(stop.After)), .. show.Home.Says];
        Assert.Equal(game.Now.TalkNow().Lines.Order(Comparer<Spoken>.Create((one, other) => string.CompareOrdinal($"{one}", $"{other}"))), heard.Order(Comparer<Spoken>.Create((one, other) => string.CompareOrdinal($"{one}", $"{other}"))));
        Assert.Contains(show.Leaving, line => line.When == SaidWhen.Shout);
    }

    [Fact]
    public void WoundsStandWhereTheyWereDealt()
    {
        (QuestShow show, _, Seq<Fact> facts) = Watched(isHopeless: true);
        StopView[] hurt = [.. show.Stops.Where(stop => stop.Wounds.Count > 0)];
        Assert.NotEmpty(hurt);
        Assert.All(hurt, stop => Assert.All(stop.Wounds, wound => Assert.Contains(show.Squad, goer => goer.Unit == wound.Unit)));
        Assert.False(show.Home.IsWon);
        Assert.Equal(facts.OfType<XpGained>().Where(one => one.From == Teacher.Quest).Select(one => one.Unit).Distinct().Order(), show.Home.Learned.Select(one => one.Unit).Order());
    }

    [Fact]
    public void PlayedAgainItIsTheSame() => Assert.Equal(Watched().Show, Watched().Show);

    [Fact]
    public void WithoutASquadThereIsNothingToWatch()
    {
        TestGame game = FullFort.LeavingFor(new("the-captured-fort"), Fighters);
        game.Must(new ClearSquad());
        Reading before = game.Copy().Now;
        Assert.Null(before.QuestShow(game.Now, game.Must(new EndWeek())));
    }
}
