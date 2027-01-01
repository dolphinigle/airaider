using Misfits.Captives;
using Misfits.Core;
using Misfits.Factions;
using Misfits.Finds;
using Misfits.Quests;
using Misfits.Relics;
using Misfits.Stock;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Misfits.Work;
using Xunit;
using static Misfits.Trade.Tests.Dealings;

namespace Misfits.Trade.Tests;

/// <summary>What is promised, and the end of the week: Trade.md rules 14, 18 to 20.</summary>
public sealed class PromisesTests
{
    private readonly TestGame _game = Open(2);

    private Seq<Fact> Ends() => [.. _game.Do(TradeModule.SalesDone), .. _game.Do(TradeModule.LoansPaid)];

    [Fact]
    public void GoodsArePutAsideAndGoAtTheEndOfTheWeek()
    {
        _game.Hold(("wood", 50), ("gold", 0));
        Id<SideQuest> id = _game.Ask(new AsksGoods(Wood, Amount.Of(45)), gold: 90, otherwise: quest => quest with { Loot = [new HoldingLoot(new("stone"), Amount.Of(4), new("common"))] });
        _game.Must(new Deliver(id));
        Assert.Equal(Amount.Of(5), _game.Held("wood"));
        Assert.Equal("trade/promised", _game.Refused(new Deliver(id)));
        _game.Must(new TakeBack(id));
        Assert.Equal((Amount.Of(50), "trade/nothing-promised"), (_game.Held("wood"), _game.Refused(new TakeBack(id))));

        _game.Must(new Deliver(id));
        _game.SaveAndLoad();
        SideQuestDone done = Ends().OfType<SideQuestDone>().Single();
        Assert.Equal(Amount.Of(90), done.Gold);
        Assert.True(_game.Now.Holds([new DeliveredGoods()], Cast.Of(done)));
        Assert.False(_game.Now.Holds([new DeliveredGoods { Tier = 2 }], Cast.Of(done)));
        Assert.True(_game.Now.Holds([new DeliveredGoods { MadeIn = new("work-yard") }], Cast.Of(done)));
        Assert.False(_game.Now.Holds([new DeliveredGoods { MadeIn = new("farm") }], Cast.Of(done)));
        Assert.Equal((Amount.Of(5), Amount.Of(90), Amount.Of(4)), (_game.Held("wood"), _game.Held("gold"), _game.Held("stone")));
        Assert.Empty(_game.Now.SideQuests());
    }

    [Fact]
    public void WithoutEnoughGoodsNothingIsPromised()
    {
        _game.Hold(("wood", 44));
        Assert.Equal("stock/short-of", _game.Refused(new Deliver(_game.Ask(new AsksGoods(Wood, Amount.Of(45))))));
    }

    [Fact]
    public void AMercWorksThereForAWeek()
    {
        _game.Hold(("gold", 0));
        Id<Unit> ann = _game.JoinsPlain(Standing.Merc, "nature", 5);
        Id<SideQuest> id = _game.Ask(new AsksLoan(OfNature, 3, Share.All));
        _game.Must(new Lend(id, ann));
        Assert.Equal(DutyKind.OnLoan, _game.Now.WhyAway(ann));
        Assert.Equal("trade/somebody-promised", _game.Refused(new Dismiss(ann)));
        Amount before = _game.Now.SkillsOf(ann)[OfNature].Xp;
        Assert.Single(Ends().OfType<SideQuestDone>());
        // A week at level 5 is worth 3 of a beginner's.
        Assert.Equal(Amount.Of(73), _game.Held("gold"));
        Assert.Equal(before + _game.Now.XpOfAWeek(3), _game.Now.SkillsOf(ann)[OfNature].Xp);
        _game.NextWeek();
        Assert.False(_game.Now.IsAway(ann));
    }

    /// <summary>They were promised for what they know. Another skill is nothing to the client.</summary>
    [Fact]
    public void WhoForgetsTheSkillComesBackFromTheLoan()
    {
        Id<Unit> ann = _game.JoinsPlain(Standing.Merc, "nature", 5);
        Key<Skill> cooking = new("cooking"), alchemy = new("alchemy");
        _game.Learns(ann, "cooking", 5);
        _game.Learns(ann, "alchemy", 5);
        Id<SideQuest> id = _game.Ask(new AsksLoan(cooking, 3, Share.All));
        _game.Must(new Lend(id, ann));
        _game.Do(change => change.ForgetSkill(ann, alchemy));
        Assert.Equal(DutyKind.OnLoan, _game.Now.WhyAway(ann));
        _game.Do(change => change.ForgetSkill(ann, cooking));
        Assert.Equal((null, false), (_game.Now.WhyAway(ann), _game.Now.SideQuest(id)!.IsPromised));
    }

