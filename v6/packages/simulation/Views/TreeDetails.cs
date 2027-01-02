using Misfits.Core;
using Misfits.Fort;
using Misfits.Needs;
using Misfits.Prestige;
using Misfits.Units;
using Misfits.Work;

namespace Misfits.Views;

/// <summary>What a building gives that makes no goods.</summary>
public enum Gift { Morale, Terror, Prestige, Control, Rooms, Cells }

/// <summary>Somebody who works in a building, or could.</summary>
/// <param name="Skill">That of the job. None: they haven't learned it, and may work there all the same.</param>
public sealed record WorkerThere(PersonView Who, SkillView? Skill);

/// <param name="Job">What they are there: "Smith".</param>
/// <param name="Places">How many can work there, now or from its first day.</param>
/// <param name="Works">It stands, and these are its people. Otherwise the best three of the company for it.</param>
public sealed record WorkThereView(Line Job, Named<Skill> Skill, int Places, bool Works, Seq<WorkerThere> Who);

/// <summary>A building of the building tree, told at its right side: of one that stands how it is now, of the others what they would be (points 4446, 4447).</summary>
/// <param name="Rooms">How many of it stand.</param>
/// <param name="Work">None: nobody works there, or not yet: its first worker slot has to be bought (point 4733).</param>
/// <param name="Gives">Empty where it makes goods, or where its sentence says all there is to say.</param>
public sealed record TreeDetailsView(BuildingToBuildView Build, int Rooms, WorkThereView? Work, Seq<Gift> Gives);

public static class TreeDetailsShown
{
    private const int Best = 3;

    public static TreeDetailsView TreeDetails(this Reading reading, Key<BuildingKind> building)
    {
        BuildingKind kind = reading.Def(building);
        return new(reading.ToBuild(building), reading.RoomsOf(building).Count, kind.Jobs.FirstOrDefault(job => job.IsWork && reading.SeatsNowOrAtFirst(building, job) > 0) is { } job ? WorkOf(reading, building, job) : null, kind.Can.Select(can => GiftOf(reading, can)).OfType<Gift>().Distinct().ToSeq());
    }

    private static WorkThereView WorkOf(Reading reading, Key<BuildingKind> building, Job job)
    {
        Key<Skill> skill = job.Skill!.Value;
        bool stands = reading.Standing(building) is not null;
        IEnumerable<PersonView> who = stands
            ? reading.Sitting(new(building, job.Name)).Select(reading.PersonView)
            : reading.Roster().Where(person => Of(person) is not null).OrderByDescending(person => Of(person)!.Own).ThenByDescending(person => Of(person)!.Star.Halves).ThenBy(person => person.Unit).Take(Best);
        return new(reading.WordOf(building, BuildingKind.NameOf(job)), new(skill, reading.NameOf(skill)), reading.SeatsNowOrAtFirst(building, job), stands, who.Select(person => new WorkerThere(person, Of(person))).ToSeq());

        SkillView? Of(PersonView person) => person.Skills.FirstOrDefault(own => own.Skill == skill);
    }

    private static Gift? GiftOf(Reading reading, Ability can) => can switch
    {
        Serves serves => reading.Def(serves.Need).Whose == Standing.Merc ? Gift.Morale : Gift.Terror,
        EarnsPrestige or GivesPrestige => Gift.Prestige,
        GivesControl => Gift.Control,
        Houses houses => houses.Whom == Standing.Merc ? Gift.Rooms : Gift.Cells,
        _ => null,
    };
}
