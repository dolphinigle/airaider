using Misfits.Core;
using Misfits.Fort;
using Misfits.Items;
using Misfits.Stock;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Misfits.Work;
using Xunit;
using static Misfits.Quests.Tests.Questing;

namespace Misfits.Quests.Tests;

/// <summary>Who goes and what they take along: Quests.md part 3 and rule 21.</summary>
public sealed class SquadTests
{
    private static readonly Key<BattleItem> Whetstone = new("whetstone"), Rope = new("climbing-rope"), Jack = new("padded-jack"), Coating = new("corrosive-coating");

    private readonly TestGame _game = Company.With(Arsenal, 1, new Key<UpgradeKind>("arsenal/climbing-ropes"), new Key<UpgradeKind>("arsenal/padded-jackets"));
    private readonly Id<Unit> _ann, _bob, _cid, _dag;
    private readonly Quest _medium, _easy;

    public SquadTests()
    {
        _ann = _game.JoinsPlain(Standing.Merc, "melee", 5);
        _bob = _game.JoinsPlain(Standing.Merc, "ranged", 5);
        _cid = _game.JoinsPlain(Standing.Thrall, "cooking", 5);
        _dag = _game.JoinsPlain(Standing.Thrall, "melee", 5);
        _medium = _game.Comes(Medium);
        _easy = _game.Comes(Easy);
    }

    [Fact]
    public void EachHasAPlace()
    {
        Assert.Equal("quests/none-picked", _game.Refused(new PutInSquad(_ann, 1)));
        _game.Must(new PickQuest(_medium.Id));
        _game.Must(new PutInSquad(_ann, 3)); // there is nobody before them
        _game.Must(new PutInSquad(_bob, 1));
        Assert.Equal([_bob, _ann], Squad());
        _game.Must(new PutInSquad(_ann, 1)); // they change places
        Assert.Equal([_ann, _bob], Squad());
        _game.Must(new PutInSquad(_cid, 3));
        _game.Must(new PutInSquad(_dag, 2)); // full: in Bob's place
        Assert.Equal([_ann, _dag, _cid], Squad());
        Assert.Null(_game.Now.DutyOf(_bob));
        Assert.Equal("quests/no-such-place", _game.Refused(new PutInSquad(_bob, 4)));
        _game.Must(new TakeFromSquad(_dag));
        Assert.Equal([_ann, _cid], Squad());
        Assert.Equal("quests/not-in-squad", _game.Refused(new TakeFromSquad(_dag)));
        _game.Must(new ClearSquad());
        Assert.Equal((_medium.Id, 0), (_game.Now.PlanNow().Quest, Squad().Length));
    }

    [Fact]
    public void OnlyAFullSquadWithAMercLeavesItsWork()
    {
        _game.Must(new PickQuest(_easy.Id));
        _game.Must(new PutInSquad(_cid, 1));
        Assert.Equal((false, DutyKind.Planned), (_game.Now.IsAway(_cid), _game.Now.DutyOf(_cid)!.Kind)); // a thrall alone
        Assert.False(_game.Now.IsSquadReady());
        _game.Must(new PutInSquad(_ann, 1));
        Assert.Equal((true, true), (_game.Now.IsAway(_ann), _game.Now.IsSquadReady()));
        Assert.True(_game.Now.Holds([new SquadIsPlanned(IsFull: true)], Cast.Nobody));
        _game.Must(new PickQuest(_medium.Id)); // it takes three
        Assert.Equal((false, 1), (_game.Now.IsAway(_ann), Squad().Length));
        _game.Must(new PutInSquad(_bob, 2));
        _game.Must(new PutInSquad(_cid, 3));
        Assert.True(_game.Now.IsAway(_cid));
        _game.Must(new PickQuest(_easy.Id)); // and this one again only the first
        Assert.Equal([_ann], Squad());
        Assert.Null(_game.Now.DutyOf(_bob));
        _game.Must(new PickQuest(null));
        Assert.Null(_game.Now.DutyOf(_ann));
    }

    [Fact]
    public void WhoCantGo()
    {
        _game.Must(new PickQuest(_medium.Id));
        Assert.Equal("quests/captives-dont-go", _game.Refused(new PutInSquad(_game.Joins(Standing.Captive), 1)));
        _game.Do(change => change.SetDuty(_bob, new(DutyKind.OnLoan)));
        Assert.Equal("quests/on-loan", _game.Refused(new PutInSquad(_bob, 1)));
        _game.Do(change => change.SetDuty(_dag, new(DutyKind.Escaped)));
        Assert.Equal("work/on-the-run", _game.Refused(new PutInSquad(_dag, 1)));
        _game.Do(change => { for (int wound = 0; wound < 3; wound++) change.Wound(change.Dice("test", wound), _ann, Star.Of(1)); });
        Assert.Equal("quests/laid-up", _game.Refused(new PutInSquad(_ann, 1)));
    }

