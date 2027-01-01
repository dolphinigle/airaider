using Misfits.Calendar;
using Misfits.Captives;
using Misfits.Core;
using Misfits.Factions;
using Misfits.Finds;
using Misfits.Fort;
using Misfits.Quests;
using Misfits.Relics;
using Misfits.Stock;
using Misfits.Units;
using Misfits.Work;

namespace Misfits.Trade;

/// <summary>Makes one side quest: what is asked, and what it pays. Nothing of it changes afterwards.</summary>
/// <param name="deal">The faction that asks. None: somebody from around here.</param>
internal sealed class Writer(Reading reading, Building office, Dice dice, Deal? deal)
{
    /// <summary>More askers than any list has names.</summary>
    private const int ManyNames = 1_000_000;

    private readonly TradeNumbers _numbers = reading.The<TradeNumbers>();
    private readonly Faction? _faction = deal is null ? null : reading.Def(deal.Faction);
    private readonly Unrounded _bonus = Office.BonusOf(reading, office);

    public SideQuest Write(Id<SideQuest> id, Board board, FactionWork what)
    {
        (Asked asks, Amount gold, Amount asLoot) = what switch
        {
            FactionWork.Goods => Goods(),
            FactionWork.Loan => WithBonus(Loan()),
            FactionWork.Captive => WithBonus(board == Board.Captives ? Captive() : CaptiveOfOurs()),
            FactionWork.Relic => WithBonus(new AsksRelic(reading.Def(dice.Pick(reading.Relics()).Thing).Tag)),
            _ => throw new InvalidOperationException($"{what} is no side quest."),
        };
        int week = reading.Week(), sooner = _numbers.Office.MoreOrLess;
        return new(id, board, asks, week, week + _numbers.Office.Weeks - 1 + dice.Below(2 * sooner + 1) - sooner, dice.Below(ManyNames))
        {
            Gold = gold,
            Loot = asLoot > Amount.Zero ? reading.Pull(dice, Order(asLoot)) : [],
            Deal = deal is null ? null : reading.WithPay(deal, _bonus.ToWhole(), reading.The<FactionNumbers>().Deals.RequestPays),
        };
    }

    /// <summary>A faction pays the bonus in what it likes to give.</summary>
    private (Asked, Amount Gold, Amount AsLoot) WithBonus(Asked asks) => _faction is null ? (asks, _bonus.ToWhole(), Amount.Zero) : (asks, Amount.Zero, _bonus.ToWhole());

    /// <summary>So many that what they pay over their worth is the bonus. People pay a part of it in loot; a faction all but the worth.</summary>
    private (Asked, Amount Gold, Amount AsLoot) Goods()
    {
        Good good = PickGood();
        Share pays = _numbers.GoodsPay[good.Tier - 1];
        Unrounded worth = Unrounded.Of(reading.WorthInGold(good.Key));
        Amount howMuch = (_bonus / (pays - Share.All) / worth).ToWhole();
        if (howMuch < Amount.Of(1)) howMuch = Amount.Of(1);
        Unrounded worthOfAll = worth * Unrounded.Of(howMuch);
        Amount price = (worthOfAll * pays).ToWhole();
        Amount gold = _faction is null ? Rounding.ToWhole(price * reading.Def(new Key<QuestShape>(_numbers.Office.PaysAs.Name)).Gold) : worthOfAll.ToWhole();
        return (new AsksGoods(good.Key, howMuch), gold, price - gold);
    }

    /// <summary>What the fort can make, has or uses; of no higher tier than the office's, unless there is nothing else.</summary>
    private Good PickGood()
    {
        Good[] known = [.. reading.Buildings().SelectMany(building => reading.Unlocked(building.Kind)).Select(recipe => recipe.Makes)
            .Concat(reading.Everything().Where(what => reading.Free(what) >= Amount.Of(1) || reading.LastWeek(what).Used > Amount.Zero))
            .Distinct().Order().Select(reading.GoodOf).OfType<Good>()];
        if (known.Length == 0) known = [.. _numbers.Stall.FromStart.Select(reading.Def)];
        int most = Math.Max(office.Tier, known.Min(good => good.Tier));
        Seq<Key<Good>> liked = _faction is null ? [] : reading.LootOf(_faction.Key, isDeal: true).Goods;
        return dice.Pick([.. known.Where(good => good.Tier <= most)], good => Weight(liked.Contains(good.Key)));
    }

