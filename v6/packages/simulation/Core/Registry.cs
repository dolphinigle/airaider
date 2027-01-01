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
    private readonly Dictionary<Type, ContentKind> _content = [];
    private readonly SortedDictionary<string, ContentKind> _files = new(StringComparer.Ordinal);
    private readonly Dictionary<Type, List<Func<Reading, object, IEnumerable<string>>>> _checks = [];
    private readonly HashSet<Type> _languages = [typeof(Command), typeof(Fact), typeof(Whom), typeof(Effect), typeof(Condition), typeof(Said)];
    private readonly Dictionary<string, Type> _kinds = [];
    private readonly Dictionary<string, Stat> _stats = [];
    private readonly Dictionary<Type, Func<Reading, Condition, Cast, bool>> _conditions = [];
    private readonly Dictionary<Type, Action<Change, Effect, Cast, Line>> _effects = [];
    private readonly Dictionary<Type, Func<Reading, IEnumerable<object>>> _candidates = [];
    private readonly List<IRole> _roles = [];
    private readonly Dictionary<Type, Func<Reading, Said, Said>> _said = [];
    private readonly Dictionary<string, (Type Def, Func<Reading, string, Said> Name)> _named = [];
    private readonly Dictionary<Type, Delegate> _names = [];
    private readonly Dictionary<Type, Called> _called = [];
    private readonly List<Func<Reading, Holding, HoldingKind?>> _holdings = [];

    internal Registry()
    {
        Part(LastId.Pen.Part);
        foreach (Type own in new[] { typeof(WholeGame), typeof(AnyOf), typeof(Not), typeof(Told), typeof(Word), typeof(Number), typeof(Percentage), typeof(Phrase) }) Kind(own);
    }

    internal ImmutableArray<Part> Parts => [.. _parts.Values];
    internal List<Action<Change>> ClosersUp { get; } = [];
    internal List<Action<Change, Fact>> HearersOfAll { get; } = [];
    internal List<Func<Reading, Stat, IEnumerable<Bonus>>> Givers { get; } = [];
    internal List<Func<Reading, Stat, Whom, IEnumerable<Bonus>>> GiversTo { get; } = [];
    /// <summary>Of these kinds somebody may bring something along.</summary>
    internal HashSet<Type> Bringers { get; } = [];

    public void Part(Part part)
    {
        if (!_parts.TryAdd(part.Name, part)) throw new InvalidOperationException($"Two parts are called '{part.Name}'.");
    }

    /// <summary>
    /// The check and the doing are two functions: a button uses the same check as the doing, so it never promises what the game then refuses.
    /// The cost is only what the button says; whoever sells something registers it through Stock, which checks and takes that same cost.
    /// </summary>
    public void Command<T>(Func<Reading, T, Refusal?> check, Action<Change, T> run, bool throwsDice = false, Func<Reading, T, Cost>? cost = null) where T : Command
    {
        Kind(typeof(T));
        _commands.Add(typeof(T), new(
            [(reading, command) => check(reading, (T)command)],
            command => new(typeof(T).Name, change => run(change, (T)command), throwsDice),
            (reading, command) => cost?.Invoke(reading, (T)command) ?? Cost.Nothing));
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

    public void Fact<T>() where T : Fact => Kind(typeof(T));

    public void Hear<T>(Action<Change, T> hear) where T : Fact
    {
        if (!Knows(typeof(T))) throw new InvalidOperationException($"No module below tells the fact {typeof(T).Name}.");
        ListFor(_hearers, typeof(T)).Add((change, fact) => hear(change, (T)fact));
    }

    /// <summary>Every fact of every kind, after all who wait for that one kind: for content that says itself which fact it waits for.</summary>
    public void HearEvery(Action<Change, Fact> hear) => HearersOfAll.Add(hear);

    /// <summary>Once after every command and every step, when all facts are heard.</summary>
    public void CloseUp(Action<Change> run) => ClosersUp.Add(run);

    /// <summary>A number that others may raise. Content names it, so its name belongs to one module only.</summary>
    public void Stat(Stat stat)
    {
        if (!_stats.TryAdd(stat.Name, stat)) throw new InvalidOperationException($"Two numbers are called {stat.Name}.");
    }

    /// <summary>What this module raises of the number it is asked for.</summary>
    public void Gives(Func<Reading, Stat, IEnumerable<Bonus>> giver) => Givers.Add(giver);

    /// <summary>
    /// What everybody of a kind brings along: a unit's own traits. It is asked only for whom a number is worked out, so it costs nothing for
    /// all the others, however many there are. Its bonuses touch that one only.
    /// </summary>
    public void GivesTo<TWhom>(Func<Reading, Stat, TWhom, IEnumerable<Bonus>> giver) where TWhom : Whom
    {
        Bringers.Add(typeof(TWhom));
        GiversTo.Add((reading, stat, whom) => whom is TWhom one ? giver(reading, stat, one) : []);
    }

    public void Whom<T>() where T : Whom => Kind(typeof(T));

    /// <summary>A kind of thing said in a text, and how to say it more plainly: a person by the name they have now.</summary>
    public void Said<T>(Func<Reading, T, Said> plainly) where T : Said
    {
        Kind(typeof(T));
        _said.Add(typeof(T), (reading, said) => plainly(reading, (T)said));
    }

    /// <summary>Lets a text name a row of content, as {building:kitchen}: whatever it is called at this moment. Code that asks for its name gets the same.</summary>
    public void Named<TDef>(string kind, Func<Reading, Key<TDef>, Line> name) where TDef : class, IRow<TDef>
    {
        _named.Add(kind, (typeof(TDef), (reading, key) => name(reading, new(key))));
        _names.Add(typeof(TDef), name);
    }

    /// <summary>What the things of this kind are called, and which there are: a person by their name, a room by its building.</summary>
    public void Called<T>(Func<Reading, IEnumerable<Id<T>>> all, Func<Reading, Id<T>, Said> name) =>
        _called.Add(typeof(T), new(reading => all(reading).Cast<IId>(), (reading, id) => name(reading, (Id<T>)id)));

    /// <summary>There can be an amount of these: goods, a faction's favour. It gives nothing for what isn't one of them.</summary>
    public void Holds(Func<Reading, Holding, HoldingKind?> about) => _holdings.Add(about);

    /// <summary>
    /// A kind of thing that content writes as one of several, each with fields of its own: what a building can do. Any module above adds more.
    /// </summary>
    public void Language<TRoot>() where TRoot : class => _languages.Add(typeof(TRoot));

    /// <summary>One more of such a language.</summary>
    public void Says<T>() where T : class => Kind(typeof(T));

    public void Condition<T>(Func<Reading, T, Cast, bool> holds) where T : Condition
    {
        Kind(typeof(T));
        _conditions.Add(typeof(T), (reading, condition, cast) => holds(reading, (T)condition, cast));
    }

    /// <summary>The places on a cast sheet for this kind (the people A and B), and everybody who may stand there.</summary>
    public void Roles<T>(Seq<Role<T>> roles, Func<Reading, IEnumerable<T>> candidates) where T : notnull
    {
        _roles.AddRange(roles.Cast<IRole>());
        _candidates.Add(typeof(T), reading => candidates(reading).Cast<object>());
    }

    public void Effect<T>(Action<Change, T, Cast, Line> run) where T : Effect
    {
        Kind(typeof(T));
        _effects.Add(typeof(T), (change, effect, cast, why) => run(change, (T)effect, cast, why));
    }

    /// <summary>A kind of content and its file, without the ending: "fort/buildings".</summary>
    public void Content<TDef>(string path) where TDef : class, IRow<TDef> => Content(new ContentKind<TDef>(path));

    /// <summary>The single numbers of a system ("how fast goods spoil"): one row, whose fields say what each is.</summary>
    public void Numbers<TDef>(string path) where TDef : class, IRow<TDef> => Content(new ContentKind<TDef>(path, isSingle: true));

    /// <summary>What can be wrong with a value or a row of content that its form can't say. It runs before each build, not in the game.</summary>
    public void Check<T>(Func<Reading, T, IEnumerable<string>> faults) where T : notnull => ListFor(_checks, typeof(T)).Add((reading, value) => faults(reading, (T)value));

    internal CommandOf CommandNamed(Type type) => Added(_commands, type, "the command");
    internal IReadOnlyList<Action<Change, Fact>> HearersOf(Type fact) => _hearers.GetValueOrDefault(fact) ?? [];
    internal IReadOnlyList<Func<Reading, object, IEnumerable<Command>>> OffersFor(Type subject) => _offers.GetValueOrDefault(subject) ?? [];
    internal ContentKind ContentOf(Type def) => Added(_content, def, "the content");
    internal IEnumerable<ContentKind> AllContent => _files.Values;
    internal IReadOnlyList<Func<Reading, object, IEnumerable<string>>> ChecksOf(Type type) => _checks.GetValueOrDefault(type) ?? [];
    internal Func<Reading, Condition, Cast, bool> CheckOf(Type condition) => Added(_conditions, condition, "the condition");
    internal Action<Change, Effect, Cast, Line> DoerOf(Type effect) => Added(_effects, effect, "the effect");
    internal Func<Reading, IEnumerable<object>> CandidatesFor(Type kind) => Added(_candidates, kind, "who could stand for");
    internal IRole? RoleNamed(Type kind, string name) => _roles.FirstOrDefault(role => role.Of == kind && role.Name == name);
    internal Func<Reading, Said, Said> SayerOf(Type said) => Added(_said, said, "how to say");
    internal Func<Reading, string, Said>? NamerOf(string kind) => _named.TryGetValue(kind, out var named) ? named.Name : null;
    /// <summary>None: rows of this kind have a name of their own among their words.</summary>
    internal Func<Reading, Key<TDef>, Line>? NameOf<TDef>() where TDef : class, IRow<TDef> => (Func<Reading, Key<TDef>, Line>?)_names.GetValueOrDefault(typeof(TDef));
    internal Called CalledOf(Type kind) => Added(_called, kind, "what it is called:");
    internal HoldingKind? KindOf(Reading reading, Holding what) => _holdings.Select(about => about(reading, what)).FirstOrDefault(kind => kind is not null);
    internal bool IsNamed(string kind, string key) => _named.TryGetValue(kind, out var named) && ContentOf(named.Def).Has(key);
    internal bool IsLanguage(Type root) => _languages.Contains(root);
    internal Stat? StatNamed(string name) => _stats.GetValueOrDefault(name);
    internal Type? KindNamed(string name) => _kinds.GetValueOrDefault(name);
    internal bool Knows(Type kind) => _kinds.GetValueOrDefault(kind.Name) == kind;

    /// <summary>What these modules have of a language and never added: it would only be missed when a save or a row of content needs it.</summary>
    internal IEnumerable<Type> Forgotten(IEnumerable<Module> modules) => modules.Select(module => module.GetType().Assembly).Distinct()
        .SelectMany(assembly => assembly.GetTypes()).Where(type => !type.IsAbstract && IsOfALanguage(type.BaseType) && !Knows(type));

    private bool IsOfALanguage(Type? type) => type is not null && (IsLanguage(type) || IsOfALanguage(type.BaseType));

    /// <summary>Content and saves speak of a fact, a command or an effect by the name of its type.</summary>
    private void Kind(Type type)
    {
        if (!_kinds.TryAdd(type.Name, type)) throw new InvalidOperationException($"Two things are called {type.Name}.");
    }

    private void Content(ContentKind kind)
    {
        if (!_files.TryAdd(kind.Path, kind)) throw new InvalidOperationException($"Two kinds of content lie in {kind.Path}.");
        _content.Add(kind.Def, kind);
    }

    private static T Added<T>(Dictionary<Type, T> all, Type type, string what) =>
        all.GetValueOrDefault(type) ?? throw new InvalidOperationException($"No module has added {what} {type.Name}.");

    private static List<T> ListFor<T>(Dictionary<Type, List<T>> lists, Type type)
    {
        if (!lists.TryGetValue(type, out List<T>? list)) lists[type] = list = [];
        return list;
    }
}

internal sealed record Called(Func<Reading, IEnumerable<IId>> All, Func<Reading, IId, Said> Name);

internal sealed record CommandOf(List<Func<Reading, Command, Refusal?>> Checks, Func<Command, Step> StepOf, Func<Reading, Command, Cost> CostOf);
