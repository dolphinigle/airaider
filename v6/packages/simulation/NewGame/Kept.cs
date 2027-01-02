using System.Collections.Immutable;
using Misfits.Core;
using Misfits.Epithets;
using Misfits.Fort;
using Misfits.Prestige;
using Misfits.Records;
using Misfits.Units;

namespace Misfits.NewGame;

/// <summary>What the player keeps of one company for the next ones: each thing has a name, under which their profile remembers it.</summary>
public static class Kept
{
    private const string Goals = "goals/", Epithets = "epithets/", Decorations = "decorations/", Courting = "opened/love-interest";

    public static string NameOf(StepDone done) => $"{Goals}{done.Goal}/{done.Step}";

    public static string NameOf(EpithetEarned earned) => NameOf(earned.Epithet);
    public static string NameOf(Key<Epithet> epithet) => Epithets + epithet;

    public static string NameOf(DecorationWon won) => Decorations + won.Decoration;

    /// <summary>None: nothing of it is kept.</summary>
    public static string? NameOf(Reading reading, RungReached reached) => reading.Def(reached.Rung).OpensCourting ? Courting : null;

    /// <param name="names">All that the profile remembers. What this build doesn't know any more is passed over.</param>
    public static PlayedBefore Of(Reading reading, IEnumerable<string> names, LastSelf? last)
    {
        string[] all = [.. names.Order(StringComparer.Ordinal)];
        Seq<GoalSteps> goals = reading.Defs<Goal>().Select(goal => new GoalSteps(goal.Key, goal.Steps.Select(step => step.Name).Where(step => all.Contains(NameOf(new StepDone(goal.Key, step)))).ToSeq())).Where(goal => goal.Done.Count > 0).ToSeq();
        return new(goals,
            After(Epithets).Count(name => reading.Find(new Key<Epithet>(name)) is not null),
            After(Decorations).Select(name => new Key<Decoration>(name)).Where(key => reading.Find(key) is not null).ToSeq())
        {
            LastSelf = last?.In(reading) ?? Flavor.None,
            MayCourt = all.Contains(Courting),
            HasDoneAGoal = goals.Any(goal => goal.Done.Count == reading.Def(goal.Goal).Steps.Count),
        };

        IEnumerable<string> After(string kind) => all.Where(name => name.StartsWith(kind, StringComparison.Ordinal)).Select(name => name[kind.Length..]);
    }
}

/// <summary>What is offered again of the person the player was in their last game: all that was said of them but the look; the points are to be spent anew. It is kept outside the game, so everything is a word.</summary>
public sealed record LastSelf(string Given, string Family, string? Archetype, string? Background, string? Orientation, string? Body, IReadOnlyDictionary<string, string> Texts)
{
    /// <summary>To be asked before the company begins. Of somebody the dice brought only what the player said of them: nobody made the rest theirs.</summary>
    public static LastSelf Of(Reading reading)
    {
        Draft draft = reading.MustDraft();
        Flavor says = reading.SaidOfYou();
        Unit who = reading.Unit(reading.You());
        FullName? name = draft.IsMade ? who.Name : draft.WrittenName;
        return new(name?.Given ?? "", name?.Family ?? "", (draft.IsMade ? who.Archetypes[0] : says.Archetype)?.Name, says.Background?.Name, says.Orientation?.Name, says.Body?.Name,
            says.Texts.ToDictionary(text => text.Key.Name, text => text.Value));
    }

    /// <summary>As far as this build still knows it.</summary>
    internal Flavor In(Reading reading) => new()
    {
        Name = Given.Length > 0 ? new(Given, Family) : null,
        Archetype = Known<Archetype>(reading, Archetype),
        Background = Known<Background>(reading, Background),
        Orientation = Known<Trait>(reading, Orientation),
        Body = Known<Body>(reading, Body),
        Texts = Texts.Where(text => Known<OwnText>(reading, text.Key) is not null).ToImmutableSortedDictionary(text => new Key<OwnText>(text.Key), text => text.Value),
    };

    private static Key<T>? Known<T>(Reading reading, string? name) where T : class, IRow<T> => name is not null && reading.Find(new Key<T>(name)) is not null ? new Key<T>(name) : null;
}
