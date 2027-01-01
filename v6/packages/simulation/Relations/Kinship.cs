using Misfits.Core;
using Misfits.Units;

namespace Misfits.Relations;

/// <summary>Somebody's relative.</summary>
/// <param name="Unit">Who they are, if they were ever one of us.</param>
/// <param name="Tie">What they are to that somebody.</param>
public sealed record Relative(Id<Person> Person, Id<Unit>? Unit, Key<Tie> Tie);

/// <summary>Family. Only parents and marriages are written down; every other tie is read off the tree, so none can be at odds with it.</summary>
public static class Kinship
{
    private static readonly Index<Id<Unit>, (Id<Unit> Unit, Id<Person> Person)> ByUnit = new("people on family trees by unit",
        reading => from row in reading.Of(RelationState.Kin.Table) where row.Value.Unit is not null select (row.Value.Unit!.Value, row.Key), row => row.Unit);

    private static readonly Index<Id<Person>, (Id<Person> Parent, Id<Person> Child)> ByParent = new("children by parent",
        reading => from row in reading.Of(RelationState.Kin.Table) from parent in row.Value.Parents select (parent, row.Key), row => row.Parent);

    private static readonly Derived<Id<Person>, Seq<Relative>> Family = new("relatives", FindAll);

    /// <summary>None: they are on no tree.</summary>
    public static Id<Person>? PersonOf(this Reading reading, Id<Unit> unit) => reading.At(ByUnit, unit) is [var row, ..] ? row.Person : null;

    public static Person Person(this Reading reading, Id<Person> person) => reading.Row(RelationState.Kin.Table, person) ?? throw new InvalidOperationException($"There is no {person}.");

    public static Seq<Id<Person>> ChildrenOf(this Reading reading, Id<Person> person) => reading.At(ByParent, person).Select(row => row.Child).ToSeq();

    /// <summary>Everybody with whom they share an ancestor, wherever those are now.</summary>
    public static Seq<Relative> RelativesOf(this Reading reading, Id<Unit> unit) => reading.PersonOf(unit) is { } person ? reading.Get(Family, person) : [];

    /// <summary>All whom blood and marriages lead to, however far, and they themselves.</summary>
    public static Seq<Id<Person>> WholeTreeOf(this Reading reading, Id<Person> person)
    {
        SortedSet<Id<Person>> found = [person];
        Queue<Id<Person>> next = new([person]);
        while (next.TryDequeue(out Id<Person> at))
            foreach (Id<Person> near in reading.Person(at).Parents.Concat(reading.PartnersEverOf(at)).Concat(reading.ChildrenOf(at)))
                if (found.Add(near)) next.Enqueue(near);
        return found.ToSeq();
    }

    public static Gender GenderOf(this Reading reading, Id<Person> person) => reading.Person(person) is var who && who.Unit is { } unit ? reading.Unit(unit).Gender : who.Outside!.Gender;

    /// <summary>Of a child before its birth, the one it will have.</summary>
    public static string GivenNameOf(this Reading reading, Id<Person> person) => (reading.Person(person) is var who && who.Unit is { } unit ? reading.Unit(unit).Name : who.Outside!.Name).Given;

    /// <summary>What somebody is to somebody else. None: no family.</summary>
    public static Key<Tie>? KinTie(this Reading reading, Id<Unit> who, Id<Unit> to)
    {
        foreach (Relative relative in reading.RelativesOf(to))
            if (relative.Unit == who) return relative.Tie;
        return null;
    }

    /// <summary>Whoever they were ever married to or had a child with.</summary>
    internal static IEnumerable<Id<Person>> PartnersEverOf(this Reading reading, Id<Person> person) =>
        reading.Person(person).MarriedTo.Concat(reading.ChildrenOf(person).SelectMany(child => reading.Person(child).Parents)).Where(one => one != person).Distinct();

    /// <summary>Their place on a tree. Whoever has none yet begins one.</summary>
    internal static Id<Person> PlaceOnTree(this Change change, Id<Unit> unit)
    {
        if (change.Now.PersonOf(unit) is { } person) return person;
        return change.AddPerson(new([]) { Unit = unit });
    }

    internal static Id<Person> AddPerson(this Change change, Person person)
    {
        Id<Person> id = change.NewId<Person>();
        change.Put(RelationState.Kin, id, person);
        return id;
    }

    /// <summary>By the shortest way over an ancestor both have: up to them, then down.</summary>
    private static Seq<Relative> FindAll(Reading reading, Id<Person> person)
    {
        SortedDictionary<Id<Person>, (int Up, int Down)> ways = [];
        Queue<(Id<Person> Ancestor, int Up)> climbing = new([(person, 0)]);
        HashSet<Id<Person>> climbed = [person];
        while (climbing.TryDequeue(out (Id<Person> Ancestor, int Up) at))
        {
            GoDown(at.Ancestor, at.Up);
            foreach (Id<Person> parent in reading.Person(at.Ancestor).Parents)
                if (climbed.Add(parent)) climbing.Enqueue((parent, at.Up + 1));
        }
        ways.Remove(person);
        return ways.Select(way => new Relative(way.Key, reading.Person(way.Key).Unit, TieBy(reading, way.Value.Up, way.Value.Down))).ToSeq();

        void GoDown(Id<Person> from, int up)
        {
            Queue<(Id<Person> Person, int Down)> falling = new([(from, 0)]);
            while (falling.TryDequeue(out (Id<Person> Person, int Down) at))
            {
                if (ways.TryGetValue(at.Person, out (int Up, int Down) known) && known.Up + known.Down <= up + at.Down) continue;
                ways[at.Person] = (up, at.Down);
                foreach (Id<Person> child in reading.ChildrenOf(at.Person)) falling.Enqueue((child, at.Down + 1));
            }
        }
    }

    private static Key<Tie> TieBy(Reading reading, int up, int down) =>
        (reading.Defs<Tie>().FirstOrDefault(tie => tie.Up == up && tie.Down == down) ?? reading.Defs<Tie>().First(tie => tie.Up is null)).Key;
}
