using System.Collections.Immutable;
namespace Misfits.Core;

/// <summary>Something that happened. Never changed, holds no sentence.</summary>
public abstract record Fact;
/// <summary>Something the player (or the AI's answer) asks for.</summary>
public abstract record Command;
/// <summary>A text by its key, with what goes into it.</summary>
public sealed record Line(string Key, Seq<string> With) { public static Line Of(string key, params string[] with) => new(key, new(with)); }
public sealed record Refusal(Line Why);

/// <summary>One command or one step of the week under way. The only thing that can make a new state.</summary>
public sealed class Change
{
    private const int TooMany = 100_000;
    private readonly Queue<Fact> _new = new();
    private readonly bool _preview;
    private bool _hearing;
    internal Change(Reading now, bool preview) { Now = now; _preview = preview; }

    public Reading Now { get; }
    public List<Fact> Facts { get; } = [];

    public void Set<T>(Pen<T> pen, T value) where T : class => Now.Move(Now.State.With(pen.Part, value));
    public void Put<TId, TRow>(TablePen<TId, TRow> pen, TId id, TRow row) where TId : notnull where TRow : class => All(pen, Now.State.Get(pen.Table).SetItem(id, row));
    public void Drop<TId, TRow>(TablePen<TId, TRow> pen, TId id) where TId : notnull where TRow : class => All(pen, Now.State.Get(pen.Table).Remove(id));
    /// <summary>Many rows at once: one new state, not one for each row.</summary>
    public void All<TId, TRow>(TablePen<TId, TRow> pen, ImmutableSortedDictionary<TId, TRow> rows) where TId : notnull where TRow : class => Now.Move(Now.State.With(pen.Table, rows));

    public void Tell(Fact fact) { Facts.Add(fact); _new.Enqueue(fact); }
    /// <summary>The count comes from the state (the week, the third reroll), or two throws would be the same. A preview has no dice: it would show the future.</summary>
    public Dice Dice(string purpose, long subject, long count) =>
        _preview ? throw new InvalidOperationException($"A preview threw the dice for {purpose}.") : new(Now.State.Seed, purpose, subject, count);
    /// <summary>The number of a new thing. Never given twice.</summary>
    public Id<T> NewId<T>() { long n = Now.State.Get(Ids.Last.Part).N + 1; Set(Ids.Last, new(n)); return new((int)n); }

    /// <summary>One step: what it does, then everybody above hears what happened, in the order of the modules. After it the state is whole again.</summary>
    public void Step(Action<Change> run)
    {
        if (_hearing) throw new InvalidOperationException("Whoever hears a fact can't begin a step of its own.");
        Settle(); run(this); Settle();
    }
    private void Settle()
    {
        _hearing = true;
        try
        {
            for (int n = 0; _new.TryDequeue(out Fact? f); n++)
                if (n > TooMany) throw new InvalidOperationException($"Facts without end, the last one: {f}"); else Now.Rules.Hear(this, f);
        }
        finally { _hearing = false; }
    }
}
public sealed record LastId(long N);
internal static class Ids { internal static readonly Pen<LastId> Last = new("ids", 1, new(0)); }
