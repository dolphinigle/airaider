using System.Collections.Immutable;
namespace Misfits.Core;

/// <summary>One system of the game. It says here, once, everything it adds.</summary>
public abstract class Module { public abstract void Add(Registry to); }

public sealed class Registry
{
    internal readonly List<Part> Parts = [Ids.Last.Part];
    internal readonly Dictionary<Type, (List<Func<Reading, Command, Refusal?>> Checks, Action<Change, Command> Run)> Commands = [];
    internal readonly Dictionary<Type, List<Action<Change, Fact>>> Hearers = [];
    internal readonly Dictionary<Type, List<Func<Reading, object, IEnumerable<Command>>>> Offers = [];
    internal readonly List<Func<Reading, string, IEnumerable<Bonus>>> Givers = [];
    internal readonly Dictionary<Type, object> Content = [];
    internal readonly Dictionary<string, Type> Kinds = [];

    public void Part(Part p) => Parts.Add(p);
    public void Command<T>(Func<Reading, T, Refusal?> check, Action<Change, T> run) where T : Command => Commands.Add(typeof(T), ([(r, c) => check(r, (T)c)], (x, c) => run(x, (T)c)));
    /// <summary>One more reason against a command of a module below, which can't know it.</summary>
    public void Forbid<T>(Func<Reading, T, Refusal?> check) where T : Command => Commands[typeof(T)].Checks.Add((r, c) => check(r, (T)c));
    /// <summary>What the player could do with one subject. Whether it is allowed, the command itself says.</summary>
    public void Offer<TSubject>(Func<Reading, TSubject, IEnumerable<Command>> offer) => List(Offers, typeof(TSubject)).Add((r, s) => offer(r, (TSubject)s));
    public void Hear<T>(Action<Change, T> hear) where T : Fact => List(Hearers, typeof(T)).Add((x, f) => hear(x, (T)f));
    /// <summary>Gives bonuses to the number it is asked for, by that number's name.</summary>
    public void Gives(Func<Reading, string, IEnumerable<Bonus>> giver) => Givers.Add(giver);
    public void Table<TDef>(IReadOnlyDictionary<Key<TDef>, TDef> rows) => Content.Add(typeof(TDef), rows);
    /// <summary>The name in a save of one kind of fact, whom, effect or command.</summary>
    public void Kind<T>(string name) => Kinds.Add(name, typeof(T));
    private static List<T> List<T>(Dictionary<Type, List<T>> d, Type t) => d.TryGetValue(t, out var l) ? l : d[t] = [];
}

public sealed record Choice(Command Command, Refusal? Refused);
public sealed record Result(GameState State, Refusal? Refused, Seq<Fact> Facts);

/// <summary>All modules put together, lowest first. The four calls stand here.</summary>
public sealed class Rules
{
    private readonly Registry _all = new();
    private readonly Save _save;
    public Rules(params Module[] modules) { foreach (Module m in modules) m.Add(_all); _save = new(_all.Kinds); }

    public GameState Start(ulong seed) => new(seed, _all.Parts.ToImmutableDictionary(p => p, p => p.Start));
    public Reading Read(GameState s) => new(this, s);
    /// <summary>Lets a reader look at another state of the same game; what still holds is kept.</summary>
    internal T On<T>(Reading r, GameState s, Func<Reading, T> look) { r.Move(s); return look(r); }
    public byte[] Write(GameState s) => _save.Write(s);
    public GameState Load(byte[] file) => _save.Read(Start(0), file);
    public TDef Def<TDef>(Key<TDef> key) => ((IReadOnlyDictionary<Key<TDef>, TDef>)_all.Content[typeof(TDef)])[key];

    public Seq<Choice> Choices<TSubject>(Reading r, TSubject subject) where TSubject : notnull =>
        new(_all.Offers.TryGetValue(typeof(TSubject), out var offers) ? offers.SelectMany(o => o(r, subject)).Select(c => new Choice(c, Refuse(r, c))) : []);
    public Refusal? Refuse(Reading r, Command c)
    {
        foreach (var check in _all.Commands[c.GetType()].Checks) if (check(r, c) is { } no) return no;
        return null;
    }
    /// <summary>Carries a command out. The reader moves on to the new state, or stays where it was when it is refused.</summary>
    public Result Apply(Reading r, Command c)
    {
        if (!r.Idle) throw new InvalidOperationException("A value or a view can't carry out a command.");
        if (Refuse(r, c) is { } no) return new(r.State, no, new([]));
        GameState before = r.State;
        try { Change x = Carry(r, false, y => _all.Commands[c.GetType()].Run(y, c)); return new(r.State, null, new(x.Facts)); } catch { r.Move(before); throw; }
    }
    /// <summary>A preview: the command itself, carried out on the side, then one question. It can't disagree with what will happen.</summary>
    public T? If<T>(Reading r, Command c, Func<Change, T> ask) =>
        r.Aside(() => Refuse(r, c) is null ? ask(Carry(r, true, y => _all.Commands[c.GetType()].Run(y, c))) : default);
    /// <summary>The same for steps without dice, such as the week at home.</summary>
    public T If<T>(Reading r, IEnumerable<Action<Change>> steps, Func<Change, T> ask) => r.Aside(() => ask(Carry(r, true, [.. steps])));

    private static Change Carry(Reading r, bool preview, params Action<Change>[] steps) { Change x = new(r, preview); foreach (var step in steps) x.Step(step); return x; }
    internal void Hear(Change x, Fact f) { if (_all.Hearers.TryGetValue(f.GetType(), out var l)) foreach (var h in l) h(x, f); }
    internal int Givers => _all.Givers.Count;
    internal IEnumerable<Bonus> Bonuses(Reading r, int giver, string stat) => _all.Givers[giver](r, stat);
}
