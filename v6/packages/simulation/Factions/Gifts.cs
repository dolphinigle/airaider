using Misfits.Calendar;
using Misfits.Core;
using Misfits.Finds;
using Misfits.Fort;
using Misfits.Stock;
using Misfits.Units;
using Misfits.Work;

namespace Misfits.Factions;

/// <summary>What a faction gives, and what it likes to give.</summary>
public static class Gifts
{
    private static readonly Amount One = Amount.Of(1);

    /// <summary>Of what they give, and of what comes from their quests.</summary>
    private static readonly Derived<(Key<Faction> Faction, bool IsDeal), OwnLoot> TheirLoot = new("loot of a faction", (reading, asked) =>
    {
        FactionNumbers numbers = reading.The<FactionNumbers>();
        Faction faction = reading.Def(asked.Faction);
        List<LootRow> rows = [.. reading.Defs<LootRow>().Select(row => faction.Loot.Contains(row.Key) ? row with { Weight = (row.Weight > One ? row.Weight : One) * numbers.Leaning } : row)];
        rows.AddRange(reading.Defs<TheirRow>().Select(row => new LootRow(new(row.Key.Name), row.Weight, row.Holds with { Skills = faction.Skills })));
        if (asked.IsDeal) rows.Add(new(new("favour"), numbers.FavourRow.Weight, new HoldsAmount(Favour.HoldingOf(faction.Key), numbers.FavourRow.Rarity)));
        return new(rows.ToSeq())
        {
            GoldTimes = faction.LikesGold ? numbers.Leaning : 1,
            Goods = reading.Defs<Recipe>().Where(recipe => faction.Goods.Contains(recipe.Building)).Select(recipe => reading.GoodOf(recipe.Makes)?.Key).OfType<Key<Good>>().Distinct().ToSeq(),
            GoodsTimes = numbers.Leaning,
        };
    });

    /// <param name="isDeal">For work we did: then it may be more favour, too.</param>
    public static OwnLoot LootOf(this Reading reading, Key<Faction> faction, bool isDeal) => reading.Get(TheirLoot, (faction, isDeal));

    /// <summary>Whoever comes from them is of their people.</summary>
    public static Seq<Lean> LeansOf(this Reading reading, Key<Faction> faction) => [new PeopleLean(reading.The<FindNumbers>().Sure, reading.Def(faction).People)];

    public static Taste TasteOf(this Reading reading, Key<Faction> faction) => new(reading.Def(faction).Traits, reading.Def(faction).Backgrounds, reading.The<FactionNumbers>().Leaning);

    /// <returns>What it was.</returns>
    internal static Seq<Loot> GiveGift(this Change change, Key<Faction> faction, Reward gift, Dice dice, bool withEvent)
    {
        GiftLike like = change.Now.Def(gift.Step).Gift!;
        Seq<Loot> loot = change.Now.Pull(dice, new(change.Now.The<StockNumbers>().GoldForWork * gift.Needs.AsShare(), like.Difficulty, like.Level) { Own = change.Now.LootOf(faction, isDeal: false), Leans = change.Now.LeansOf(faction), Taste = change.Now.TasteOf(faction) });
        change.GiveLoot(loot, From(change.Now, faction));
        change.Tell(new GiftCame(faction, loot, withEvent));
        return loot;
    }

    internal static void GiveSomebody(this Change change, Key<Faction> faction, Reward somebody, bool isCaptive, Gender? gender, bool withEvent)
    {
        Id<Find> find = change.AddCovered(new(isCaptive ? FindKind.Captive : FindKind.Recruit, somebody.Star!.Value)
        {
            Leans = gender is { } one ? [.. change.Now.LeansOf(faction), new GenderLean(change.Now.The<FindNumbers>().Sure, one)] : change.Now.LeansOf(faction),
            Taste = change.Now.TasteOf(faction),
        }, From(change.Now, faction));
        change.Tell(new UnitCame(faction, find, withEvent));
    }

    /// <summary>For good. A second one is worth nothing.</summary>
    internal static void GiveBlueprint(this Change change, Key<Faction> faction, Teaches what, bool withEvent)
    {
        if (change.Now.HasBlueprint(faction, what)) return;
        change.SetBond(faction, bond => bond with { Blueprints = bond.Blueprints.Add(what, change.Now.Week()) });
        change.Tell(new BlueprintCame(faction, what, withEvent));
    }

    /// <summary>What only a blueprint lets the player do.</summary>
    internal static void Add(Registry to)
    {
        to.Forbid<BuyUpgrade>((reading, buy) => reading.Def(buy.Upgrade) is { NeedsBlueprint: true, Building: var building } && !reading.Defs<Faction>().Any(faction => faction.Crown == building && reading.HasBlueprint(faction.Key, Teaches.Building))
            ? Refusal.Because("factions/no-blueprint") : null);
        to.Forbid<SetWish>((reading, set) => set.Wish.Peoples.Any(people => !reading.Defs<Faction>().Any(faction => faction.People == people && reading.HasBlueprint(faction.Key, Teaches.People)))
            ? Refusal.Because("factions/no-blueprint-of-people") : null);
    }

    private static Source From(Reading reading, Key<Faction> faction) => new(Line.Of("factions/gift", ("faction", reading.NameOf(faction))), WeWereThere: false) { Giver = faction.Name };
}
