using System.Collections.Immutable;

namespace Misfits.Core;

/// <summary>What was found by trying something, or why it can't be done.</summary>
public readonly record struct Tried<T>(Refusal? Refused, T? Found);

/// <summary>What a preview may look at: the game as it would be, and what would have happened.</summary>
public sealed record After(Reading Now, Seq<Fact> Facts);

/// <summary>
/// The only way to read the state. It notes what each derived value reads, so nobody has to say when a value is out of date.
/// One thread each: whoever works beside the game has a reading of its own.
/// </summary>
public sealed class Reading
{
    // A preview inside a preview inside a preview: beyond this it is a value that never comes to an end.
    private const int DeepestPreview = 8;
    private readonly Rules _rules;
    private readonly bool _isBeside;
    private readonly Stack<List<Read>?> _notes = new(); // null on top: nobody takes notes
    private Scope _scope = new(null);

    internal Reading(Rules rules, GameState state, bool isBeside)
    {
        _rules = rules;
        State = state;
        _isBeside = isBeside;
    }

    internal GameState State { get; private set; }
    internal bool IsChanging { get; set; }
    /// <summary>How many values were worked out, for tests and for finding what is slow.</summary>
    internal int WorkedOut { get; private set; }
    /// <summary>Nobody is in the middle of a value, a preview or a change.</summary>
    internal bool IsIdle => _notes.Count == 0 && !IsChanging;

    public T Of<T>(Part<T> part) where T : class
    {
        T now = State.Get(part);
        Notes?.Add(new ReadOfPart(part, now));
        return now;
    }

    internal IEnumerable<object> AllParts() => _rules.Parts.Select(part => State.Get(part));

    public TRow? Row<TId, TRow>(Table<TId, TRow> table, TId id) where TId : notnull where TRow : class
    {
        ImmutableSortedDictionary<TId, TRow> rows = State.Get(table);
        TRow? now = rows.GetValueOrDefault(id);
        Notes?.Add(new ReadOfRow<TId, TRow>(table, id, now, rows));
        return now;
    }

    /// <summary>A row of content. It never changes while the game runs, so it isn't noted.</summary>
    public TDef Def<TDef>(Key<TDef> key) where TDef : class, IRow<TDef> => _rules.Content<TDef>().Row(key);

    /// <summary>The same, or nothing where there is no such row.</summary>
    public TDef? Find<TDef>(Key<TDef> key) where TDef : class, IRow<TDef> => _rules.Content<TDef>().Find(key);

    /// <summary>The single numbers of a system.</summary>
    public TDef The<TDef>() where TDef : class, IRow<TDef> => _rules.Content<TDef>().Only;

    /// <summary>All rows of a kind, by their key.</summary>
    public Seq<TDef> Defs<TDef>() where TDef : class, IRow<TDef> => _rules.Content<TDef>().Rows;

    /// <summary>What a row is called at this moment, ready to go into a text: by its own name, or as its module says it (<see cref="Registry.Named"/>).</summary>
    public Line NameOf<TDef>(Key<TDef> key) where TDef : class, IRow<TDef> => _rules.All.NameOf<TDef>() is { } name ? name(this, key) : _rules.Content<TDef>().NameOf(key);

    /// <summary>One of the other words that rows of its kind have or may have.</summary>
    public Line WordOf<TDef>(Key<TDef> key, string word) where TDef : class, IRow<TDef> => _rules.Content<TDef>().WordOf(key, word);

    /// <summary>What a person, a room, a quest is called at this moment.</summary>
    public Said NameOf<T>(Id<T> id) => _rules.All.CalledOf(typeof(T)).Name(this, id);

    /// <summary>What there is an amount of, by its name.</summary>
    public Line NameOf(Holding what) => KindOf(what)?.Name ?? throw new InvalidOperationException($"Nobody knows what {what} is.");

    /// <summary>None: there can be no amount of it.</summary>
    public HoldingKind? KindOf(Holding what) => _rules.All.KindOf(this, what);

    /// <summary>What {kind:key} in a text stands for.</summary>
    public Said Named(string kind, string key) => (_rules.All.NamerOf(kind) ?? throw new InvalidOperationException($"No module says what a {kind} is called."))(this, key);

    /// <summary>The same thing said in words, numbers or another text.</summary>
    public Said Plainly(Said said) => _rules.All.SayerOf(said.GetType())(this, said);

    public TValue Get<TValue>(Derived<TheGame, TValue> what) => Get(what, default);

    public TValue Get<TKey, TValue>(Derived<TKey, TValue> what, TKey key) where TKey : notnull
    {
        if (what.IsEstimate && (!_isBeside || IsChanging || _scope.Below is not null))
            throw new InvalidOperationException($"'{what.Name}' is an estimate: only the session may ask for it, beside the game.");
        Kept<TValue> kept = StillRight(what, key) ?? WorkOut(what, key);
        kept.WasUsed = true;
        Notes?.Add(new ReadOfValue<TKey, TValue>(what, key, kept.Value));
        return kept.Value;
    }