    [Fact]
    public void AnotherOneMayGoInTheirPlace()
    {
        Id<Unit> ann = _game.JoinsPlain(Standing.Merc, "nature", 5), bob = _game.JoinsPlain(Standing.Merc, "nature", 5);
        Id<SideQuest> id = _game.Ask(new AsksLoan(OfNature, 3, Share.All)), other = _game.Ask(new AsksLoan(OfNature, 3, Share.All));
        _game.Must(new Lend(id, ann));
        _game.Must(new Lend(id, bob));
        Assert.Equal((false, true), (_game.Now.IsAway(ann), _game.Now.IsAway(bob)));
        Assert.Equal("trade/away", _game.Refused(new Lend(other, bob)));
        _game.Must(new TakeBack(id));
        Assert.False(_game.Now.IsAway(bob));
    }

    [Fact]
    public void NotEverybodyCanBeLent()
    {
        Id<Unit> ann = _game.JoinsPlain(Standing.Merc, "nature", 5), thrall = _game.JoinsPlain(Standing.Thrall, "nature", 9);
        Id<SideQuest> id = _game.Ask(new AsksLoan(OfNature, 5, Share.All)), harder = _game.Ask(new AsksLoan(OfNature, 6, Share.All)), goods = _game.Ask(new AsksGoods(Wood, Amount.Of(1)));
        Assert.Equal("trade/only-mercs", _game.Refused(new Lend(id, thrall)));
        Assert.Equal("trade/skill-too-low", _game.Refused(new Lend(harder, ann)));
        Assert.Equal("trade/gone", _game.Refused(new Lend(goods, ann)));
        _game.Do(change => change.SetDuty(ann, new(DutyKind.Planned)));
        Assert.Equal("trade/in-the-squad", _game.Refused(new Lend(id, ann)));
        _game.Do(change => change.EndDuty(ann));
        _game.Hurt(ann, _game.Now.The<WoundNumbers>().Most);
        Assert.Equal("trade/in-bed", _game.Refused(new Lend(id, ann)));
    }

    [Fact]
    public void WhoeverIsLentGoesOnNoQuest()
    {
        Id<Unit> ann = _game.JoinsPlain(Standing.Merc, "nature", 5);
        _game.Must(new Lend(_game.Ask(new AsksLoan(OfNature, 3, Share.All)), ann));
        Assert.Equal("quests/on-loan", _game.Now.WhyNotGo(ann)?.Why.Key);
    }

    [Fact]
    public void ACaptiveIsHandedOverOnceTheyObey()
    {
        _game.Hold(("gold", 0));
        Id<Unit> dag = _game.Caught("nature", 3, obeys: false), other = _game.Caught("nature", 1, obeys: false);
        _game.Must(new SetMark(dag, Mark.DontTrain));
        Id<SideQuest> id = _game.Ask(Wants(OfNature, 2));
        Assert.Equal("trade/not-what-they-want", _game.Refused(new HandOver(id, other)));
        _game.Must(new HandOver(id, dag));
        Assert.Equal((true, Mark.Train), (_game.Now.IsForBuyer(dag), _game.Now.MarkOf(dag)));
        Assert.Empty(Ends());
        _game.Obeys(dag);
        Assert.Equal("trade/somebody-promised", _game.Refused(new LetGo(dag)));
        Ends();
        // 3 stars: 300 gold, and a tenth more; and the 43.
        Assert.Equal(Amount.Of(373), _game.Held("gold"));
        Assert.Equal(Departure.HandedOver, _game.Now.Unit(dag).LeftBy);
    }

    [Theory]
    [InlineData("man", false)]
    [InlineData("woman", true)]
    public void AChoosyBuyerWantsMore(string gender, bool fits)
    {
        Id<Unit> eve = _game.Caught("nature", 3, obeys: true);
        _game.Becomes(eve, who => who with { Gender = Gender.Woman });
        Id<SideQuest> id = _game.Ask(Wants(OfNature, 2, 1.2, new IsOfGender(UnitsModule.A, gender == "man" ? Gender.Man : Gender.Woman)));
        Assert.Equal(fits, _game.Refused(new HandOver(id, eve)) is null);
        Assert.Equal(Amount.Of(403), _game.Now.GoldFor(_game.Now.SideQuest(id)!, eve));
    }

    [Fact]
    public void WhoIsNoCaptiveAnyMoreIsPromisedToNobody()
    {
        Id<Unit> dag = _game.Caught("nature", 3, obeys: true);
        Id<SideQuest> id = _game.Ask(Wants(OfNature, 2));
        _game.Must(new HandOver(id, dag));
        _game.Do(change => change.Leave(dag, Departure.Escaped));
        Assert.False(_game.Now.SideQuest(id)!.IsPromised);
    }

