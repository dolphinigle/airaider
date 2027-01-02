using System.Collections.Immutable;
using Misfits.Core;

namespace Misfits.Units;

/// <summary>Which traits somebody is born with, in the order of their groups. Tall and Short come with the look.</summary>
internal static class TraitDeal
{
    /// <summary>Opposites, and the stronger ones of both, are about the same thing: one of them at most. The name is that of any one of them.</summary>
    private static readonly Derived<TheGame, ImmutableSortedDictionary<Key<Trait>, Key<Trait>>> Subjects = new("what each trait is about", (reading, _) =>
        reading.Defs<Trait>().ToImmutableSortedDictionary(trait => trait.Key, trait =>
        {
            Trait plain = WeakerOf(reading, trait) ?? trait;
            return plain.Opposite is { } other && other.CompareTo(plain.Key) < 0 ? other : plain.Key;
        }));

    /// <summary>The others about the same thing.</summary>
    public static IEnumerable<Key<Trait>> RivalsOf(Reading reading, Key<Trait> trait) =>
        reading.Get(Subjects) is var subjects ? subjects.Keys.Where(other => other != trait && subjects[other] == subjects[trait]) : [];

    public static Seq<Key<Trait>> Throw(Reading reading, Dice dice, Promises promised, Taste taste) =>
    [
        .. reading.The<UnitNumbers>().Traits.SelectMany(odds => OfGroups(reading, dice, odds, promised, taste)),
        Orientation(reading, dice),
    ];

    /// <summary>All that are thrown; the stronger ones come only in the place of one of these.</summary>
    private static readonly Derived<TheGame, Seq<Trait>> Plain = new("plain traits", (reading, _) => reading.Defs<Trait>().Where(trait => WeakerOf(reading, trait) is null).ToSeq());

    private static List<Key<Trait>> OfGroups(Reading reading, Dice dice, TraitOdds odds, Promises promised, Taste taste)
    {
        int howMany = dice.Pick(odds.HowMany);
        ImmutableSortedDictionary<Key<Trait>, Key<Trait>> subjects = reading.Get(Subjects);
        List<Key<Trait>> has = [];
        foreach (Key<Trait> trait in promised.Traits.Where(trait => odds.Groups.Contains(reading.Def(trait).Group)))
            if (has.Count < odds.Most && IsOpen(trait)) has.Add(trait);
        foreach (Trait trait in dice.OneByOne(reading.Get(Plain).Where(trait => odds.Groups.Contains(trait.Group) && !(promised.IsBaby && trait.IsNotInherited)), trait => taste.WeightOf(trait.Key)))
        {
            if (has.Count >= howMany) break;
            if (IsOpen(trait.Key)) has.Add(trait.Stronger is { } stronger && dice.Chance(reading.The<UnitNumbers>().Stronger) ? stronger : trait.Key);
        }
        return has;

        bool IsOpen(Key<Trait> trait) => has.All(other => subjects[other] != subjects[trait]);
    }

    /// <summary>Each share is multiplied by how common the player wants it, then they are weighed against each other.</summary>
    public static Key<Trait> Orientation(Reading reading, Dice dice)
    {
        ImmutableSortedDictionary<Key<Trait>, Key<Commonness>> wanted = reading.Of(UnitState.Settings.Part).Orientations;
        Commonness asItIs = reading.Defs<Commonness>().Single(one => one.IsDefault);
        return dice.Pick([.. reading.Defs<Trait>().Where(trait => trait.Group == TraitGroup.Orientation)],
            trait => trait.Weight * (wanted.TryGetValue(trait.Key, out Key<Commonness> own) ? reading.Def(own) : asItIs).Weight).Key;
    }

    private static Trait? WeakerOf(Reading reading, Trait trait) => reading.Defs<Trait>().FirstOrDefault(other => other.Stronger == trait.Key);
}
