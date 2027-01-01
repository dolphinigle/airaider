using Misfits.Calendar;
using Misfits.Captives;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Items;
using Misfits.Relics;
using Misfits.Stock;
using Misfits.Training;
using Misfits.Units;
using Misfits.Work;

namespace Misfits.Trade;

/// <summary>What the player promises for a side quest. All of it goes, and is paid, at the end of the week; until then it can be taken back.</summary>
public static class Promising
{
    /// <summary>Why this merc can't go there. Who could goes there better the higher their level.</summary>
    public static Refusal? WhyNotLend(this Reading reading, Id<SideQuest> id, Id<Unit> merc)
    {
        if (Asks<AsksLoan>(reading, id) is not { } asks) return Gone;
        if (reading.WhyNotLeave(merc) is { } no) return no;
        if (reading.Unit(merc).Standing != Standing.Merc) return Because("trade/only-mercs");
        if (OwnLevel(reading, merc, asks.Skill) < asks.Level) return Because("trade/skill-too-low");
        if (reading.IsLaidUp(merc) || reading.IsPatient(merc)) return Because("trade/in-bed");
        return reading.DutyOf(merc) switch
        {
            { Kind: DutyKind.Planned } => Because("trade/in-the-squad"),
            { IsAway: true } when reading.SideQuestOf(merc)?.Id != id => Because("trade/away"),
            _ => null,
        };

        Refusal Because(string key) => Refusal.Because(key, ("who", new Somebody(merc)));
    }

    /// <summary>Why this captive isn't what they want. That one doesn't obey yet is no reason: they are trained for it.</summary>
    public static Refusal? WhyNotHandOver(this Reading reading, Id<SideQuest> id, Id<Unit> captive)
    {
        if (Asks<AsksCaptive>(reading, id) is not { } asks) return Gone;
        return reading.WhyNotSell(captive, besides: id) ?? (Fits(reading, asks, captive) ? null : Refusal.Because("trade/not-what-they-want"));
    }

    public static Refusal? WhyNotHandOver(this Reading reading, Id<SideQuest> id, Id<Relic> relic)
    {
        if (Asks<AsksRelic>(reading, id) is not { } asks) return Gone;
        if (!reading.Relics().Any(one => one.Id == relic)) return Refusal.Because("relics/no-such-relic");
        if (reading.SideQuestOf(relic) is { } other && other.Id != id) return Refusal.Because("trade/promised");
        if (reading.OnCombinator().Contains(relic)) return Refusal.Because("relics/lies-there-already");
        return reading.Def(reading.Relic(relic).Thing).Tag == asks.Tag ? null : Refusal.Because("trade/not-what-they-want");
    }

    public static bool IsForSale(this Reading reading, Id<Unit> captive) => reading.Of(TradeState.ForSale.Part).Captives.Contains(captive);

