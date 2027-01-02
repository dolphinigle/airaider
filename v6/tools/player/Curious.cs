using Misfits.Core;
using Misfits.Factions;
using Misfits.Fort;
using Misfits.Items;
using Misfits.Prestige;
using Misfits.Quests;
using Misfits.Records;
using Misfits.Relics;
using Misfits.Retirement;
using Misfits.Stock;
using Misfits.Training;
using Misfits.Units;

namespace Misfits.Player;

/// <summary>
/// Presses one button a week that nobody has pressed yet, also one that no sensible person would: a merc dismissed, a room pulled down. What
/// breaks by it is what this player is here for.
/// </summary>
internal sealed class Curious(Hands hands, Random random)
{
    private Reading Now => hands.Now;

    public void TriesSomethingNew()
    {
        Command[] untried = [.. Everything().Where(command => !hands.HasTried(command.GetType()) && Now.Refuse(command) is null).DistinctBy(command => command.GetType())];
        if (untried.Length > 0) hands.Do(untried[random.Next(untried.Length)]);
    }

    private IEnumerable<Command> Everything() =>
    [
        .. Now.Here().SelectMany(Offered), .. Now.Retired().SelectMany(Offered), .. Now.Buildings().SelectMany(building => Offered(building.Kind)), .. Now.OpenPlaces().SelectMany(Offered),
        .. Now.Inventoried().SelectMany(one => Offered(one.Item)), .. Now.Relics().SelectMany(relic => Offered(relic.Id)), .. Now.Defs<Goal>().SelectMany(goal => Offered(goal.Key)),
        .. Now.Board().SelectMany(quest => Offered(quest.Id)), .. Unoffered(),
    ];

    private IEnumerable<Command> Offered<T>(T subject) where T : notnull => Now.Choices(subject).Select(way => way.Command);

    /// <summary>What a screen asks for without any list of the game's: its own button stands there.</summary>
    private IEnumerable<Command> Unoffered() =>
    [
        .. Now.Defs<Faction>().Select(faction => new DismissEnvoy(faction.Key)),
        .. Now.Defs<Mix>().Select(mix => new SetMix(mix.Key)),
        .. Now.Defs<Finds.LootRow>().SelectMany(row => new Command[] { new LookFor(row.Key, IsWanted: true), new DoNotLookFor(row.Key) }),
        .. Now.AllLessons().SelectMany(lesson => new Command[] { new StopLesson(lesson.Id), new ChangeTeacher(lesson.Id, Now.Mercs()[0]) }),
        .. Now.Buildings().SelectMany(building => Now.UpgradesOf(building.Kind)).Where(upgrade => upgrade.Toggle is not null)
            .SelectMany(upgrade => new Command[] { new Switch(upgrade.Kind, IsOn: false), new SetStep(upgrade.Kind, 1) }),
        .. Now.PlanNow().Squad.Select(goer => new Unpack(goer.Unit)),
        new ClearSquad(),
    ];
}
