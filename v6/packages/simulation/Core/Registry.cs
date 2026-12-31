using System.Collections.Immutable;

namespace Misfits.Core;

/// <summary>
/// Everything the modules have added, lowest first. A name belongs to one module only, and nobody can speak of what stands above them:
/// both are refused here, when the game is put together.
/// </summary>
public sealed class Registry
{
    private readonly SortedDictionary<string, Part> _parts = new(StringComparer.Ordinal);
    private readonly Dictionary<Type, CommandOf> _commands = [];
    private readonly Dictionary<Type, List<Action<Change, Fact>>> _hearers = [];
    private readonly Dictionary<Type, List<Func<Reading, object, IEnumerable<Command>>>> _offers = [];
    private readonly Dictionary<Type, object> _content = [];
    private readonly Dictionary<string, Type> _kinds = [];

    internal Registry() => Part(LastId.Pen.Part);

    internal ImmutableArray<Part> Parts => [.. _parts.Values];
    internal List<Action<Change>> ClosersUp { get; } = [];

    public void Part(Part part)
    {
        if (!_parts.TryAdd(part.Name, part)) throw new InvalidOperationException($"Two parts are called '{part.Name}'.");
    }

    /// <summary>
    /// The check and the doing are two functions: a button uses the same check as the doing, so it never promises what the game then refuses.
    /// </summary>
    public void Command<T>(Func<Reading, T, Refusal?> check, Action<Change, T> run, bool throwsDice = false) where T : Command
    {
        Kind<T>();
        _commands.Add(typeof(T), new([(reading, command) => check(reading, (T)command)], command => new(typeof(T).Name, change => run(change, (T)command), throwsDice)));
    }

    /// <summary>A command that carries others with it, one after the other: all happen or none.</summary>
    public void Together<T>(Func<Reading, T, Seq<Command>> commands) where T : Command => Command<T>(
        (reading, command) => reading.RefuseInTurn(commands(reading, command)),
        (change, command) =>
        {
            foreach (Command one in commands(change.Now, command)) change.Step(change.Now.Rules.StepOf(one));
        });

    /// <summary>One more reason against the command of a module below, which can't know it.</summary>
    public void Forbid<T>(Func<Reading, T, Refusal?> check) where T : Command =>
        CommandNamed(typeof(T)).Checks.Add((reading, command) => check(reading, (T)command));

    /// <summary>What the player could do with one subject. Whether it is allowed, the command itself says.</summary>
    public void Offer<TSubject>(Func<Reading, TSubject, IEnumerable<Command>> offer) where TSubject : notnull =>
        ListFor(_offers, typeof(TSubject)).Add((reading, subject) => offer(reading, (TSubject)subject));

    public void Fact<T>() where T : Fact => Kind<T>();

    public void Hear<T>(Action<Change, T> hear) where T : Fact
    {
        if (!Knows(typeof(T))) throw new InvalidOperationException($"No module below tells the fact {typeof(T).Name}.");
        ListFor(_hearers, typeof(T)).Add((change, fact) => hear(change, (T)fact));
    }

    /// <summary>Once after every command and every step, when all facts are heard.</summary>
    public void CloseUp(Action<Change> run) => ClosersUp.Add(run);

    public void Content<TDef>(ImmutableSortedDictionary<Key<TDef>, TDef> rows) where TDef : class => _content.Add(typeof(TDef), rows);

    internal CommandOf CommandNamed(Type type) => _commands.GetValueOrDefault(type) ?? throw new InvalidOperationException($"No module has added the command {type.Name}.");
    internal IReadOnlyList<Action<Change, Fact>> HearersOf(Type fact) => _hearers.GetValueOrDefault(fact) ?? [];
    internal IReadOnlyList<Func<Reading, object, IEnumerable<Command>>> OffersFor(Type subject) => _offers.GetValueOrDefault(subject) ?? [];
    internal object ContentOf(Type def) => _content.GetValueOrDefault(def) ?? throw new InvalidOperationException($"No module has added the content {def.Name}.");
    internal bool Knows(Type kind) => _kinds.GetValueOrDefault(kind.Name) == kind;

    /// <summary>Content and saves speak of a fact, a command or an effect by the name of its type.</summary>
    private void Kind<T>()
    {
        if (!_kinds.TryAdd(typeof(T).Name, typeof(T))) throw new InvalidOperationException($"Two things are called {typeof(T).Name}.");
    }

    private static List<T> ListFor<T>(Dictionary<Type, List<T>> lists, Type type)
    {
        if (!lists.TryGetValue(type, out List<T>? list)) lists[type] = list = [];
        return list;
    }
}

internal sealed record CommandOf(List<Func<Reading, Command, Refusal?>> Checks, Func<Command, Step> StepOf);
