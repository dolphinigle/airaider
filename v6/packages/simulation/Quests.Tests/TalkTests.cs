using Misfits.Asks;
using Misfits.Core;
using Misfits.Fight;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Xunit;

namespace Misfits.Quests.Tests;

/// <summary>What is said on a quest: Quests.md rules 34 and 34a. The front one is Ann.</summary>
public sealed class TalkTests : Going
{
    private const int Many = 60;
    private int _asked = 1;

    [Fact]
    public void ACheckAndTheBossAreAlwaysSpokenOfAndTheOthersHalfTheTime()
    {
        int second = 0;
        foreach (Talk talk in Often(Prize(Gold(1)), Fight(1), Hazard(Holds.Healing, "melee"), Boss(1), Treasure(1)))
        {
            Assert.Equal([(_cid, "curio/thing")], Said(talk, SaidWhen.BeforeRoom, 0));
            Assert.Equal([(_ann, "curio/thing")], Said(talk, SaidWhen.BeforeRoom, 2));
            Assert.Equal([(_ann, $"boss/{_game.Now.EnemyOf(_card)}")], Said(talk, SaidWhen.BeforeRoom, 3));
            Assert.InRange(Said(talk, SaidWhen.AfterRoom, 3).Length, 1, 2);
            Assert.DoesNotContain(talk.Lines, line => line.Room == 4);
            if (Said(talk, SaidWhen.BeforeRoom, 1) is not [var before]) continue;
            Assert.Equal((_ann, $"foes/{_game.Now.EnemyOf(_card)}"), before);
            second++;
        }
        Assert.InRange(second, Many * 3 / 10, Many * 7 / 10);
    }

    [Fact]
    public void ToSomebodyTheySpeakInAnotherWayThanOfAThing()
    {
        Place place = _game.Now.Defs<Place>().First(one => one.Curios.Any(curio => curio is { Is: CurioIs.Person, Other: not null }));
        Curio somebody = place.Curios.First(curio => curio is { Is: CurioIs.Person, Other: not null });
        Assert.Equal(["curio/person"], At(somebody.Key));
        Assert.Equal(["curio/person"], At(somebody.Other!));
        Assert.Equal(["curio/thing"], At(place.Curios.First(curio => curio.Is != CurioIs.Person).Key));

        string[] At(string curio)
        {
            Goes(Of(Prize(Gold(1)) with { Curio = curio }, Boss(1), Treasure(1)) with { Id = new(_card.Id.Number + _asked++), Place = place.Key });
            return [.. Said(_game.Now.TalkNow(), SaidWhen.BeforeRoom, 0).Select(line => line.What)];
        }
    }

    [Fact]
    public void AsTheyGetThereItCanBeAboutThePlace()
    {
        HashSet<string> said = [.. Often(Fight(1), Boss(1), Treasure(1)).SelectMany(talk => Said(talk, SaidWhen.BeforeRoom, 0)).Select(line => line.What)];
        Assert.Equal([$"foes/{_game.Now.EnemyOf(_card)}", _game.Now.Def(_game.Now.Def(_card.Place).Kind).Arriving.Name], said.Order());
    }

    [Fact]
    public void OneSaysWhatIsSpecialAndAnotherAnswers()
    {
        HashSet<string> said = [];
        foreach (Talk talk in Often(_card with { Client = new(new("elven-woods"), Gender.Woman), Mods = [new("ironclad")], Odd = new(Share.All, Share.All) { Skill = new("ranged") }, Rooms = [Boss(1), Treasure(1)] }))
        {
            Assert.Equal((_ann, "out/shout"), Assert.Single(Said(talk, SaidWhen.Shout)));
            (Id<Unit> envoys, string answer) = Assert.Single(Said(talk, SaidWhen.ToEnvoy));
            Assert.Equal((Standing.Merc, "envoy/elven"), (_game.Now.Unit(envoys).Standing, answer));
            (Id<Unit> By, string What)[] leaving = Said(talk, SaidWhen.Leaving);
            Assert.Equal((2, "out/answering-the-first-one"), (leaving.Length, leaving[1].What));
            Assert.NotEqual(leaving[0].By, leaving[1].By);
            if (leaving[0].What == "out/client-wants-my-skill") Assert.Equal(_bob, leaving[0].By);
            if (leaving[0].What == "out/i-am-no-fighter") Assert.Equal(_cid, leaving[0].By);
            said.Add(leaving[0].What);
        }
        Assert.Superset(new HashSet<string> { "out/client-wants-my-skill", "out/client-wants-a-skill-i-lack", "out/i-am-no-fighter", "out/enemies-are-very-tough" }, said);
        Assert.DoesNotContain("out/plain-job", said);
    }

    [Fact]
    public void AJobLikeAnyOtherIsAPlainJob()
    {
        Assert.Contains(Often(Boss(1), Treasure(1)), talk => Said(talk, SaidWhen.Leaving)[0].What == "out/plain-job");
        Assert.All(Often(Boss(1), Treasure(1)), talk => Assert.Empty(Said(talk, SaidWhen.ToEnvoy)));
    }