    internal static void Add(Registry to)
    {
        to.Command<Deliver>(WhyNotDeliver, (change, deliver) =>
        {
            AsksGoods asks = Asks<AsksGoods>(change.Now, deliver.For)!;
            change.Promise(deliver.For, quest => quest with { Goods = change.Promise([new(Holdings.Of(asks.Good), asks.HowMuch)], Line.Of("trade/side-quest")) });
        });
        to.Command<Lend>((reading, lend) => reading.WhyNotLend(lend.For, lend.Merc), (change, lend) =>
        {
            change.Release(lend.For);
            change.Promise(lend.For, quest => quest with { Who = lend.Merc });
            change.SetDuty(lend.Merc, new(DutyKind.OnLoan, change.Now.Week()));
        });
        to.Command<HandOver>((reading, hand) => reading.WhyNotHandOver(hand.For, hand.Captive), (change, hand) => change.PromiseCaptive(hand.For, hand.Captive));
        to.Command<HandOverRelic>((reading, hand) => reading.WhyNotHandOver(hand.For, hand.Relic), (change, hand) => change.Promise(hand.For, quest => quest with { Relic = hand.Relic }));
        to.Command<TakeBack>(
            (reading, back) => reading.SideQuest(back.From) is { IsPromised: true } ? null : Refusal.Because("trade/nothing-promised"),
            (change, back) => change.Release(back.From));
        to.Command<TurnDown>(
            (reading, turn) => reading.SideQuest(turn.SideQuest) is not { } quest ? Gone : quest.IsPromised ? Refusal.Because("trade/promised") : reading.CantPay(PriceOfTurningDown(reading)),
            (change, turn) =>
            {
                change.Pay(PriceOfTurningDown(change.Now), Line.Of("trade/turned-down"));
                SideQuest quest = change.Now.SideQuest(turn.SideQuest)!;
                change.Drop(TradeState.SideQuests, quest.Id);
                change.Tell(new SideQuestTurnedDown(quest));
            },
            cost: (reading, _) => PriceOfTurningDown(reading));
        to.Command<SellCaptive>(
            (reading, sell) => reading.Able<SellsCaptives>().Count == 0 ? Refusal.Because("trade/no-captive-market")
                : reading.WhyNotSell(sell.Captive, besides: null) ?? (reading.IsTrained(sell.Captive) ? null : Refusal.Because("trade/not-trained", ("who", new Somebody(sell.Captive)))),
            (change, sell) => change.PutForSale(captives => [.. captives.Where(one => one != sell.Captive), sell.Captive]));
        to.Command<KeepCaptive>(
            (reading, keep) => reading.IsForSale(keep.Captive) ? null : Refusal.Because("trade/nothing-promised"),
            (change, keep) => change.PutForSale(captives => captives.Where(one => one != keep.Captive).ToSeq()));
        Offers(to);
        Forbids(to);
        to.Hear<UnitLeft>((change, left) => change.Forget(left.Unit));
        to.Hear<StandingChanged>((change, changed) => change.Forget(changed.Unit));
        to.Hear<SkillForgotten>((change, forgotten) =>
        {
            if (change.Now.SideQuestOf(forgotten.Unit)?.Asks is AsksLoan asks && asks.Skill == forgotten.Skill) change.Forget(forgotten.Unit);
        });
    }

    internal static Refusal Gone => Refusal.Because("trade/gone");

    internal static bool Fits(Reading reading, AsksCaptive asks, Id<Unit> captive) => reading.SkillsOf(captive).GetValueOrDefault(asks.Skill) is { } skill && skill.Star >= asks.Star && skill.Level >= asks.Level
        && (asks.Besides is not { } besides || reading.Holds([besides], Cast.Nobody.With(UnitsModule.A, captive)));

    /// <summary>Nobody can do anything with this captive, or they are promised already.</summary>
    internal static Refusal? WhyNotSell(this Reading reading, Id<Unit> captive, Id<SideQuest>? besides)
    {
        if (reading.WhyNotLeave(captive) is { } no) return no;
        if (reading.Unit(captive).Standing != Standing.Captive) return Refusal.Because("captives/no-captive", ("who", new Somebody(captive)));
        if (reading.WhyOnTheRun(captive) is { } away) return away;
        if (reading.LessonOf(captive) is not null) return Refusal.Because("training/in-a-lesson", ("who", new Somebody(captive)));
        return reading.SideQuestOf(captive) is { } quest && quest.Id != besides ? PromisedAway(captive) : null;
    }

    internal static void PromiseCaptive(this Change change, Id<SideQuest> id, Id<Unit> captive)
    {
        change.Release(id);
        change.Forget(captive);
        change.Promise(id, quest => quest with { Who = captive });
        if (!change.Now.IsTrained(captive)) change.TrainForBuyer(captive, change.Now.SideQuests().TakeWhile(quest => quest.Id != id).Count(quest => quest.Asks is AsksCaptive && quest.Who is not null));
    }

    /// <summary>What was promised for it is ours again.</summary>
    internal static void Release(this Change change, Id<SideQuest> id)
    {
        SideQuest quest = change.Now.SideQuest(id)!;
        if (!quest.IsPromised) return;
        if (quest.Goods is { } goods) change.TakeBack(goods);
        if (quest.Who is { } who)
        {
            if (quest.Asks is AsksCaptive) change.StopForBuyer(who);
            else if (change.Now.DutyOf(who)?.Kind == DutyKind.OnLoan) change.EndDuty(who);
        }
        change.Put(TradeState.SideQuests, id, quest with { Goods = null, Who = null, Relic = null });
    }