    [Fact]
    public void OnlyWhoObeysIsSold()
    {
        Id<Unit> dag = _game.Caught("nature", 3, obeys: false);
        Assert.Equal("trade/no-captive-market", _game.Refused(new SellCaptive(dag)));
        _game.Do(change => change.Build(CaptiveMarket));
        Assert.Equal("trade/not-trained", _game.Refused(new SellCaptive(dag)));
        _game.Obeys(dag);
        _game.Hold(("gold", 0));
        _game.Must(new SellCaptive(dag));
        _game.Must(new KeepCaptive(dag));
        Assert.Empty(Ends());
        _game.Must(new SellCaptive(dag));
        Assert.Equal(new CaptiveSold(dag, Amount.Of(300)), Ends().OfType<CaptiveSold>().Single());
        Assert.Equal((Amount.Of(300), Departure.Sold), (_game.Held("gold"), _game.Now.Unit(dag).LeftBy!.Value));
    }

    [Theory]
    [InlineData(true, 373)]
    [InlineData(false, 300)]
    public void WhoIsMarkedToBeSoldGoesToWhoeverPaysMore(bool isAskedFor, int gold)
    {
        _game.Do(change => change.Build(CaptiveMarket));
        _game.Hold(("gold", 0));
        Id<Unit> dag = _game.Caught("nature", 3, obeys: true);
        _game.Must(new SetMark(dag, Mark.TrainThenSell));
        if (isAskedFor) _game.Ask(Wants(OfNature, 2));
        _game.Ask(Wants(OfLeadership, 2));
        Ends();
        Assert.Equal(Amount.Of(gold), _game.Held("gold"));
    }

    [Fact]
    public void ARelicStaysWithItsHolderUntilItGoes()
    {
        _game.Do(change => change.Build(new("reliquary")));
        Id<Relic> relic = _game.FindsRelic();
        Key<RelicTag> tag = _game.Now.Def(_game.Now.Relic(relic).Thing).Tag, another = _game.Now.Defs<RelicTag>().First(one => one.Key != tag).Key;
        Id<Unit> ann = _game.Joins(Standing.Merc);
        _game.Must(new GiveRelic(relic, ann));
        Id<SideQuest> id = _game.Ask(new AsksRelic(tag), gold: 0, otherwise: quest => quest with { Deal = new(new("elven-woods")) { Pays = [new(new("elven-woods"), Company.Much(0.8))] } });
        Assert.Equal("trade/not-what-they-want", _game.Refused(new HandOverRelic(_game.Ask(new AsksRelic(another)), relic)));
        _game.Must(new HandOverRelic(id, relic));
        Assert.Equal(relic, _game.Now.RelicOf(ann)!.Id);
        Assert.Equal("trade/promised", _game.Refused(new SellRelic(relic)));
        Amount price = _game.Now.PriceOf(_game.Now.Relic(relic));
        _game.Do(change => change.Build(new("embassy")));
        _game.Hold(("gold", 0), (Favour.HoldingOf(new("elven-woods")).Name, 10));
        Assert.Equal(relic, Ends().OfType<SideQuestDone>().Single().Relic!.Id);
        Assert.Equal((price, Company.Much(10.8)), (_game.Held("gold"), _game.Now.FavourOf(new("elven-woods"))));
        Assert.Null(_game.Now.RelicOf(ann));
    }

    [Fact]
    public void TurningOneDownCostsGoldAndItsPlaceIsFreeUntilNextWeek()
    {
        _game.Hold(("gold", 9));
        Id<SideQuest> id = _game.Ask(new AsksGoods(Wood, Amount.Of(1)));
        Assert.Equal("stock/short-of", _game.Refused(new TurnDown(id)));
        _game.Hold(("gold", 12));
        Assert.Single(_game.Must(new TurnDown(id)).OfType<SideQuestTurnedDown>());
        Assert.Equal(Amount.Of(2), _game.Held("gold"));
        Assert.Empty(_game.Now.SideQuests());
        _game.NextWeekAtTheOffice();
        Assert.Single(_game.Now.SideQuests());
    }

    [Fact]
    public void ItGoesAfterItsLastWeek()
    {
        Id<Unit> dag = _game.Caught("nature", 3, obeys: false);
        Id<SideQuest> id = _game.Ask(Wants(OfNature, 2), weeks: 2);
        _game.Must(new HandOver(id, dag));
        Assert.Empty(_game.Do(TradeModule.SideQuestsLapse));
        _game.NextWeek();
        Assert.Equal(id, _game.Do(TradeModule.SideQuestsLapse).OfType<SideQuestLapsed>().Single().SideQuest.Id);
        Assert.False(_game.Now.IsForBuyer(dag));
    }

    [Fact]
    public void EverythingThatCanBeDoneIsOffered()
    {
        Id<Unit> ann = _game.JoinsPlain(Standing.Merc, "nature", 5);
        Id<SideQuest> id = _game.Ask(new AsksLoan(OfNature, 3, Share.All));
        Assert.Contains(_game.Now.Choices(id), choice => choice.Command == new Lend(id, ann) && choice.Refused is null);
        _game.Must(new Lend(id, ann));
        Assert.Equal([new TakeBack(id)], _game.Now.Choices(id).Select(choice => choice.Command));
    }
}
