using Misfits.Core;
using Misfits.Relations;
using Misfits.Units;

namespace Misfits.Records;

/// <summary>
/// Once a year: whoever is gone and named by nothing that can still be opened is forgotten. Whatever the game keeps names somebody for good, whichever
/// module keeps it, but for three things, which lead on only from somebody who stays: what is kept about one person, a memory, and a family tree.
/// </summary>
internal static class Clearing
{
    public static void Clear(Change change)
    {
        IReadOnlySet<Id<Unit>> stay = WhoStays(change.Now, out SortedSet<Id<Unit>> gone);
        gone.RemoveWhere(stay.Contains);
        if (gone.Count == 0) return;
        foreach ((int week, Chapter chapter) in change.Now.Of(RecordState.History.Table))
            // All who share a memory stay together or go together.
            if (chapter.Memories.Any(memory => gone.Contains(memory.People[0].Unit)))
                change.Put(RecordState.History, week, new(chapter.Memories.Where(memory => !gone.Contains(memory.People[0].Unit)).ToSeq()));
        change.Forget(gone);
    }

    private static IReadOnlySet<Id<Unit>> WhoStays(Reading reading, out SortedSet<Id<Unit>> gone)
    {
        Links links = new(reading);
        gone = [];
        foreach (KeptRow row in reading.AllThatIsKept())
            switch (row)
            {
                case { Key: Id<Unit> unit }:
                    links.LeadOn(unit, row.Value);
                    if (row.Value is Unit who)
                        if (who.Standing == Standing.Gone) gone.Add(unit);
                        else links.Name(unit);
                    break;
                case { Value: Chapter chapter }:
                    foreach (Memory memory in chapter.Memories)
                        foreach (Witness witness in memory.People) links.LeadOn(witness.Unit, memory);
                    break;
                // Their trees are followed from each person by itself.
                case { Value: Person }: break;
                default: links.Name(row.Key, row.Value); break;
            }
        return links.Follow();
    }

    /// <summary>From those who are named to all they lead to.</summary>
    private sealed class Links(Reading reading)
    {
        private readonly Dictionary<Id<Unit>, List<object>> _from = [];
        private readonly HashSet<Id<Unit>> _named = [];
        private readonly HashSet<Id<Person>> _onTrees = [];
        private readonly Queue<Id<Unit>> _next = new();

        public void LeadOn(Id<Unit> unit, object to)
        {
            if (!_from.TryGetValue(unit, out List<object>? all)) _from[unit] = all = [];
            all.Add(to);
        }

        public void Name(params ReadOnlySpan<object?> by)
        {
            foreach (object id in Mentions.IdsIn(by))
                if (id is Id<Unit> unit) Add(unit);
                else if (id is Id<Person> person) AddTree(person);
        }

        public IReadOnlySet<Id<Unit>> Follow()
        {
            while (_next.TryDequeue(out Id<Unit> unit))
            {
                if (reading.PersonOf(unit) is { } person) AddTree(person);
                foreach (object to in _from.GetValueOrDefault(unit) ?? []) Name(to);
            }
            return _named;
        }

        private void AddTree(Id<Person> person)
        {
            if (_onTrees.Contains(person)) return;
            foreach (Id<Person> one in reading.WholeTreeOf(person))
            {
                _onTrees.Add(one);
                if (reading.Person(one).Unit is { } unit) Add(unit);
            }
        }

        private void Add(Id<Unit> unit)
        {
            if (_named.Add(unit)) _next.Enqueue(unit);
        }
    }
}