    [Fact]
    public void WhoeverCanNoLongerGoIsOutOfThePlan()
    {
        _game.Must(new PickQuest(_medium.Id));
        foreach (Id<Unit> unit in new[] { _ann, _cid, _dag }) _game.Must(new PutInSquad(unit, 3));
        _game.Do(change => change.SetDuty(_dag, new(DutyKind.Escaped)));
        Assert.Equal((DutyKind.Escaped, false), (_game.Now.DutyOf(_dag)!.Kind, _game.Now.PlanNow().Has(_dag)));
        _game.Do(change => { for (int wound = 0; wound < 3; wound++) change.Wound(change.Dice("test", wound), _ann, Star.Of(1)); });
        Assert.Equal([_cid], Squad());
        _game.Do(change => change.ChangeStanding(_cid, Standing.Captive));
        Assert.Empty(Squad());
        _game.Must(new PutInSquad(_bob, 1));
        _game.Do(change => change.Leave(_bob, Departure.Dismissed));
        Assert.Empty(Squad());
    }

    [Fact]
    public void WithTheCardThePlanGoes()
    {
        _game.Must(new PickQuest(_easy.Id));
        _game.Must(new PutInSquad(_ann, 1));
        Assert.Contains(new QuestGone(_easy, Ending.TakenAway), _game.Do(change => change.RemoveCard(_easy.Id)));
        Assert.Equal((Plan.None, null), (_game.Now.PlanNow(), _game.Now.DutyOf(_ann)));
        Assert.Equal("quests/gone", _game.Refused(new PickQuest(_easy.Id)));
    }

    [Fact]
    public void OneItemEachOfTheGoodsThereAre()
    {
        Going(_ann, _bob, _cid);
        Assert.StartsWith("stock/", _game.Refused(new Pack(_ann, Whetstone)));
        _game.Hold(("stone", 1000), ("rope", 1000), ("hides", 1000), ("acid", 1000));
        _game.Must(new Pack(_ann, Whetstone));
        _game.Must(new Pack(_ann, Rope)); // in its place
        Assert.Equal([Rope, null, null], Items());
        Assert.Equal("quests/one-a-squad", _game.Refused(new Pack(_bob, Rope)));
        Assert.Null(_game.Refused(new Pack(_bob, Whetstone)));
        Assert.Equal("quests/item-not-open", _game.Refused(new Pack(_ann, Coating)));
        Assert.Equal("quests/not-in-squad", _game.Refused(new Pack(_dag, Jack)));
        _game.Must(new Unpack(_ann));
        Assert.Equal([null, null, null], Items());
    }

    [Fact]
    public void TakenFromAnotherTheyChange()
    {
        Going(_ann, _bob, _cid);
        _game.Hold(("stone", 1000), ("rope", 1000));
        _game.Must(new Pack(_ann, Whetstone));
        _game.Must(new Pack(_bob, Rope));
        _game.Must(new Pack(_ann, Rope, From: _bob));
        Assert.Equal([Rope, Whetstone, null], Items());
        _game.Must(new Pack(_cid, Rope, From: _ann));
        Assert.Equal([null, Whetstone, Rope], Items());
        Assert.Equal("quests/doesnt-carry-it", _game.Refused(new Pack(_cid, Whetstone, From: _ann)));
    }

    [Fact]
    public void TheWholePackMustBeThere()
    {
        Going(_ann, _bob, _cid);
        Price one = Assert.Single(_game.Now.ItemCost(_medium, Whetstone));
        _game.Hold(("stone", 1.5 * one.HowMuch.Hundredths / 100));
        _game.Must(new Pack(_ann, Whetstone));
        Assert.StartsWith("stock/", _game.Refused(new Pack(_bob, Whetstone)));
        Assert.Equal([one], _game.Now.PackCost().Pays);
        // A third of a week's work, up to the next tenth.
        Assert.Equal((Unrounded.Of(_medium.Work) * new Share(33_333) / _game.Now.Def(new Key<Good>("stone")).Worth).UpToTenth(), one.HowMuch);
    }

    [Fact]
    public void TheirCardOffersIt()
    {
        Assert.DoesNotContain(_game.Now.Choices(_ann), choice => choice.Command is PutInSquad);
        Assert.Contains(_game.Now.Choices(_easy.Id), choice => choice.Command == new PickQuest(_easy.Id));
        _game.Must(new PickQuest(_easy.Id));
        Assert.Contains(_game.Now.Choices(_ann), choice => choice.Command == new PutInSquad(_ann, 1));
        _game.Must(new PutInSquad(_ann, 1));
        Assert.Contains(_game.Now.Choices(_ann), choice => choice.Command == new TakeFromSquad(_ann));
    }

    private void Going(params Id<Unit>[] squad)
    {
        _game.Must(new PickQuest(_medium.Id));
        foreach (Id<Unit> unit in squad) _game.Must(new PutInSquad(unit, 3));
    }

    private Id<Unit>[] Squad() => [.. _game.Now.PlanNow().Squad.Select(goer => goer.Unit)];

    private Key<BattleItem>?[] Items() => [.. _game.Now.PlanNow().Squad.Select(goer => goer.Item)];
}
