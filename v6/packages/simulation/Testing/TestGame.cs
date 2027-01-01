using Misfits.Content;
using Misfits.Core;

namespace Misfits.Testing;

/// <summary>
/// A running game for the tests of a module: with the modules it names and the game's own content. Its calls are tried with Do, as a command
/// or a step above it would make them.
/// </summary>
public sealed class TestGame
{
    /// <summary>v6/content, wherever the tests run from.</summary>
    public static string Folder { get; } = FindFolder();

    private static readonly Lazy<ContentFiles> OwnContent = new(() => ContentFolder.Read(Folder));
    private readonly Rules _rules;
    private readonly Lock _copies = new();

    public TestGame(params IEnumerable<Module> modules) : this(new Rules(Content, [.. modules, new TryingModule()])) { }

    private const ulong Usual = 7;

    private TestGame(Rules rules, GameState? at = null)
    {
        _rules = rules;
        Now = _rules.Read(at ?? _rules.Start(Usual));
    }

    /// <summary>A new game by the same rules. Reading all content takes far longer than a test.</summary>
    /// <param name="seed">With another seed everything that is left to chance comes otherwise.</param>
    public TestGame Again(ulong seed = Usual) => new(_rules, _rules.Start(seed));

    /// <summary>Another game that begins where this one is now. What was worked out here isn't known there. Tests that run side by side may copy the same one.</summary>
    public TestGame Copy()
    {
        lock (_copies) return new(_rules, State);
    }

    /// <summary>The rows and numbers in it.</summary>
    public static ContentFiles Content => OwnContent.Value;

    /// <summary>What these modules have and forgot to add: facts, conditions, all that a save or content may name.</summary>
    public static IEnumerable<string> Forgotten(IReadOnlyCollection<Module> modules) => new Rules(Content, [.. modules]).All.Forgotten(modules).Select(type => type.FullName!);

    public Reading Now { get; private set; }

    /// <summary>The same game for what is only asked for beside it, such as a chance. It knows nothing yet.</summary>
    public Reading Beside() => _rules.ReadBeside(State);

    /// <summary>Does it as one step, and gives what happened on the way.</summary>
    public Seq<Fact> Do(Action<Change> run) => Must(new Try(run));

    /// <summary>One that doesn't say it throws dice can't throw any here either.</summary>
    public Seq<Fact> Do(Step step) => Must(step.ThrowsDice ? new Try(step.Run) : new TryWithoutDice(step.Run));

    public Seq<Fact> Must(Command command) => _rules.Apply(Now, command) is { Refused: null } done ? done.Facts : throw new InvalidOperationException($"{command.GetType().Name} is refused: {Now.Refuse(command)!.Why.Key}");

    /// <summary>The key of the reason why it can't be done, or nothing.</summary>
    public string? Refused(Command command) => Now.Refuse(command)?.Why.Key;

    /// <summary>As it goes to the disk.</summary>
    public byte[] Saved() => _rules.Save(State);

    /// <summary>Saves the game and goes on with what is loaded again.</summary>
    public void SaveAndLoad() => Now = _rules.Read(_rules.Load(Saved()));

    private GameState State => _rules.Apply(Now, new Try(_ => { })).State;

    private static string FindFolder()
    {
        DirectoryInfo? here = new(AppContext.BaseDirectory);
        while (here is not null && !File.Exists(Path.Combine(here.FullName, "Misfits.sln"))) here = here.Parent;
        return Path.Combine(here?.FullName ?? throw new InvalidOperationException("Tests run inside v6."), "content");
    }

    private sealed record Try(Action<Change> Run) : Command;

    private sealed record TryWithoutDice(Action<Change> Run) : Command;

    private sealed class TryingModule : Module
    {
        public override void Add(Registry to)
        {
            to.Command<Try>((_, _) => null, (change, act) => act.Run(change), throwsDice: true);
            to.Command<TryWithoutDice>((_, _) => null, (change, act) => act.Run(change));
        }
    }
}
