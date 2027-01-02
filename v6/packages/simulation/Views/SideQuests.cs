using Misfits.Calendar;
using Misfits.Core;
using Misfits.Factions;
using Misfits.Fort;
using Misfits.Quests;
using Misfits.Relics;
using Misfits.Stock;
using Misfits.Trade;
using Misfits.Units;
using Misfits.Work;

namespace Misfits.Views;

/// <summary>What a side quest wants, as its note shows it.</summary>
public abstract record WantView
{
    /// <param name="Stock">What there is of it, with what lies ready for this one.</param>
    public sealed record Goods(Key<Good> Good, Line Name, Amount HowMuch, Amount Stock) : WantView;

    /// <summary>A merc for a week.</summary>
    public sealed record Merc(Key<Skill> Skill, Line Name, int Level) : WantView;

    /// <param name="Level">1: any level will do.</param>
    /// <param name="Of">Their people, a trait or a background, and what it is called.</param>
    public sealed record Captive(Key<Skill> Skill, Line Name, Star Star, int Level, (Topic Thing, Line Name)? Of, Gender? Gender) : WantView;

    /// <summary>Any relic of such a kind.</summary>
    public sealed record Relic(Key<RelicTag> Tag, Line Name) : WantView;
}

public enum SideState
{
    /// <summary>Nothing and nobody we have would do.</summary>
    Lacking,
    /// <summary>Somebody would do once they obey.</summary>
    AfterTraining,
    /// <summary>It can be done now.</summary>
    Ready,
    /// <summary>It is promised, and will be paid as the week ends.</summary>
    Promised,
}

/// <summary>A side quest's note on the board.</summary>
/// <param name="Gold">What is sure of it; who is more worth earns more.</param>
/// <param name="IsLeast">Whoever goes brings more than that.</param>
/// <param name="WeeksLeft">With this one.</param>
/// <param name="IsNew">It came this week (point 1179).</param>
/// <param name="Who">Who is promised; or the best of those who could go.</param>
/// <param name="Weeks">Until the captive obeys whom they would take, or are promised.</param>
public sealed record SideQuestView(Id<SideQuest> Id, WantView Wants, Amount Gold, bool IsLeast, Seq<LootView> Loot, int WeeksLeft, bool IsNew, SideState State, Seq<PersonView> Who, int? Weeks)
{
    /// <summary>None: people from around here.</summary>
    public AskedBy? Client { get; init; }
    /// <summary>What it brings and costs with the factions once it is done.</summary>
    public Seq<FavourChange> Favour { get; init; } = [];
    /// <summary>The one that is promised; or the cheapest that would do.</summary>
    public RelicCardView? Relic { get; init; }
}

/// <param name="Gold">What they would earn there.</param>
/// <param name="WhyNot">None: they can go.</param>
/// <param name="IsInSquad">They can't, because of this week's quest.</param>
public sealed record CanGoView(PersonView Who, Amount Gold, Line? WhyNot, bool IsPromised, bool IsInSquad, Command Does);

/// <param name="Gold">What is paid for it.</param>
public sealed record RelicCanGoView(RelicCardView Relic, Amount Gold, Line? WhyNot, bool IsPromised, Command Does);

/// <summary>A side quest's drawer: who or what could go, and what it takes to have another in its place.</summary>
/// <param name="Xp">Of the merc who works there.</param>
/// <param name="Delivers">Only where goods are wanted: puts them aside, or takes them back.</param>
/// <param name="AnotherCosts">In gold.</param>
public sealed record SideDrawerView(SideQuestView Quest, Seq<CanGoView> Who, Seq<RelicCanGoView> Relics, Amount Xp, Command? Delivers, Line? WhyNotDeliver, Amount AnotherCosts, Line? WhyNoOther);

/// <summary>What the Contracts Office brings.</summary>
/// <param name="Places">How many requests can stand at once.</param>
/// <param name="Bonus">In gold, what a request that comes now pays beyond what it takes.</param>
public sealed record ContractsView(Seq<SideQuestView> Notes, int Places, Amount Bonus, Share Effectiveness);

public static class SideQuestsShown
{
    private const int Faces = 2;
    private static readonly Derived<TheGame, Seq<SideQuestView>> View = new("the side quests' notes", (reading, _) => reading.SideQuests().Select(quest => Note(reading, quest)).ToSeq());

    /// <summary>All that hang on the board, the oldest first.</summary>
    public static Seq<SideQuestView> SideQuestNotes(this Reading reading) => reading.Get(View);

    public static ContractsView ContractsView(this Reading reading, Key<BuildingKind> office) =>
        new(reading.SideQuestNotes(), reading.PlacesOn(Board.GoodsAndLoans) + reading.PlacesOn(Board.Captives), reading.BonusNow(), reading.EffectivenessOf(office).Total - Share.All);

    /// <summary>None: it is over.</summary>
    public static SideDrawerView? SideDrawer(this Reading reading, Id<SideQuest> id)
    {
        if (reading.SideQuest(id) is not { } quest) return null;
        Command? delivers = quest.Asks is not AsksGoods ? null : quest.IsPromised ? new TakeBack(id) : new Deliver(id);
        Command another = new TurnDown(id);
        return new(Note(reading, quest), Everybody(reading, quest), Relics(reading, quest), reading.XpOf(quest), delivers, delivers is null ? null : reading.Refuse(delivers)?.Why,
            reading.The<TradeNumbers>().Office.LettingGo, reading.Refuse(another)?.Why);
    }

