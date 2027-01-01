namespace Misfits.Core;

/// <summary>Whether conditions hold, and who could stand on the cast sheet so that they do.</summary>
public static class Casting
{
    // Thousands of events ask the same few questions about everybody ("who is brave?"), so each answer is kept.
    private static readonly Derived<(Condition Condition, IRole Role), Seq<object>> WhoFits = new("who fits", (reading, key) =>
        reading.Rules.All.CandidatesFor(key.Role.Of)(reading).Where(who => HoldsOne(reading, key.Condition, Cast.Nobody.With(key.Role, who))).ToSeq());

    /// <summary>All of them hold for this cast. Asked thousands of times a week, so it goes straight through them: nobody has to be found.</summary>
    public static bool Holds(this Reading reading, Seq<Condition> all, Cast cast)
    {
        // What was told says who stands where, and the others may speak of them.
        foreach (Condition condition in all)
        {
            if (condition is not Told told) continue;
            if (told.Match(cast) is not { } filled) return false;
            cast = filled;
        }
        foreach (Condition condition in all)
            if (condition is not Told && !HoldsOne(reading, condition, cast)) return false;
        return true;
    }

    /// <summary>Every cast for which all conditions hold, with these places still to be filled, one after the other. Nobody stands in two places.</summary>
    public static IEnumerable<Cast> Casts(this Reading reading, Seq<Condition> all, Cast start, params Seq<IRole> open)
    {
        List<Condition> rest = [];
        foreach (Condition condition in all)
        {
            if (condition is not Told told) rest.Add(condition);
            else if (told.Match(start) is { } filled) start = filled;
            else return [];
        }
        Seq<IRole> empty = open.Where(role => start.Find(role) is null).ToSeq();
        if (rest.FirstOrDefault(condition => condition.Roles.Any(role => start.Find(role) is null && !empty.Any(one => one.Name == role.Name))) is { } lost)
            throw new InvalidOperationException($"{lost} speaks of somebody who is not on the cast sheet.");
        return Fill(reading, rest, start, empty, 0);
    }

    /// <summary>Every cast for which all conditions hold, whoever it is they speak of: nobody has to be told who is asked for.</summary>
    public static IEnumerable<Cast> WhoeverFits(this Reading reading, Seq<Condition> all, Cast start) =>
        reading.Casts(all, start, all.SelectMany(condition => condition.Roles).DistinctBy(role => role.Name).ToSeq());

    /// <summary>The facts by which they can come true.</summary>
    public static IEnumerable<string> AwaitedFacts(this Seq<Condition> all) => all.SelectMany(condition => condition switch
    {
        Told told => [told.Fact],
        AnyOf any => any.These.AwaitedFacts(),
        _ => [],
    }).Distinct();

    /// <summary>As things merely stand they are never so: one of them must be told.</summary>
    public static bool NeedAFact(this Seq<Condition> all) => all.Any(condition => condition is Told || condition is AnyOf any && any.These.All(one => one is Told));

    private static IEnumerable<Cast> Fill(Reading reading, List<Condition> conditions, Cast cast, Seq<IRole> open, int next)
    {
        // Each condition is asked as soon as everybody it speaks of is there.
        ILookup<bool, Condition> ready = conditions.ToLookup(condition => condition.Roles.All(role => cast.Find(role) is not null));
        if (!ready[true].All(condition => HoldsOne(reading, condition, cast))) yield break;
        if (next == open.Count)
        {
            yield return cast;
            yield break;
        }
        IRole role = open[next];
        ILookup<bool, Condition> alone = ready[false].ToLookup(condition => condition.Roles.All(one => one.Name == role.Name));
        IEnumerable<object> could = reading.Rules.All.CandidatesFor(role.Of)(reading);
        foreach (Condition condition in alone[true]) could = could.Intersect(reading.Get(WhoFits, (condition, role)));
        List<Condition> later = [.. alone[false]];
        foreach (object who in could.ToArray())
            if (!cast.Holds(who))
                foreach (Cast found in Fill(reading, later, cast.With(role, who), open, next + 1)) yield return found;
    }

    private static bool HoldsOne(Reading reading, Condition condition, Cast cast) => condition switch
    {
        AnyOf any => any.These.Any(one => HoldsOne(reading, one, cast)),
        Not not => !HoldsOne(reading, not.That, cast),
        Told told => told.Match(cast) is not null,
        _ => reading.Rules.All.CheckOf(condition.GetType())(reading, condition, cast),
    };
}
