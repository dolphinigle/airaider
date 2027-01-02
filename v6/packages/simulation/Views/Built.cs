using Misfits.Core;
using Misfits.Fort;
using Misfits.Stock;
using Misfits.Units;
using Misfits.Work;

namespace Misfits.Views;

/// <summary>Somebody who could work in a new building.</summary>
/// <param name="Level">What they would work at.</param>
public sealed record CouldWorkView(Id<Unit> Unit, string Name, Key<Look> Look, Amount Level);

/// <summary>"Smithy built!" (point 2814).</summary>
/// <param name="Skill">None: nobody can work there yet.</param>
/// <param name="Who">Who adds most first, at most three.</param>
public sealed record BuiltView(Key<BuildingKind> Building, Line Name, int Tier, Line About, Named<Skill>? Skill, Seq<Named<Good>> Makes, Seq<CouldWorkView> Who);

public static class BuiltShown
{
    private const int Most = 3;

    public static BuiltView Built(this Reading reading, Key<BuildingKind> building)
    {
        BuildingToBuildView about = reading.ToBuild(building);
        int tier = reading.Standing(building)!.Tier;
        Named<Skill>? skill = reading.Def(building).Jobs.FirstOrDefault(job => job.IsWork && reading.Seats(building, job) > 0)?.Skill is { } asked ? new(asked, reading.NameOf(asked)) : null;
        return new(building, about.Sign.Name, tier, about.About, skill, reading.Unlocked(building).Select(recipe => reading.GoodOf(recipe.Makes)?.Key).OfType<Key<Good>>().Distinct().Select(good => new Named<Good>(good, reading.NameOf(good))).ToSeq(),
            skill is null ? [] : reading.WhoCouldWork(building).Take(Most).Select(reading.PersonView).Select(person => new CouldWorkView(person.Unit, person.Name, person.Look, reading.WorkingLevel(person.Unit, skill.Key).Total)).ToSeq());
    }
}