    [Theory]
    [InlineData(1, null)]
    [InlineData(300, "out/somebody-will-surely-get-hurt")]
    public void TheyKnowWhetherItIsDangerous(int strength, string? says)
    {
        string[] danger = ["out/could-get-rough", "out/somebody-will-likely-get-hurt", "out/somebody-will-surely-get-hurt"];
        string[] said = [.. Often(Boss(strength), Treasure(1)).Select(talk => Said(talk, SaidWhen.Leaving)[0].What).Where(what => danger.Contains(what)).Distinct()];
        Assert.Equal(says is null ? [] : [says], said);
    }

    [Fact]
    public void WhoeverKnowsMoreSpeaksFirst()
    {
        Leaves(_card with { Rooms = [Boss(1), Treasure(1)] });
        _game.Do(change => change.HasSomethingToSay(_bob, new("out/job-for-my-own-people")));
        (Id<Unit> By, string What)[] leaving = Said(_game.Now.TalkNow(), SaidWhen.Leaving);
        Assert.Equal(((_bob, "out/job-for-my-own-people"), "out/answering-the-first-one"), (leaving[0], leaving[1].What));
        Assert.NotEqual(_bob, leaving[1].By);
        Assert.Single(Said(_game.Now.TalkNow(), SaidWhen.Shout));
    }

    [Fact]
    public void WhoFellIsSpokenToFirst()
    {
        foreach (Talk talk in Often(Deadly, Boss(1), Treasure(1)))
        {
            Walk walk = _game.Now.WalkNow()!;
            if (walk.Fights[0].Squad is not [{ Fell: 1 }, { Fell: null }, { Fell: null }]) continue;
            Spoken[] after = [.. talk.SaidAt(SaidWhen.AfterRoom, 0)];
            Assert.Equal((2, "after/somebody-is-down", _ann), (after.Length, after[0].Remark.Moment.Name, after[0].Remark.About!.Value));
            Assert.NotEqual(_ann, after[0].Remark.By);
            return;
        }
        Assert.Fail($"Ann never fell alone: {_game.Now.WalkNow()!.Fights[0]}");
    }

    [Fact]
    public void WhoeverLosesRuns()
    {
        Goes(Of(Boss(5000), Treasure(1)));
        Talk talk = _game.Now.TalkNow();
        Assert.Equal(["after/i-got-hurt", "after/we-ran"], Said(talk, SaidWhen.AfterRoom, 0).Select(line => line.What));
        Assert.DoesNotContain(Said(talk, SaidWhen.Home), line => line.What is "home/good-quest" or "home/all-the-pay");
    }

    [Fact]
    public void AtHomeEachSaysSomethingElse()
    {
        HashSet<string> said = [];
        string[] pay = ["home/all-the-pay", "home/part-of-the-pay", "home/no-pay"];
        foreach (Talk talk in Often(Prize(Gold(1)), Fight(1), Boss(2), Treasure(1)))
        {
            Spoken[] home = [.. talk.SaidAt(SaidWhen.Home)];
            Assert.Equal([_ann, _bob, _cid], home.Select(line => line.Remark.By));
            Assert.Equal(3, home.DistinctBy(line => (line.Remark.Moment, line.Remark.About)).Count());
            Assert.InRange(home.Count(line => pay.Contains(line.Remark.Moment.Name)), 0, 1);
            Assert.All(home, line => Assert.NotEqual(line.Remark.By, line.Remark.About));
            Assert.All(home, line => Assert.Equal(line.Remark.Moment.Name.Split('/', '-').Contains("b"), line.Remark.About is not null));
            said.UnionWith(home.Select(line => line.Remark.Moment.Name));
        }
        Assert.Superset(new HashSet<string> { "home/good-quest", "home/all-the-pay", "home/i-did-well-on-the-way", "home/b-did-most-of-the-fighting" }, said);
    }

    [Fact]
    public void WhatWasPackedWasWorthItOrNot()
    {
        HashSet<string> With(Key<Items.BattleItem> item, params QuestRoom[] rooms) => [.. Often(Of(rooms), game => game.Must(new Pack(_cid, item))).SelectMany(talk => Said(talk, SaidWhen.Home)).Select(line => line.What).Where(what => what.Contains("packed", StringComparison.Ordinal))];
        Assert.Equal(["home/what-i-packed-was-worth-it"], With(Rope, Prize(Gold(1)), Boss(1), Treasure(1)));
        Assert.Equal(["home/i-never-needed-what-i-packed"], With(Rope, Boss(1), Treasure(1)));
        Assert.Equal(["home/what-i-packed-was-worth-it"], With(Whetstone, Boss(1), Treasure(1)));
    }