    /// <summary>The rows an index has under this key.</summary>
    public Seq<TRow> At<TKey, TRow>(Index<TKey, TRow> index, TKey key) where TKey : notnull => Get(index.Picks, key);

    /// <summary>
    /// Dice about something that never changes in this game, such as the spark between two people: they fall the same whenever they are thrown,
    /// so it is no secret kept back from a preview, and nobody has to write down how they fell.
    /// </summary>
    public Dice Settled(string purpose, params ReadOnlySpan<long> about) => new(State.Seed, purpose, about);

    public Refusal? Refuse(Command command) => _rules.Refuse(this, command);

    /// <summary>What it takes, whether or not it can be done.</summary>
    public Cost CostOf(Command command) => _rules.CostOf(this, command);

    /// <summary>Then what comes of it can't be seen beforehand.</summary>
    public bool ThrowsDice(Command command) => _rules.StepOf(command).ThrowsDice;

    /// <summary>What the player could do with this subject, each with its reason when it can't be done.</summary>
    public Seq<Choice> Choices<TSubject>(TSubject subject) where TSubject : notnull =>
        _rules.Offers(this, subject).Select(command => new Choice(command, _rules.CostOf(this, command), Refuse(command))).ToSeq();

    /// <summary>A preview: the command itself, carried out on the side, then one look. So it can't disagree with what will happen.</summary>
    public Tried<T> If<T>(Command command, Func<After, T> look) => Aside(() =>
    {
        if (Refuse(command) is { } no) return new Tried<T>(no, default);
        return new(null, look(Carry([_rules.StepOf(command)])));
    });

    /// <summary>The same for steps without dice, such as the week at home.</summary>
    public T If<T>(IEnumerable<Step> steps, Func<After, T> look) => Aside(() => look(Carry(steps)));

    /// <summary>Whether these can be done one after the other.</summary>
    internal Refusal? RefuseInTurn(Seq<Command> commands) => Aside(() =>
    {
        Change change = new(this, isPreview: true);
        foreach (Command command in commands)
        {
            if (Refuse(command) is { } no) return no;
            change.Step(_rules.StepOf(command));
        }
        return null;
    });

    /// <summary>Drops what nobody has asked for since the last time.</summary>
    internal void DropUnused() => _scope.DropUnused();
    /// <summary>Looks at another state of the same game from now on. What still holds is kept.</summary>
    internal void MoveTo(GameState state) => State = state;
    internal Rules Rules => _rules;

    private List<Read>? Notes => _notes.TryPeek(out List<Read>? notes) ? notes : null;

    private Kept<TValue>? StillRight<TKey, TValue>(Derived<TKey, TValue> what, TKey key) where TKey : notnull
    {
        Shelf<TKey, TValue> shelf = _scope.ShelfOf(what);
        if (shelf.Find(key) is { } own)
        {
            if (own.IsBeingWorkedOut) throw new InvalidOperationException($"'{what.Name}' of {key} needs itself.");
            if (own.RightFor != State.Stamp && !ReadsTheSame(own.Reads)) return null;
            own.RightFor = State.Stamp;
            return own;
        }
        if (_scope.FindBelow(what, key) is not { } real || real.RightFor != State.Stamp && !ReadsTheSame(real.Reads)) return null;
        // A copy, so that the real one goes on being known as right for the real state.
        Kept<TValue> copy = new(real.Reads) { Value = real.Value, RightFor = State.Stamp };
        shelf.Put(key, copy);
        return copy;
    }

    // In the order in which they were read: what hangs on a room is only looked at while the room is still there.
    private bool ReadsTheSame(List<Read> reads)
    {
        _notes.Push(null);
        try
        {
            foreach (Read read in reads)
                if (!read.IsStillSo(this)) return false;
            return true;
        }
        finally { _notes.Pop(); }
    }

    private Kept<TValue> WorkOut<TKey, TValue>(Derived<TKey, TValue> what, TKey key) where TKey : notnull
    {
        Shelf<TKey, TValue> shelf = _scope.ShelfOf(what);
        Kept<TValue> fresh = new([]) { IsBeingWorkedOut = true };
        shelf.Put(key, fresh);
        _notes.Push(fresh.Reads);
        try
        {
            fresh.Value = what.Work(this, key);
            fresh.RightFor = State.Stamp;
            fresh.IsBeingWorkedOut = false;
            WorkedOut++;
        }
        finally
        {
            _notes.Pop();
            if (fresh.IsBeingWorkedOut) shelf.Drop(key);
        }
        return fresh;
    }

    private After Carry(IEnumerable<Step> steps)
    {
        Change change = new(this, isPreview: true);
        foreach (Step step in steps) change.Step(step);
        return new(this, change.Facts.ToSeq());
    }

    private T Aside<T>(Func<T> look)
    {
        if (_scope.Depth == DeepestPreview) throw new InvalidOperationException("A preview that needs its own preview.");
        GameState before = State;
        _scope = new(_scope);
        _notes.Push(null);
        T found;
        try { found = look(); }
        finally
        {
            _notes.Pop();
            _scope = _scope.Below!;
            State = before;
        }
        Notes?.Add(new ReadOfState(before.Stamp));
        return found;
    }
}
