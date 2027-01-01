using System.Collections.Immutable;
using Misfits.Core;
using Misfits.Items;
using Misfits.Relics;
using Misfits.Units;

namespace Misfits.Views;

/// <summary>The shelves of the Inventory, in this order.</summary>
public enum ItemFamily { Healing, Stars, Books, NewSkills, Changes, Orbs }

/// <summary>A pile of the same things.</summary>
/// <param name="Kind">Its name among all kinds.</param>
/// <param name="Does">What it is good for.</param>
/// <param name="Star">None, where the kind has none.</param>
/// <param name="Skill">Only of one for a single skill.</param>
/// <param name="Rarity">From 1, the most common, as all rarities are ordered.</param>
/// <param name="IsForRelics">It is used on a relic. Otherwise on somebody.</param>
public sealed record ItemView(string Kind, Star? Star, Key<Skill>? Skill, Line Name, Line Does, int Rarity, ItemFamily Family, int HowMany, Amount Price, Command Sells, bool IsForRelics);

/// <summary>Something that can come of it, and how surely.</summary>
/// <param name="From">The stars of the skill before. None: it is learned, forgotten or trained.</param>
/// <param name="IsLoss">Nobody would wish for it.</param>
public sealed record MayView(Line What, Share Chance, Key<Skill>? Skill, Key<AttributeKind>? Attribute, Star? From, Star? To, bool IsLoss);

/// <summary>One way to use it: on this skill, on that wound.</summary>
/// <param name="Which">None: there is nothing to choose.</param>
/// <param name="May">All that can come of it. Empty where it can't be used.</param>
public sealed record UseWay(Line? Which, Key<Skill>? Skill, Command Does, Line? WhyNot, Seq<MayView> May);

/// <param name="Ways">Those that can be used first.</param>
/// <param name="WhyNot">None: there is a way.</param>
public sealed record UserView(PersonView Who, Seq<UseWay> Ways, Line? WhyNot);

/// <summary>How somebody was before an item was used on them: a reading always shows the game as it is now.</summary>
public sealed record BeforeUse(Seq<AttributeView> Attributes, ImmutableSortedDictionary<Key<Skill>, OwnSkill> Skills);

public sealed record RelicUserView(RelicCardView Relic, UseWay Way);

public static class InventoryShown
{
    public static Seq<ItemView> InventoryPage(this Reading reading) => reading.Inventoried().Select(pile => View(reading, pile.Item, pile.HowMany)).OrderBy(item => item.Family).ToSeq();

    /// <summary>Everybody here: those it is good for first, and of the others why not.</summary>
    public static Seq<UserView> UsersOf(this Reading reading, ItemView item) => reading.Choices(ItemOf(item)).Where(choice => choice.Command is UseItem { On: AtUnit })
        .GroupBy(choice => ((AtUnit)((UseItem)choice.Command).On).Unit)
        .Select(ofOne =>
        {
            Seq<UseWay> ways = ofOne.Select(choice => Way(reading, choice)).OrderBy(way => way.WhyNot is not null).ToSeq();
            return new UserView(reading.PersonView(ofOne.Key), ways, ways[0].WhyNot);
        })
        .OrderBy(user => user.WhyNot is not null).ToSeq();

    public static Seq<RelicUserView> RelicsFor(this Reading reading, ItemView item) => reading.Choices(ItemOf(item)).Where(choice => choice.Command is UseItem { On: AtRelic })
        .Select(choice => new RelicUserView(reading.RelicCard(reading.Relic(((AtRelic)((UseItem)choice.Command).On).Relic), choice.Command), Way(reading, choice)))
        .OrderBy(one => one.Way.WhyNot is not null).ThenByDescending(one => one.Relic.Star).ToSeq();

    /// <summary>To be asked before it is used, for <see cref="WhatCame"/>. None: it is for a relic.</summary>
    public static BeforeUse? BeforeUse(this Reading reading, UseWay way) => ((UseItem)way.Does).On is AtUnit at ? new(reading.PersonView(at.Unit).Attributes, reading.SkillsOf(at.Unit)) : null;

    /// <summary>It was used: which of all that could come of it came, by what is another now than it was before.</summary>
    public static Seq<MayView> WhatCame(this Reading reading, BeforeUse? before, UseWay way) => before is null || way.May.Count == 1 || reading.BeforeUse(way) is not { } after ? way.May
        : way.May.Where(may => Came(before, after, may)).ToSeq();

    private static bool Came(BeforeUse before, BeforeUse after, MayView may)
    {
        if (may.Attribute is { } attribute) return Born(after) - Born(before) is var by && (may.IsLoss ? by < Amount.Zero : by > Amount.Zero);
        if (may.Skill is not { } skill) return true;
        OwnSkill? was = before.Skills.GetValueOrDefault(skill), now = after.Skills.GetValueOrDefault(skill);
        return may switch
        {
            { From: not null, To: { } to } => now?.Star == to,
            { To: not null } => was is null && now is not null,
            { IsLoss: true } => was is not null && now is null,
            _ => was != now,
        };

        Amount Born(BeforeUse of) => of.Attributes.First(one => one.Attribute == attribute).Born;
    }

    private static ItemView View(Reading reading, Item item, int howMany)
    {
        Use does = reading.Def(item.Kind).Does;
        return new(item.Kind.Name, item.Star, item.Skill, reading.NameOf(item), reading.WhatItDoes(item), reading.Def(reading.RarityOf(item)).Order, FamilyOf(does), howMany, reading.SellPrice(item), new SellItem(item), does is UseOnRelic);
    }

    private static ItemFamily FamilyOf(Use does) => does switch
    {
        HealsWound => ItemFamily.Healing,
        RaisesStar => ItemFamily.Stars,
        GivesXp => ItemFamily.Books,
        TeachesSkill => ItemFamily.NewSkills,
        UseOnRelic => ItemFamily.Orbs,
        _ => ItemFamily.Changes,
    };

    private static Item ItemOf(ItemView item) => new(new(item.Kind), item.Star, item.Skill);

    private static UseWay Way(Reading reading, Choice choice)
    {
        UseItem use = (UseItem)choice.Command;
        (Line? which, Key<Skill>? skill) = use.On switch
        {
            AtUnit { Skill: { } one } => (reading.NameOf(one), one),
            AtUnit { Wound: { } wound } at => (Wounds.NameOf(reading.WoundsOf(at.Unit).First(one => one.Id == wound)), null),
            _ => ((Line?)null, (Key<Skill>?)null),
        };
        return new(which, skill, use, choice.Refused?.Why, choice.Refused is null ? reading.MayCome(use).Select(may => new MayView(may.What, may.Chance, may.Skill, may.Attribute, may.From, may.To, may.IsLoss)).ToSeq() : []);
    }
}