    [Fact]
    public void NobodySaysTheSameTwice()
    {
        _game.Becomes(_bob, who => who with { Archetypes = _game.Now.Unit(_ann).Archetypes });
        foreach (Talk talk in Often(Fight(1), Fight(1), Fight(1), Fight(1), Boss(1), Treasure(1)))
            foreach (IGrouping<object, Remark> same in talk.Lines.Select(line => line.Remark).GroupBy(remark => (object)(remark.Tongue, remark.Moment)))
            {
                int[] lines = [.. same.Select(remark => remark.Line).Order()];
                Assert.Equal(Enumerable.Range(lines[0], lines.Length), lines);
            }
    }

    [Fact]
    public void TheTalkMovesNobodysLuck()
    {
        Quest card = Of(Prize(Gold(1), "magic"), Fight(12), Boss(12), Treasure(1));
        TestGame quiet = _game.Copy();
        Goes(card);
        quiet.Do(change => change.Put(QuestState.Board, card.Id, card));
        quiet.Must(new PickQuest(card.Id));
        foreach (Id<Unit> unit in new[] { _ann, _bob, _cid }) quiet.Must(new PutInSquad(unit, 3));
        quiet.Do(QuestsModule.SquadLeaves);
        quiet.Do(change => change.HasSomethingToSay(_cid, new("out/job-for-my-own-people")));
        foreach (Step room in QuestsModule.Rooms(quiet.Now).ToArray()) quiet.Do(room);
        Assert.Equal(_game.Now.WalkNow(), quiet.Now.WalkNow());
    }

    [Fact]
    public void TheAiSaysItInItsOwnWords()
    {
        Goes(Of(Prize(Gold(1)), Boss(1), Treasure(1)));
        Request request = Assert.Single(_game.Now.RequestsOf(new TalkOf(_card.Id)));
        QuestTalkDealt dealt = Assert.IsType<QuestTalkDealt>(request.Dealt);
        Assert.Equal((3, 3, 2, WalkEnd.Won), (dealt.Squad.Count, dealt.Between.Count, dealt.Rooms.Count, dealt.End));
        Talk written = _game.Now.TalkNow();
        ToSay first = dealt.Lines[0], last = dealt.Lines[^1];
        _game.Must(new AnswerRequest(request.Id, [new(first.Field, $"{_game.Now.Unit(first.By).Name.Given}: \"Let me.\""), new($"{first.Field}-sounds", "leave-it-to-me"), new(last.Field, new string('x', 91)), new("foes-2", "Old Gorm")]));
        Talk told = _game.Now.TalkNow();
        Assert.Equal(new Spoken(SaidWhen.BeforeRoom, 0, written.Lines[first.Line].Remark with { Says = "Let me.", Sounds = new("leave-it-to-me") }), told.Lines[first.Line]);
        Assert.Equal(written.Lines[last.Line], told.Lines[last.Line]);
        Assert.Equal([new FoesCalled(1, ["Old Gorm"])], told.FoeNames);
        Assert.Empty(_game.Now.RequestsOf(new TalkOf(_card.Id)));
        _game.SaveAndLoad();
        Assert.Equal(told, _game.Now.TalkNow());
    }

    [Fact]
    public void ItIsThereUntilTheNextSquadCouldLeave()
    {
        Goes(Of(Boss(1), Treasure(1)));
        _game.Do(QuestsModule.DealBoard);
        _game.NextWeek();
        Assert.Equal((_card.Id, 1), (_game.Now.TalkNow().Quest!.Value, _game.Now.OpenRequests().Count));
        _game.Do(QuestsModule.SquadLeaves);
        Assert.Equal((Talk.None, 0), (_game.Now.TalkNow(), _game.Now.OpenRequests().Count));
    }

    private static FightRoom Boss(int strength) => new(Here, [Foe(strength) with { Rank = Rank.Boss }], Amount.Zero) { IsLast = true };

    /// <summary>One foe whose every blow is deadly, but who is too slow for many.</summary>
    private static FightRoom Deadly => new(Here, [Foe(5000) with { Hp = Amount.Of(500), Cooldown = Time.OfSeconds(8) }], Amount.Zero);

    private IEnumerable<Talk> Often(params QuestRoom[] rooms) => Often(Of(rooms));

    /// <summary>The same quest many times, each with dice of its own.</summary>
    private IEnumerable<Talk> Often(Quest card, Action<TestGame>? before = null)
    {
        for (int number = 1; number <= Many; number++)
        {
            Picks(card with { Id = new(_card.Id.Number + 1000 + number) }, _ann, _bob, _cid);
            before?.Invoke(_game);
            Walks();
            yield return _game.Now.TalkNow();
            foreach (Id<Unit> unit in new[] { _ann, _bob, _cid }) _game.HealAll(unit);
        }
    }

    private static (Id<Unit> By, string What)[] Said(Talk talk, SaidWhen when, int? room = null) => [.. talk.SaidAt(when, room).Select(line => (line.Remark.By, line.Remark.Moment.Name))];
}
