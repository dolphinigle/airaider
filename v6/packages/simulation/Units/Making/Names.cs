using System.Collections.Immutable;
using Misfits.Core;

namespace Misfits.Units;

/// <summary>Gives names, and never the same given name twice in a game.</summary>
public static class Names
{
    /// <param name="lists">Where the name comes from; of several the longer one more often. None: any list of their people.</param>
    /// <param name="family">The name of a family that is there already.</param>
    public static (FullName Name, Key<NameList> List) DealName(this Change change, Dice dice, Key<People> people, Gender gender, Seq<Key<NameList>> lists, string? family = null)
    {
        UsedNames used = change.Now.Of(UnitState.Names.Part);
        NameList[] ofPeople = [.. change.Now.Defs<NameList>().Where(list => list.People == people)];
        NameList wanted = dice.Pick([.. ofPeople.Where(list => lists.Count == 0 || lists.Contains(list.Key))], list => list.Given.For(gender).Sum(source => source.Names.Count));

        HashSet<string> usedGiven = new(used.Given, StringComparer.OrdinalIgnoreCase);
        // Runs one list dry in a very long game, another of the same people helps out, with both names; run all dry, a used one comes again.
        (NameList list, string? given) = ofPeople.OrderBy(list => list != wanted).Select(list => (list, Given: Unused(list))).FirstOrDefault(one => one.Given is not null, (wanted, null));
        given ??= dice.Pick([.. wanted.Given.For(gender).SelectMany(source => source.Names)]);
        FullName name = new(given, family ?? FamilyName(list));
        change.UseName(name);
        return (name, list.Key);

        string? Unused(NameList list)
        {
            (Share Share, string[] Names)[] sources = [.. list.Given.For(gender).Select(source => (source.Share, source.Names.Where(name => !usedGiven.Contains(name)).ToArray())).Where(source => source.Item2.Length > 0)];
            return sources.Length == 0 ? null : dice.Pick(dice.Pick(sources, source => (int)source.Share.Parts).Names);
        }

        // Once all are used, the one dealt longest ago.
        string FamilyName(NameList list)
        {
            HashSet<string> usedFamily = new(used.Family, StringComparer.OrdinalIgnoreCase);
            string[] free = [.. list.Family.Where(name => !usedFamily.Contains(name))];
            return free.Length > 0 ? dice.Pick(free) : used.Family.First(family => list.Family.Contains(family, StringComparer.OrdinalIgnoreCase));
        }
    }

    /// <summary>They turned out to be of a family that is here.</summary>
    public static void TakeFamilyName(this Change change, Id<Unit> unit, string family)
    {
        Unit who = change.Now.Unit(unit);
        change.Put(UnitState.Units, unit, who with { Name = who.Name with { Family = family } });
        change.UseName(change.Now.Unit(unit).Name);
    }

    /// <summary>A name somebody has now, also one the player gave: nobody else gets it.</summary>
    internal static void UseName(this Change change, FullName name)
    {
        UsedNames used = change.Now.Of(UnitState.Names.Part);
        change.Set(UnitState.Names, new(
            used.Given.Contains(name.Given, StringComparer.OrdinalIgnoreCase) ? used.Given : [.. used.Given, name.Given],
            [.. used.Family.Where(family => !family.Equals(name.Family, StringComparison.OrdinalIgnoreCase)), .. name.Family.Length > 0 ? [name.Family] : Array.Empty<string>()]));
    }
}