    /// <summary>Something one of us can do, or nearly.</summary>
    private AsksLoan Loan()
    {
        Id<Unit> like = dice.Pick(reading.Mercs());
        Key<Skill> skill = PickSkill(reading.SkillsOf(like).Keys);
        int level = 1 + dice.Below(reading.SkillsOf(like)[skill].Level) + (dice.Chance(_numbers.Office.AboveOurs) ? 1 : 0);
        return new(skill, level, reading.ExpectedEffectiveness(reading.WorldLevel()));
    }

    private AsksCaptive Captive()
    {
        CaptiveBuyers buyers = _numbers.Captives;
        Star most = buyers.Most[Math.Min(reading.TierAt(reading.WorldLevel()), buyers.Most.Count) - 1];
        bool isChoosy = dice.Chance(buyers.Choosy);
        Id<Unit>[] fit = [.. reading.Captives().Where(captive => Wanted(captive).Any())];
        if (fit.Length > 0 && dice.Chance(buyers.LikeOurs))
        {
            Id<Unit> like = dice.Pick(fit);
            Key<Skill> skill = PickSkill(Wanted(like));
            Star star = reading.SkillsOf(like)[skill].Star;
            return Asking(skill, star < most ? star : most, isChoosy ? dice.Pick(ThingsAbout(like)) : null);
        }
        Key<Skill> any = PickSkill(reading.Defs<Skill>().Select(skill => skill.Key).Where(skill => skill != buyers.Never));
        Star asked = new(buyers.Least.Halves + dice.Below(most.Halves - buyers.Least.Halves + 1));
        return Asking(any, asked, !isChoosy ? null : dice.Below(2) == 0 ? new IsOfGender(UnitsModule.A, dice.Pick(Enum.GetValues<Gender>())) : new IsOfPeople(UnitsModule.A, dice.Pick(reading.Defs<People>(), people => people.Weight).Key));

        IEnumerable<Key<Skill>> Wanted(Id<Unit> captive) => reading.SkillsOf(captive).Where(skill => skill.Key != buyers.Never && skill.Value.Star >= buyers.Least).Select(skill => skill.Key);

        AsksCaptive Asking(Key<Skill> skill, Star star, Condition? besides) => new(skill, star, 1, isChoosy ? buyers.ChoosyPays : buyers.Pays) { Besides = besides };

        // Whom they love is nobody's business.
        IReadOnlyList<Condition> ThingsAbout(Id<Unit> captive) => reading.Unit(captive) is var who
            ? [new IsOfGender(UnitsModule.A, who.Gender), new IsOfPeople(UnitsModule.A, who.People), .. TraitsOf(who)] : [];
    }

    /// <summary>What a cold war is after: somebody we have, for what they know.</summary>
    private AsksCaptive CaptiveOfOurs()
    {
        Id<Unit>[] trained = [.. reading.Captives().Where(reading.IsTrained)];
        Id<Unit> like = dice.Pick(trained.Length > 0 ? trained : [.. reading.Captives()]);
        Key<Skill> skill = PickSkill(reading.SkillsOf(like).Keys.Where(skill => skill != _numbers.Captives.Never));
        Unit who = reading.Unit(like);
        Condition besides = dice.Pick([new IsOfPeople(UnitsModule.A, who.People), new HasBackground(UnitsModule.A, who.Background), .. TraitsOf(who)], one => Weight(one switch
        {
            IsOfPeople => _faction?.People == who.People,
            HasBackground => _faction?.Backgrounds.Contains(who.Background) == true,
            HasTrait has => _faction?.Traits.Contains(has.Trait) == true,
            _ => false,
        }));
        return new(skill, Star.Lowest, 1 + dice.Below(reading.SkillsOf(like)[skill].Level), Share.All) { Besides = besides };
    }

    private IEnumerable<Condition> TraitsOf(Unit who) => who.Traits.Where(trait => reading.Def(trait).Group != TraitGroup.Orientation).Select(trait => new HasTrait(UnitsModule.A, trait));

    private Key<Skill> PickSkill(IEnumerable<Key<Skill>> from) => dice.Pick([.. from], skill => Weight(_faction?.Skills.Contains(skill) == true));

    private int Weight(bool isLiked) => isLiked ? reading.The<FactionNumbers>().Leaning : 1;

    private PullOrder Order(Amount budget) => new(budget, _numbers.Office.PaysAs, reading.WorldLevel())
    {
        Own = _faction is null ? null : reading.LootOf(_faction.Key, isDeal: true),
        Leans = _faction is null ? [] : reading.LeansOf(_faction.Key),
        Taste = _faction is null ? Taste.None : reading.TasteOf(_faction.Key),
    };
}