    private static SideQuestView Note(Reading reading, SideQuest quest)
    {
        CanGoView[] can = [.. Everybody(reading, quest).Where(one => one.WhyNot is null || one.IsPromised)], now = [.. can.Where(one => one.Who.Captive is not { IsTrained: false })];
        RelicCanGoView[] relics = [.. Relics(reading, quest).Where(one => one.WhyNot is null || one.IsPromised)];
        bool isReady = quest.Asks is AsksGoods ? reading.Refuse(new Deliver(quest.Id)) is null : now.Length + relics.Length > 0;
        SideState state = quest.IsPromised ? SideState.Promised : isReady ? SideState.Ready : can.Length > 0 ? SideState.AfterTraining : SideState.Lacking;
        // Who is promised stands first.
        CanGoView[] shown = quest.IsPromised ? [.. can.Where(one => one.IsPromised)] : now.Length > 0 ? now : can;
        Amount[] pays = quest.IsPromised ? [.. shown.Select(one => one.Gold), .. relics.Where(one => one.IsPromised).Select(one => one.Gold)] : [.. shown.Select(one => one.Gold), .. relics.Select(one => one.Gold)];
        return new(quest.Id, Wants(reading, quest), pays.Length > 0 ? pays.Min() : quest.Gold, !quest.IsPromised && quest.Asks is not AsksGoods, quest.Loot.Select(loot => LootView.Of(reading, loot)).ToSeq(),
            quest.LastWeek - reading.Week() + 1, quest.Week == reading.Week(), state, shown.Take(Faces).Select(one => one.Who).ToSeq(),
            shown.Select(one => one.Who.Captive is { IsTrained: false } captive ? captive.Weeks : null).Min())
        {
            Client = quest.Deal is { } deal && reading.Def(deal.Faction) is var faction ? new(faction.Key, reading.NameOf(faction.Country), faction.Cloth) : null,
            Favour = quest.Deal?.Pays ?? [],
            Relic = relics.FirstOrDefault()?.Relic,
        };
    }

    private static WantView Wants(Reading reading, SideQuest quest) => quest.Asks switch
    {
        AsksGoods goods => new WantView.Goods(goods.Good, reading.NameOf(goods.Good), goods.HowMuch, reading.Free(Holdings.Of(goods.Good)) + (quest.Goods is null ? Amount.Zero : goods.HowMuch)),
        AsksLoan loan => new WantView.Merc(loan.Skill, reading.NameOf(loan.Skill), loan.Level),
        AsksCaptive captive => new WantView.Captive(captive.Skill, reading.NameOf(captive.Skill), captive.Star, captive.Level, captive.Besides switch
        {
            IsOfPeople people => (new Topic.OfPeople(people.People), reading.NameOf(people.People)),
            HasTrait has => (new Topic.OfMark(reading.TraitMark(has.Trait).Kind, has.Trait.Name, Gender.Man), reading.NameOf(has.Trait)),
            HasBackground has => (new Topic.OfMark(MarkKind.Background, has.Background.Name, Gender.Man), reading.NameOf(has.Background)),
            _ => null,
        }, (captive.Besides as IsOfGender)?.Gender),
        AsksRelic relic => new WantView.Relic(relic.Tag, reading.NameOf(relic.Tag)),
        _ => throw new ArgumentOutOfRangeException(nameof(quest), quest.Asks, "Nobody says what it wants."),
    };

    /// <summary>The best first, and after them those who can't.</summary>
    private static Seq<CanGoView> Everybody(Reading reading, SideQuest quest)
    {
        HashSet<Id<Unit>> squad = [.. reading.SentNow().Squad.Select(goer => goer.Unit)];
        return quest.Asks switch
        {
            AsksLoan asks => All(reading.Mercs(), asks.Skill, merc => reading.WhyNotLend(quest.Id, merc), merc => new Lend(quest.Id, merc)),
            AsksCaptive asks => All(reading.Captives(), asks.Skill, captive => reading.WhyNotHandOver(quest.Id, captive), captive => new HandOver(quest.Id, captive)),
            _ => [],
        };

        Seq<CanGoView> All(IEnumerable<Id<Unit>> who, Key<Skill> skill, Func<Id<Unit>, Refusal?> whyNot, Func<Id<Unit>, Command> does) =>
            who.Select(one => (Is: one, IsPromised: quest.Who == one)).Select(one => new CanGoView(reading.PersonView(one.Is), reading.GoldFor(quest, one.Is), whyNot(one.Is)?.Why, one.IsPromised, squad.Contains(one.Is), one.IsPromised ? new TakeBack(quest.Id) : does(one.Is)))
                .OrderByDescending(one => one.IsPromised).ThenBy(one => one.WhyNot is null ? 0 : 1).ThenBy(one => one.Who.Captive is { IsTrained: false } ? 1 : 0)
                .ThenByDescending(one => one.Who.Skills.FirstOrDefault(own => own.Skill == skill)?.Own ?? 0).ThenByDescending(one => one.Gold).ThenBy(one => one.Who.Unit).ToSeq();
    }

    private static Seq<RelicCanGoView> Relics(Reading reading, SideQuest quest) => quest.Asks is not AsksRelic asks ? [] : reading.RelicsPage().Select(sheet => sheet.Card)
        .Where(card => reading.Def(reading.Relic(card.Relic).Thing).Tag == asks.Tag)
        .Select(card => new RelicCanGoView(card, reading.GoldFor(quest, reading.Relic(card.Relic)), reading.WhyNotHandOver(quest.Id, card.Relic)?.Why, quest.Relic == card.Relic, quest.Relic == card.Relic ? new TakeBack(quest.Id) : new HandOverRelic(quest.Id, card.Relic)))
        .OrderByDescending(one => one.IsPromised).ThenBy(one => one.WhyNot is null ? 0 : 1).ThenBy(one => one.Gold).ToSeq();
}