    private static void Promise(this Change change, Id<SideQuest> id, Func<SideQuest, SideQuest> with) => change.Put(TradeState.SideQuests, id, with(change.Now.SideQuest(id)!));

    private static void PutForSale(this Change change, Func<Seq<Id<Unit>>, Seq<Id<Unit>>> otherwise) => change.Set(TradeState.ForSale, new(otherwise(change.Now.Of(TradeState.ForSale.Part).Captives)));

    /// <summary>They are gone, or aren't any more what they were promised as.</summary>
    internal static void Forget(this Change change, Id<Unit> unit)
    {
        if (change.Now.SideQuestOf(unit) is { } quest) change.Release(quest.Id);
        if (change.Now.IsForSale(unit)) change.PutForSale(captives => captives.Where(one => one != unit).ToSeq());
    }

    private static T? Asks<T>(Reading reading, Id<SideQuest> id) where T : Asked => reading.SideQuest(id)?.Asks as T;

    internal static int OwnLevel(Reading reading, Id<Unit> unit, Key<Skill> skill) => reading.SkillsOf(unit).GetValueOrDefault(skill)?.Level ?? 0;

    private static Cost PriceOfTurningDown(Reading reading) => new() { Pays = [new(Holdings.Gold, reading.The<TradeNumbers>().Office.LettingGo)] };

    private static Refusal? WhyNotDeliver(Reading reading, Deliver deliver)
    {
        if (reading.SideQuest(deliver.For) is not { Asks: AsksGoods asks } quest) return Gone;
        return quest.IsPromised ? Refusal.Because("trade/promised") : reading.CantPay(new() { Pays = [new(Holdings.Of(asks.Good), asks.HowMuch)] });
    }

    private static Refusal PromisedAway(Id<Unit> unit) => Refusal.Because("trade/somebody-promised", ("who", new Somebody(unit)));

    private static void Offers(Registry to)
    {
        to.Offer<Id<SideQuest>>((reading, id) =>
        {
            SideQuest quest = reading.SideQuest(id)!;
            if (quest.IsPromised) return [new TakeBack(id)];
            IEnumerable<Command> ways = quest.Asks switch
            {
                AsksGoods => [new Deliver(id)],
                AsksLoan => reading.Mercs().Select(merc => new Lend(id, merc)),
                AsksCaptive => reading.Captives().Select(captive => new HandOver(id, captive)),
                AsksRelic => reading.Relics().Select(relic => new HandOverRelic(id, relic.Id)),
                _ => [],
            };
            return [.. ways, new TurnDown(id)];
        });
        to.Offer<Id<Unit>>((reading, unit) => reading.Unit(unit).Standing != Standing.Captive ? [] : reading.IsForSale(unit) ? [new KeepCaptive(unit)] : [new SellCaptive(unit)]);
    }

    /// <summary>Whoever or whatever is promised stays fit for it.</summary>
    private static void Forbids(Registry to)
    {
        to.Forbid<Dismiss>((reading, act) => WhyPromised(reading, act.Unit));
        to.Forbid<LetGo>((reading, act) => WhyPromised(reading, act.Unit));
        to.Forbid<Captives.Convert>((reading, act) => WhyPromised(reading, act.Captive));
        to.Forbid<SellRelic>((reading, act) => WhyPromised(reading, act.Relic));
        to.Forbid<PutOnCombinator>((reading, act) => WhyPromised(reading, act.Relic));
        to.Forbid<UseItem>((reading, act) => act.On is AtRelic at ? WhyPromised(reading, at.Relic) : null);
    }

    private static Refusal? WhyPromised(Reading reading, Id<Unit> unit) => reading.SideQuestOf(unit) is not null || reading.IsForSale(unit) ? PromisedAway(unit) : null;

    private static Refusal? WhyPromised(Reading reading, Id<Relic> relic) => reading.SideQuestOf(relic) is null ? null : Refusal.Because("trade/promised");
}
