using Misfits.Core;

namespace Misfits.Units;

/// <param name="Archetype">Their first one. For a captive it is how they bear it that counts.</param>
internal sealed record LookWanted(LookGroup Group, Key<Archetype> Archetype);

/// <summary>Which of the drawn people somebody looks like. Whoever has a look keeps it, so this is asked once.</summary>
internal static class Casting
{
    private static readonly Index<LookGroup, (LookGroup Group, LookGrades Grades)> Graded = new("grades by group",
        reading => reading.Defs<LookGrades>().Select(grades => (reading.Def(grades.Looks[0]).Group, grades)), row => row.Group);

    /// <summary>The one that suits them; if a background was asked for, the best with that background, where the group has one.</summary>
    public static Look LookFor(Reading reading, LookWanted wanted, Key<Background>? asked) =>
        Best(reading, wanted, reading.At(Looks.Of, wanted.Group).Where(look => look.Background == asked)) ?? Theirs(reading, wanted);

    /// <summary>A child looks like nobody in the company, as long as there is somebody left to look like; of the heritage of their name first.</summary>
    public static Look LookOfItsOwn(Reading reading, LookWanted wanted, Key<NameList> named)
    {
        HashSet<Key<Look>> worn = [.. reading.Here().Select(unit => reading.Unit(unit).Look)];
        Look[] free = [.. reading.At(Looks.Of, wanted.Group).Where(look => !worn.Contains(look.Key))];
        Look[] kin = [.. free.Where(look => look.Heritage is { } heritage && reading.Def(heritage).Lists.Contains(named))];
        Look theirs = Theirs(reading, wanted);
        Look[] among = kin.Length > 0 ? kin : free;
        return among.Length == 0 || among.Contains(theirs) ? theirs : Best(reading, wanted, among)!;
    }

    /// <summary>One whose face goes with a name that is given already.</summary>
    public static Look LookOfHeritage(Reading reading, LookWanted wanted, Key<Heritage>? heritage)
    {
        Look theirs = Theirs(reading, wanted);
        return theirs.Heritage == heritage ? theirs : Best(reading, wanted, reading.At(Looks.Of, wanted.Group).Where(look => look.Heritage == heritage)) ?? theirs;
    }

    private static Look Theirs(Reading reading, LookWanted wanted)
    {
        Key<Disposition> bears = reading.Def(wanted.Archetype).Disposition;
        return reading.At(Looks.Of, wanted.Group).Single(look => look.Archetypes.Contains(wanted.Archetype) || look.Dispositions.Contains(bears));
    }

    private static Look? Best(Reading reading, LookWanted wanted, IEnumerable<Look> among)
    {
        LookGrades grades = reading.At(Graded, wanted.Group).Single().Grades;
        string digits = wanted.Group.For == Standing.Merc ? grades.Archetypes[wanted.Archetype] : grades.Dispositions[reading.Def(wanted.Archetype).Disposition];
        Key<Look>[] order = [.. grades.Looks];
        return among.MaxBy(look => digits[Array.IndexOf(order, look.Key)]);
    }
}
