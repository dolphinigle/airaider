using Misfits.Core;
using Misfits.Units;

namespace Misfits.Relations;

/// <summary>Now and then somebody new turns out to be family of a merc who is here. Relatives between them are made up on the way.</summary>
internal static class FindingKin
{
    /// <summary>In an unseen part, since nobody can know beforehand.</summary>
    public static void Roll(Change change, Id<Unit> newcomer)
    {
        Reading now = change.Now;
        Dice dice = change.Dice("kin", newcomer.Number);
        if (!dice.Chance(now.The<RelationNumbers>().KinChance)) return;
        Unit who = now.Unit(newcomer);
        Id<Unit>[] could = [.. now.Mercs().Where(merc => merc != newcomer && now.Unit(merc) is var one && one.People == who.People && one.NameList == who.NameList && !WasBornHere(now, merc))];
        if (could.Length == 0) return;
        Id<Unit> merc = dice.Pick(could);
        Id<Person> root = change.PlaceOnTree(merc);
        Tie tie = dice.Pick([.. now.Defs<Tie>().Where(tie => tie.Weight > 0 && HasRoom(change.Now, root, tie, who.Gender))], tie => tie.Weight);
        FamilyMaking making = new(change, dice, who, now.Unit(merc).Name.Family);
        making.Join(change.PlaceOnTree(newcomer), root, tie);
        if (now.Unit(merc).Name.Family.Length > 0) change.TakeFamilyName(newcomer, now.Unit(merc).Name.Family);
        change.Tell(who.Standing == Standing.Captive ? new KinInChains(newcomer, merc, tie.Key) : new KinFound(newcomer, merc, tie.Key));
    }

    /// <summary>A brother or sister of theirs would be a baby nobody saw.</summary>
    private static bool WasBornHere(Reading reading, Id<Unit> unit) => reading.PersonOf(unit) is { } person && reading.Person(person).SentAway is not null;

    /// <summary>An ancestor needs a free place: a parent is a man and a woman, and nobody has three.</summary>
    private static bool HasRoom(Reading reading, Id<Person> root, Tie tie, Gender gender) => tie.Down > 0 || Below(reading, root, tie.Up!.Value).Any(child => MayBeParent(reading, child, gender));

    /// <summary>Those one step below somebody so far up. None yet where the tree isn't known so far: they will be made, and have room.</summary>
    private static IEnumerable<Id<Person>?> Below(Reading reading, Id<Person> root, int up)
    {
        IEnumerable<Id<Person>?> at = [root];
        for (int step = 1; step < up; step++) at = [.. at.SelectMany(one => one is { } known && reading.Person(known).Parents is { Count: > 0 } parents ? parents.Select(parent => (Id<Person>?)parent) : [null])];
        return at;
    }

    private static bool MayBeParent(Reading reading, Id<Person>? child, Gender gender) => child is not { } known || reading.Person(known).Parents is var parents && parents.Count < 2 && parents.All(parent => reading.GenderOf(parent) != gender);

    /// <summary>One newcomer finds their place, and whoever is missing between them is made up.</summary>
    private sealed class FamilyMaking(Change change, Dice dice, Unit newcomer, string familyName)
    {
        public void Join(Id<Person> newcomer, Id<Person> root, Tie tie)
        {
            if (tie.Down == 0)
            {
                Id<Person> child = Climb(root, tie.Up!.Value - 1, forNewcomer: true);
                Put(child, change.Now.Person(child) with { Parents = [.. change.Now.Person(child).Parents, newcomer] });
                return;
            }
            Seq<Id<Person>> parents = tie.Up == 0 ? [root] : ParentsOf(Climb(root, tie.Up!.Value - 1, forNewcomer: false));
            for (int step = 1; step < tie.Down; step++) parents = [MakeUp(dice.Pick([Gender.Man, Gender.Woman]), parents)];
            Put(newcomer, change.Now.Person(newcomer) with { Parents = parents });
        }

        /// <param name="forNewcomer">To where they can become a parent.</param>
        private Id<Person> Climb(Id<Person> from, int steps, bool forNewcomer)
        {
            for (int left = steps; left > 0; left--)
            {
                Id<Person>[] parents = [.. ParentsOf(from)];
                from = dice.Pick(forNewcomer ? [.. parents.Where(parent => Below(change.Now, parent, left).Any(one => MayBeParent(change.Now, one, newcomer.Gender)))] : parents);
            }
            return from;
        }

        private Seq<Id<Person>> ParentsOf(Id<Person> child)
        {
            if (change.Now.Person(child).Parents is { Count: > 0 } known) return known;
            Seq<Id<Person>> made = [MakeUp(Gender.Man, []), MakeUp(Gender.Woman, [])];
            Put(child, change.Now.Person(child) with { Parents = made });
            return made;
        }

        private Id<Person> MakeUp(Gender gender, Seq<Id<Person>> parents) =>
            change.AddPerson(new(parents) { Outside = new(change.DealName(dice, newcomer.People, gender, [newcomer.NameList], familyName.Length > 0 ? familyName : null).Name, gender, newcomer.People) });

        private void Put(Id<Person> id, Person person) => change.Put(RelationState.Kin, id, person);
    }
}
