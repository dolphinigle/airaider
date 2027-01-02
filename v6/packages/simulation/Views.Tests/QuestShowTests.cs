using Misfits.Core;
using Misfits.Fight;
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

    /// <summary>With three stars it does 65% of what the content says.</summary>
    [Fact]
    public void AStarredComplicationSaysWhatItDoesWithItsStars()
    {
        Reading reading = Company.New().Now;
        FoeMod tough = reading.Defs<FoeMod>().First(mod => mod.Does[0] is MoreHp), resistant = reading.Defs<FoeMod>().First(mod => mod.Does[0] is TakesLess { From.Count: 0 });
        Share with = reading.The<FoeNumbers>().With(Star.Of(3)) - Share.All;
        Assert.Equal(Line.Of("battle/mod/more-hp", ("more", ((MoreHp)tough.Does[0]).By * with)), reading.AboutMod(tough.Key, Star.Of(3)));
        Assert.Equal(Line.Of("battle/mod/takes-less", ("share", (Unrounded.One / (Share.All + ((TakesLess)resistant.Does[0]).By * with)).ToShare())), reading.AboutMod(resistant.Key, Star.Of(3)));
    }

    [Fact]
    public void AnAmbushSaysBothHowLongItLasts()
    {
        Reading reading = Company.New().Now;
        FoeMod ambush = reading.Defs<FoeMod>().Single(mod => mod.Does[0] is Ambushes);
        Ambushes does = (Ambushes)ambush.Does[0];
        Assert.Equal(Line.Of("battle/mod/ambushes", ("seconds", Amount.Of(does.Seconds)), ("withBoss", Amount.Of(does.SecondsWithBoss))), reading.AboutMod(ambush.Key));
    }

    [Fact]
    public void TheWayIsRetracedAsItWasWalked()
    {
        foreach (bool isHopeless in new[] { false, true })
        {
            (QuestShow show, _, Seq<Fact> facts) = Watched(isHopeless);
            Walk walk = facts.OfType<QuestEnded>().Single().Walk, traced = show.Walks[^1];
            Assert.Equal(show.Stops.Count + 1, show.Walks.Count);
            Assert.Equal((walk.Rooms, walk.Strength, walk.Gold, walk.Loot, walk.End, walk.Squad), (traced.Rooms, traced.Strength, traced.Gold, traced.Loot, traced.End, traced.Squad));
            Assert.Equal(walk.Fights.Select(fight => fight.Squad), traced.Fights.Select(fight => fight.Squad));
            Assert.Equal(show.Stops.Select(stop => stop.Hp), show.Walks.SkipLast(1).Select(one => one.Squad.Select(walker => walker.Hp).ToSeq()));
        }
    }

    [Fact]
    public void TheChanceGoesOnFromWhereTheyAre()
    {
        (QuestShow show, _, _) = Watched();
        TestGame game = FullFort.LeavingFor(new("the-captured-fort"), Fighters);
        Reading beside = game.Beside();
        Assert.Equal(beside.Get(Chances.OfSquad, (show.Quest.Id, show.Walks[0].Squad.Select(walker => new Goer(walker.Unit, walker.Item)).ToSeq()))!.Won, beside.Get(Chances.OnTheWay, new(show.Walks[0])));
        Assert.Equal(show.Home.IsWon ? Share.All : Share.None, beside.Get(Chances.OnTheWay, new(show.Walks[^1])));
        int last = show.Stops.AsEnumerable().Index().Last(stop => stop.Item is FightStop).Index;
        Walk at = show.Walks[last];
        int foes = ((FightStop)show.Stops[last]).Foes.Count;
        Share Won(Share left) => beside.Get(Chances.OnTheWay, new(at, Enumerable.Repeat(left, foes).ToSeq()));
        Assert.True(Won(Share.Percent(1)) >= Won(Share.All));
        // Nobody of them stands any more.
        Assert.Equal(Share.None, beside.Get(Chances.OnTheWay, new(at with { Squad = at.Squad.Select(walker => walker with { Hp = Amount.Zero }).ToSeq() }, Enumerable.Repeat(Share.All, foes).ToSeq())));
    }

    [Fact]
    public void EveryWordIsHeardOnce()
    {
        (QuestShow show, TestGame game, _) = Watched();
        Spoken[] heard = [.. show.Answers, .. show.Opinions, .. show.Stops.SelectMany(stop => stop.Before.Concat(stop.After)), .. show.Home.Says];
        Assert.Equal(game.Now.TalkNow().Lines.Order(Comparer<Spoken>.Create((one, other) => string.CompareOrdinal($"{one}", $"{other}"))), heard.Order(Comparer<Spoken>.Create((one, other) => string.CompareOrdinal($"{one}", $"{other}"))));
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
    public void AQuestBeginsWithWhatTwoOfThemThinkOfIt()
    {
        QuestShow show = Watched().Show;
        Assert.Equal(show.Squad.Select(goer => goer.Unit).Order(), show.Opinions.Select(line => line.Remark.By).Order());
        Spoken[] begins = [.. show.Begins(null)];
        Assert.Equal(2, begins.DistinctBy(line => line.Remark.By).Count());
        // Whoever shouted as they were sent leaves it to the others.
        Assert.DoesNotContain(show.Begins(begins[0].Remark.By), line => line.Remark.By == begins[0].Remark.By);
        Assert.Single((show with { Squad = [show.Squad[0]], Opinions = [begins[0]] }).Begins(begins[0].Remark.By));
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
