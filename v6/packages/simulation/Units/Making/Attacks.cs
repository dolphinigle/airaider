using Misfits.Core;

namespace Misfits.Units;

/// <summary>What somebody fights with. A fighter's comes from their main skill; whoever is none makes do with the class of their main skill's attribute.</summary>
internal static class Attacks
{
    /// <summary>More than there are names, so each of them can come.</summary>
    private const int ManyNames = 1_000_000_000;

    public static Attack Deal(Reading reading, Dice dice, Inborn who, Key<Skill> main, Key<Background> background)
    {
        Skill skill = reading.Def(main);
        bool isFighter = skill.Group == SkillGroup.Combat;
        Skill fightsAs = isFighter ? skill : reading.Def(reading.Def(skill.Attribute).FightsAs);
        return Deal(reading, dice, fightsAs, who.Skills[main], isFighter ? StyleOf(reading, dice, fightsAs.Key, who.People, background) : null);
    }

    /// <summary>One more of the same class and style.</summary>
    public static Attack Another(Reading reading, Dice dice, Attack was, Star star) => Deal(reading, dice, reading.Def(was.Class), star, was.Style is { } style ? reading.Def(style) : null);

    /// <summary>The style of a second skill for fighting: seen on them, never fought with.</summary>
    public static Key<Style>? OtherStyle(Reading reading, Dice dice, Inborn who, Key<Skill> main, Key<Background> background) =>
        who.Skills.Keys.Where(skill => skill != main && reading.Def(skill).Group == SkillGroup.Combat).Select(skill => (Key<Style>?)StyleOf(reading, dice, skill, who.People, background).Key).FirstOrDefault();

    private static Attack Deal(Reading reading, Dice dice, Skill fightsAs, Star star, Style? style)
    {
        Move move = dice.Pick([.. reading.Defs<Move>().Where(move => move.Classes.Contains(fightsAs.Key))]);
        DamageKind[] elements = [.. reading.Defs<DamageKind>().Where(kind => kind.IsMagic)];
        Attack attack = new(fightsAs.Key, star, move.Key, [])
        {
            Naming = dice.Below(ManyNames),
            Style = style?.Key,
            Element = fightsAs.Element == Element.Always ? style?.Damage ?? dice.Pick(elements).Key : null,
        };
        // Each element and each mod comes as often as another; all passives together as often as one mod.
        Seq<Extra> mixed = dice.Shuffle(
        [
            .. reading.Defs<Mod>().Where(mod => mod.Fits(move) && !mod.BringsElement).Select(mod => new Extra(mod.Key, null, null)),
            new Extra(null, null, dice.Pick(reading.Defs<Passive>()).Key),
            .. fightsAs.Element == Element.Sometimes ? reading.Defs<Mod>().Where(mod => mod.BringsElement).SelectMany(mod => elements.Select(element => new Extra(mod.Key, element.Key, null))) : [],
        ]);
        int howMany = dice.Pick(reading.The<UnitNumbers>().Mods[star]);
        foreach (Extra extra in mixed.DistinctBy(extra => (extra.Mod, extra.Passive)).Take(howMany))
            attack = attack with
            {
                Mods = extra.Mod is { } mod ? [.. attack.Mods, mod] : attack.Mods,
                Element = extra.Element ?? attack.Element,
                Passive = extra.Passive ?? attack.Passive,
            };
        return attack;
    }

    /// <summary>One their background taught them, if their people can fight that way; else any.</summary>
    public static Style StyleOf(Reading reading, Dice dice, Key<Skill> fightsAs, Key<People> people, Key<Background> background)
    {
        Style[] can = [.. reading.Defs<Style>().Where(style => style.Class == fightsAs && style.Fits(people))];
        Style[] taught = [.. can.Where(style => reading.Def(background).Styles.Contains(style.Key))];
        return dice.Pick(taught.Length > 0 ? taught : can);
    }

    /// <summary>What a throw can add to an attack: a mod, one that brings an element, or a passive.</summary>
    private sealed record Extra(Key<Mod>? Mod, Key<DamageKind>? Element, Key<Passive>? Passive);
}
