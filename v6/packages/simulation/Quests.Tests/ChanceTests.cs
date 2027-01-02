using Misfits.Core;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Xunit;
using static Misfits.Quests.Tests.Questing;

namespace Misfits.Quests.Tests;

/// <summary>What the player is told before anybody leaves: Quests.md rules 38 to 46.</summary>
public sealed class ChanceTests : Going
{
    [Fact]
    public void AGateIsAllThatCanGoWrongOnASureQuest()
    {
        Quest card = Of(Prize(Gold(5), "magic"), Hazard(Holds.Gate, "cooking"), Fight(1), Treasure(50));
        Assert.Equal((Share.Percent(85), Share.None), Of(ChanceOf(card)));
        Assert.Equal((Share.All, Share.None), Of(ChanceOf(card, Rope)));
        // It was packed, and then the goods for it went elsewhere: it will stay at home.
        _game.Hold(("rope", 0));
        Assert.Equal((Share.Percent(85), Share.None), Of(ChanceOf(card, Rope)));
    }

    [Fact]
    public void WhereThereIsNoHopeSomebodyIsHurt()
    {
        Assert.Equal((Share.None, Share.All), Of(ChanceOf(Of(Fight(100_000), Treasure(50)))));
        // Unless they never get there.
        Assert.Equal((Share.None, Share.Percent(85)), Of(ChanceOf(Of(Hazard(Holds.Gate, "cooking"), Fight(100_000), Treasure(50)))));
    }

    [Fact]
    public void AWoundCanComeOfACheck()
    {
        Assert.Equal((Share.All, Share.Percent(15)), Of(ChanceOf(Of(Hazard(Holds.Wound, "cooking"), Fight(1), Treasure(50)))));
        // 85% × 15%: who is shut out before it isn't hurt by it.
        Assert.Equal((Share.Percent(85), new(12_750)), Of(ChanceOf(Of(Hazard(Holds.Gate, "cooking"), Hazard(Holds.Wound, "cooking"), Treasure(50)))));
        Assert.Equal((Share.Percent(85), Share.Percent(15)), Of(ChanceOf(Of(Hazard(Holds.Wound, "cooking"), Hazard(Holds.Gate, "cooking"), Treasure(50)))));
    }

    [Fact]
    public void ACloseOneIsTriedAndTheAnswerStays()
    {
        // Three foes: with each comes a first blow at any moment. A little more HP, and it is close.
        Quest card = Enumerable.Range(0, 100).Select(more => Foe(34) with { Hp = Amount.Of(320 + more) }).Select(foe => Of(new FightRoom(Here, [foe, foe, foe], Amount.Zero), Treasure(50)))
            .First(card => ChanceOf(card).Won is var won && won > Share.Percent(20) && won < Share.Percent(80));
        QuestChance chance = ChanceOf(card);
        Assert.Equal(chance, ChanceOf(card));
        // Every try is (won + ½) of (64 + 1).
        Assert.Contains(chance.Won, Enumerable.Range(1, 63).Select(won => Unrounded.One.Times(2 * won + 1, 130).ToShare()));
        Assert.True(ChanceOf(card with { Rooms = [Hazard(Holds.Hurt, "magic", 150), .. card.Rooms] }).Won < chance.Won);
        Assert.True(ChanceOf(card, Whetstone).Won > chance.Won);
    }

    [Fact]
    public void ACardShowsItForThoseWhoWouldGo()
    {
        Picks(Of(Fight(1), Treasure(50)), _bob);
        QuestChance shown = _game.Beside().Get(Chances.OfCard, _card.Id)!;
        Assert.Equal([_ann, _cid, _bob], shown.Squad.Select(goer => goer.Unit).OrderBy(unit => unit == _bob).ThenBy(unit => unit));
        // Auto takes the same.
        _game.Must(_game.Auto());
        Assert.Equal(shown.Squad, _game.Now.PlanNow().Squad);
        Assert.Equal(shown, _game.Beside().Get(Chances.OfCard, _card.Id));

        _game.Hurt(_cid, 3);
        Assert.Null(_game.Beside().Get(Chances.OfCard, _card.Id));
        _game.Do(change => change.RemoveCard(_card.Id));
        Assert.Null(_game.Beside().Get(Chances.OfCard, _card.Id));
    }

    [Fact]
    public void ItIsNearTheTruth()
    {
        const int Quests = 80, Walks = 20;
        TestGame game = Company.With(new WorldOf(10));
        Id<Unit>[] people = [.. Enumerable.Range(0, 12).Select(_ => game.Joins(Standing.Merc))];
        List<(double Shown, double True)> close = [];
        for (int number = 0; number < Quests; number++)
        {
            Quest quest = game.Comes(new[] { Easy, Medium, Hard, Nightmare }[number % 4]);
            foreach (Id<Unit> unit in people)
                foreach (Key<Skill> skill in game.Now.SkillsOf(unit).Keys.ToArray()) game.Knows(unit, skill.Name, quest.Level + number % 4 * 2 - 2 + (unit.Number + number) % 7);
            game.Must(new PickQuest(quest.Id));
            game.Must(new ClearSquad());
            for (int place = 1; place <= quest.Size; place++) game.Must(new PutInSquad(people[(number * 5 + place * 7) % people.Length], place));
            QuestChance chance = game.Beside().Get(Chances.OfCard, quest.Id)!;
            bool isClear = chance.Won == Share.None || chance.Won == Share.All;
            double won = Enumerable.Range(0, isClear ? 2 : Walks).Average(walk => IsWon(game.Copy(), quest with { Id = new(1_000 * (number + 1) + walk) }) ? 100.0 : 0);
            if (isClear) Assert.Equal(chance.Won.Parts / 1000.0, won);
            else close.Add((chance.Won.Parts / 1000.0, won));
            game.Do(change => change.RemoveCard(quest.Id));
        }
        Assert.InRange(close.Count, 20, Quests);
        Assert.InRange(close.Average(one => one.Shown) - close.Average(one => one.True), -4, 4);
        Assert.InRange(close.Average(one => Math.Abs(one.Shown - one.True)), 0, 8);

        // The dice go by the number of the quest.
        static bool IsWon(TestGame real, Quest same)
        {
            real.Do(change => change.Put(QuestState.Board, same.Id, same));
            Seq<Goer> squad = real.Now.PlanNow().Squad;
            real.Must(new PickQuest(same.Id));
            foreach ((int at, Goer goer) in squad.Index()) real.Must(new PutInSquad(goer.Unit, at + 1));
            real.Leaves();
            foreach (Step room in QuestsModule.Rooms(real.Now).ToArray()) real.Do(room);
            return real.Now.WalkNow()!.IsWon;
        }
    }

    private QuestChance ChanceOf(Quest card, Key<Items.BattleItem>? item = null)
    {
        _game.Do(change => change.Put(QuestState.Board, card.Id, card));
        return _game.Beside().Get(Chances.OfSquad, (card.Id, [new(_ann, item), new(_bob), new(_cid)]))!;
    }

    private static (Share Won, Share Hurt) Of(QuestChance chance) => (chance.Won, chance.Hurt);
}
