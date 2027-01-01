using Misfits.Core;
using Misfits.Items;
using Misfits.Relics;
using Misfits.Units;

namespace Misfits.Views;

public enum NumberOf { Skill, Attribute, Building, Own }

/// <summary>Which number a relic changes.</summary>
/// <param name="Key">The skill, attribute or building; otherwise a name of its own: "hp", "terror".</param>
public sealed record NumberView(NumberOf Of, string Key, Line Name);

/// <summary>What another relic changes for somebody.</summary>
/// <param name="Now">What the number is now. None: it has none of its own.</param>
public sealed record ChangeView(NumberView What, Amount? Now, Amount Plus, Share Share, bool IsBetter);

/// <param name="Item">The weakest orb that is strong enough. None: there isn't one.</param>
public sealed record OrbView(int HowMany, ItemView? Item, Line? WhyNot);

/// <summary>A relic with everything about it.</summary>
/// <param name="Kind">What it is, in plain words.</param>
/// <param name="FreePlaces">So many effects it could have besides.</param>
/// <param name="TakesOff">None: nobody wears it.</param>
public sealed record RelicSheetView(RelicCardView Card, Line Kind, Line Story, int FreePlaces, Amount Price, Command Sells, Command? TakesOff, OrbView Reroll, OrbView Exalt);

/// <summary>Somebody who could wear it, and all that would change for them.</summary>
/// <param name="Changes">What gets better first. Of who wears it: what it gives them now.</param>
/// <param name="Gives">None: they wear it, or can't.</param>
/// <param name="Gain">For the order only, never shown.</param>
public sealed record WearerView(PersonView Who, Seq<ChangeView> Changes, bool HasIt, Command? Gives, Line? WhyNot, int Gain);

/// <summary>The relics and who wears them.</summary>
public static class RelicsShown
{
    /// <summary>The most stars first, then the most effects.</summary>
    public static Seq<RelicSheetView> RelicsPage(this Reading reading) => reading.Relics().OrderByDescending(relic => relic.Star).ThenByDescending(relic => relic.Value).ThenBy(relic => relic.Id)
        .Select(relic => Sheet(reading, relic)).ToSeq();

    /// <summary>Whom it brings most first.</summary>
    public static Seq<WearerView> WearersFor(this Reading reading, Id<Relic> id)
    {
        Relic relic = reading.Relic(id);
        return reading.Roster().Select(person => Wearer(reading, relic, person)).OrderByDescending(one => one.Gain).ThenByDescending(one => one.Who.Level).ToSeq();
    }

    /// <summary>How many stars of it do anything for them: for the order of the relics beside somebody who is picked.</summary>
    public static int SuitsBy(this Reading reading, Id<Relic> relic, Id<Unit> unit) => reading.GainOf(reading.Relic(relic), unit);

    private static RelicSheetView Sheet(Reading reading, Relic relic)
    {
        TakeOffRelic takesOff = new(relic.Id);
        return new(
            reading.RelicCard(relic, null),
            Line.Of($"relics/relics/{relic.Thing}/kind"),
            Line.Of($"relics/relics/{relic.Thing}/story"),
            reading.The<RelicNumbers>().Places - relic.Effects.Count,
            reading.SellPrice(relic),
            new SellRelic(relic.Id),
            relic.Holder is null ? null : takesOff,
            Orb<RerollsRelic>(reading, relic),
            Orb<ExaltsRelic>(reading, relic));
    }

    internal static EffectView EffectView(this Reading reading, OwnEffect effect)
    {
        Share size = reading.SizeOf(effect);
        BonusRow row = reading.Def(effect.Effect).Bonuses[0];
        return new(Number(reading, row.Stat, row.Of), effect.Star, new(Rounding.Divide((Int128)row.Plus * size.Parts, Share.Whole)), row.Share * size);
    }

    /// <summary>Of all orbs that do this, the weakest that works.</summary>
    private static OrbView Orb<TUse>(Reading reading, Relic relic) where TUse : UseOnRelic
    {
        Seq<ItemView> orbs = reading.InventoryPage().Where(item => item.IsForRelics && reading.Def(new Key<ItemKind>(item.Kind)).Does is TUse).OrderBy(item => item.Star).ToSeq();
        Refusal? why = null;
        foreach (ItemView orb in orbs)
        {
            why = reading.Refuse(new UseItem(new(new(orb.Kind), orb.Star), new AtRelic(relic.Id)));
            if (why is null) return new(orbs.Sum(one => one.HowMany), orb, null);
        }
        return new(orbs.Sum(one => one.HowMany), null, why?.Why ?? Line.Of("items/none-left"));
    }

    private static WearerView Wearer(Reading reading, Relic relic, PersonView person)
    {
        bool hasIt = relic.Holder == person.Unit;
        GiveRelic gives = new(relic.Id, person.Unit);
        Refusal? no = hasIt ? null : reading.Refuse(gives);
        Seq<ChangeView> changes = (hasIt ? relic.Effects.Where(effect => reading.Serves(effect, person.Unit)).Select(effect => reading.EffectView(effect)).Select(effect => Change(person, effect.What, effect.Plus, effect.Share))
            : reading.NetChange(relic, person.Unit).Where(row => row.Stat != (person.Standing == Standing.Merc ? "Dread" : "Morale")).Select(row => Change(person, Number(reading, row.Stat, row.Of), new(row.Plus), row.Share)))
            .OrderByDescending(change => change.IsBetter).ToSeq();
        int had = reading.RelicOf(person.Unit) is { } other ? reading.GainOf(other, person.Unit) : 0;
        return new(person, changes, hasIt, hasIt || no is not null ? null : gives, no?.Why, reading.GainOf(relic, person.Unit) - (hasIt ? 0 : had));
    }

    private static ChangeView Change(PersonView person, NumberView what, Amount plus, Share share)
    {
        Amount? now = what.Of switch
        {
            NumberOf.Skill => person.Skills.FirstOrDefault(skill => skill.Skill.Name == what.Key)?.Now,
            NumberOf.Attribute => person.Attributes.First(attribute => attribute.Attribute.Name == what.Key).Now,
            _ => null,
        };
        bool isMore = plus > Amount.Zero || share > Share.None;
        return new(what, now, plus, share, isMore != (what.Key == "thrifty"));
    }

    /// <summary>A number is called as the effect that raises it.</summary>
    private static NumberView Number(Reading reading, string stat, string? of)
    {
        RelicEffect effect = reading.Defs<RelicEffect>().First(one => one.Bonuses.Any(row => row.Stat == stat && row.Of == of));
        if (of is null) return stat == "Dread" ? new(NumberOf.Own, "terror", Line.Of("people/terror")) : new(NumberOf.Own, effect.Key.Name, Name());
        NumberOf kind = reading.Find(new Key<Skill>(of)) is not null ? NumberOf.Skill : reading.Find(new Key<AttributeKind>(of)) is not null ? NumberOf.Attribute : NumberOf.Building;
        return new(kind, of, Name());

        Line Name() => Line.Of("kit/name", ("name", reading.NameOfEffect(effect.Key)));
    }
}
