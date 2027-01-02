using System.Collections.Immutable;

namespace Misfits.Core;

/// <summary>
/// One command or one step under way: it reads, writes with a pen, tells facts and gives dice. The only thing that makes a new state.
/// </summary>
public sealed class Change
{
    private const int TooManyFacts = 100_000;
    private readonly bool _isPreview;
    private readonly List<Fact> _facts = [];
    private readonly Queue<Fact> _unheard = new();
    private bool _mayThrow, _mayBegin = true;

    internal Change(Reading now, bool isPreview)
    {
        Now = now;
        _isPreview = isPreview;
    }

    /// <summary>The game as it is at this moment, with everything this change has done so far.</summary>
    public Reading Now { get; }
    internal IReadOnlyList<Fact> Facts => _facts;

    public void Set<T>(Pen<T> pen, T value) where T : class
    {
        if (!value.Equals(Now.State.Get(pen.Part))) Write(pen.Part, value);
    }

    /// <summary>A row that is what it was before is left alone: then nothing worked out from it has to be looked at again.</summary>
    public void Put<TId, TRow>(TablePen<TId, TRow> pen, TId id, TRow row) where TId : notnull where TRow : class
    {
        ImmutableSortedDictionary<TId, TRow> rows = Now.State.Get(pen.Table);
        if (!row.Equals(rows.GetValueOrDefault(id))) Write(pen.Table, rows.SetItem(id, row));
    }

    public void Drop<TId, TRow>(TablePen<TId, TRow> pen, TId id) where TId : notnull where TRow : class =>
        Write(pen.Table, Now.State.Get(pen.Table).Remove(id));

    /// <summary>Many rows at once: one new state, not one for each row.</summary>
    public void All<TId, TRow>(TablePen<TId, TRow> pen, ImmutableSortedDictionary<TId, TRow> rows) where TId : notnull where TRow : class =>
        Write(pen.Table, rows);

    /// <summary>The number of a new thing. Never given twice.</summary>
    public Id<T> NewId<T>()
    {
        LastId last = new(Now.State.Get(LastId.Pen.Part).Number + 1);
        Set(LastId.Pen, last);
        return new(last.Number);
    }

    public void Tell(Fact fact)
    {
        Now.Rules.MustKnow(fact);
        _facts.Add(fact);
        _unheard.Enqueue(fact);
    }

    /// <summary>
    /// Dice for a purpose, thrown about a subject. The last number counts: it comes from the state (the week, the third reroll), or two throws
    /// would be the same.
    /// </summary>
    public Dice Dice(string purpose, params ReadOnlySpan<long> about) => _mayThrow
        ? new(Now.State.Seed, purpose, about)
        : throw new InvalidOperationException($"Dice for '{purpose}' in a step that doesn't say it throws. Mark the step, or make this part of it Unseen.");

    /// <summary>
    /// A small part that throws in a step that doesn't: who is behind a new cover. A preview and the forecast pass over it, so nothing they show
    /// may hang on it: never an amount, a level, or whether somebody stays.
    /// </summary>
    public void Unseen(Action<Change> run)
    {
        if (_isPreview) return;
        (bool mayThrow, bool mayBegin) = (_mayThrow, _mayBegin);
        (_mayThrow, _mayBegin) = (true, false);
        try { run(this); }
        finally { (_mayThrow, _mayBegin) = (mayThrow, mayBegin); }
    }

    /// <summary>
    /// The smallest whole thing: what it does, then everybody above hears what happened, in the order of the modules, then each module may close up.
    /// Only after that does the next one begin.
    /// </summary>
    public void Step(Step step)
    {
        if (!_mayBegin) throw new InvalidOperationException($"'{step.Name}' can't begin while facts are being heard or inside an unseen part.");
        if (_isPreview && step.ThrowsDice) throw new InvalidOperationException($"'{step.Name}' throws dice: nobody may see it beforehand.");
        bool mayThrow = _mayThrow;
        LetAllHear();
        _mayThrow = step.ThrowsDice;
        try
        {
            step.Run(this);
            LetAllHear();
            CloseUp();
            LetAllHear();
        }
        finally { _mayThrow = mayThrow; }
    }

    private void Write(Part part, object value) => Now.MoveTo(Now.State.With(part, value));

    private void LetAllHear() => WithoutNewSteps(() =>
    {
        for (int heard = 0; _unheard.TryDequeue(out Fact? fact); heard++)
        {
            if (heard == TooManyFacts) throw new InvalidOperationException($"Facts without end, the last one: {fact}");
            Now.Rules.Hear(this, fact);
        }
    });

    // The only moment at which something worked out can become something that happened: a goal whose steps are all true.
    private void CloseUp() => WithoutNewSteps(() => Now.Rules.CloseUp(this));

    private void WithoutNewSteps(Action run)
    {
        bool mayBegin = _mayBegin;
        _mayBegin = false;
        try { run(); }
        finally { _mayBegin = mayBegin; }
    }
}

/// <summary>The last number given to a new thing.</summary>
internal sealed record LastId(int Number)
{
    internal static readonly Pen<LastId> Pen = new("last-id", 1, new(0));
}
