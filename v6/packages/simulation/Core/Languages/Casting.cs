namespace Misfits.Core;

/// <summary>Whether conditions hold, and who could stand on the cast sheet so that they do.</summary>
public static class Casting
{
    // Thousands of events ask the same few questions about everybody ("who is brave?"), so each answer is kept.
    private static readonly Derived<(Condition Condition, IRole Role), Seq<object>> WhoFits = new("who fits", (reading, key) =>
        reading.Rules.All.CandidatesFor(key.Role.Of)(reading).Where(who => HoldsOne(reading, key.Condition, Cast.Nobody.With(key.Role, who))).ToSeq());

    /// <summary>All of them hold for this cast. Asked thousands of times a week, so it goes straight through them: nobody has to be found.</summary>
    public static bool Holds(this Reading reading, Seq<Condition> all, Cast cast) => WithWhoWasTold(all, cast) is { } filled && TheRestHolds(reading, all, filled);

    /// <summary>Every cast for which all conditions hold, with these places still to be filled, one after the other. Nobody stands in two places.</summary>
    public static IEnumerable<Cast> Casts(this Reading reading, Seq<Condition> all, Cast start, params Seq<IRole> open)
    {
        if (WithWhoWasTold(all, start) is not { } filled) return [];
        List<Condition> rest = [.. all.Where(condition => condition is not Told)];
        Seq<IRole> empty = open.Where(role => filled.Find(role) is null).ToSeq();
        if (rest.FirstOrDefault(condition => condition.Roles.Any(role => filled.Find(role) is null && !empty.Any(one => one.Name == role.Name))) is { } lost)
            throw new InvalidOperationException($"{lost} speaks of somebody who is not on the cast sheet.");
        return Fill(reading, rest, filled, empty, 0);
    }

    /// <summary>Every cast for which all conditions hold, whoever it is they speak of: nobody has to be told who is asked for.</summary>
    public static IEnumerable<Cast> WhoeverFits(this Reading reading, Seq<Condition> all, Cast start)
    {
        if (WithWhoWasTold(all, start) is not { } filled) return [];
        // What is about the fact alone comes first: mostly it isn't so, and then nobody has to be looked for.
        foreach (Condition condition in all)
            if (condition.IsAbout is not null && !condition.Roles.Any() && !HoldsOne(reading, condition, filled)) return [];
        Seq<IRole> open = all.SelectMany(condition => condition.Roles).Where(role => filled.Find(role) is null).DistinctBy(role => role.Name).ToSeq();
        if (open.Count > 0) return Fill(reading, [.. all.Where(condition => condition is not Told)], filled, open, 0);
        // Mostly the fact has named them all, and nobody has to be looked for.
        return TheRestHolds(reading, all, filled) ? [filled] : [];
    }

    /// <summary>The facts by which they can come true.</summary>
    public static IEnumerable<string> AwaitedFacts(this Seq<Condition> all) => all.SelectMany(condition => condition switch
    {
        Told told => [told.Fact],
        AnyOf any => any.These.AwaitedFacts(),
        { IsAbout: { } fact } => [fact],
        _ => [],
    }).Distinct();

    /// <summary>As things merely stand they are never so: one of them must be told.</summary>
    public static bool NeedAFact(this Seq<Condition> all) => all.Any(condition => condition is Told or { IsAbout: not null } || condition is AnyOf any && any.These.All(one => one is Told or { IsAbout: not null }));

    /// <summary>What was told says who stands where, and the other conditions may speak of them. Nothing when it was something else.</summary>
    private static Cast? WithWhoWasTold(Seq<Condition> all, Cast cast)
    {
        foreach (Condition condition in all)
        {
            switch (condition)
            {
                case Told told when told.Match(cast) is { } filled: cast = filled; break;
                case Told: return null;
                case AnyOf any: cast = WithTheFirstTold(any, cast); break;
            }
        }
        return cast;
    }

    /// <summary>One of several that could have been told. Whether any of them was is asked with the rest.</summary>
    private static Cast WithTheFirstTold(AnyOf any, Cast cast)
    {
        foreach (Condition condition in any.These)
            if (condition is Told told && told.Match(cast) is { } filled) return filled;
        return cast;
    }

    private static bool TheRestHolds(Reading reading, Seq<Condition> all, Cast cast)
    {
        foreach (Condition condition in all)
            if (condition is not Told && !HoldsOne(reading, condition, cast)) return false;
        return true;
    }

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
