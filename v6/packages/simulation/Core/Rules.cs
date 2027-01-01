using System.Collections.Immutable;
using System.Text.Json;

namespace Misfits.Core;

/// <summary>All modules put together, lowest first. A game is started here, read through a Reading, and changed by Apply alone.</summary>
public sealed class Rules
{
    private readonly Registry _all = new();
    private readonly ImmutableArray<Part> _parts;

    /// <exception cref="FaultyContent">The content can't be read. The check before each build finds this and more.</exception>
    public Rules(ContentFiles content, params IEnumerable<Module> modules)
    {
        // Sorted tables and lists go by this order. In a computer's own language it would be another one there.
        if (Comparer<string>.Default.Compare("B", "a") >= 0 || Comparer<string>.Default.Compare("a-b", "ab") >= 0)
            throw new InvalidOperationException("Texts are sorted by this computer's language. The program must be built with InvariantGlobalization.");
        foreach (Module module in modules) module.Add(_all);
        _parts = _all.Parts;
        Form = Core.Form.For(_all);
        List<Fault> faults = ContentCheck.Load(_all, content, Form);
        if (faults.Count > 0) throw new FaultyContent(faults.ToSeq());
    }

    internal Registry All => _all;
    internal ImmutableArray<Part> Parts => _parts;
    /// <summary>How this game's things are written in content and saves.</summary>
    internal JsonSerializerOptions Form { get; }

    public GameState Start(ulong seed) => GameState.Start(seed, _parts);

    public byte[] Save(GameState state) => Core.Save.Write(state, _parts, Form);
    /// <exception cref="UnreadableSave">It is damaged, or from another build.</exception>
    public GameState Load(ReadOnlyMemory<byte> file) => Core.Save.Read(file, _parts, Form);

    public Reading Read(GameState state) => new(this, state, isBeside: false);
    /// <summary>For slow answers beside the game: the only reading that may ask for an estimate.</summary>
    internal Reading ReadBeside(GameState state) => new(this, state, isBeside: true);

    /// <summary>Carries a command out. The reading moves on to the new state, or stays where it was when the command is refused.</summary>
    public Result Apply(Reading reading, Command command)
    {
        if (!reading.IsIdle) throw new InvalidOperationException($"{command.GetType().Name} in the middle of a value, a preview or another command.");
        if (Refuse(reading, command) is { } no) return new(reading.State, no, []);
        GameState before = reading.State;
        Change change = new(reading, isPreview: false);
        reading.IsChanging = true;
        try { change.Step(StepOf(command)); }
        catch
        {
            reading.MoveTo(before);
            throw;
        }
        finally { reading.IsChanging = false; }
        return new(reading.State, null, change.Facts.ToSeq());
    }

    internal Refusal? Refuse(Reading reading, Command command)
    {
        foreach (Func<Reading, Command, Refusal?> check in _all.CommandNamed(command.GetType()).Checks)
            if (check(reading, command) is { } no) return no;
        return null;
    }

    internal Cost CostOf(Reading reading, Command command) => _all.CommandNamed(command.GetType()).CostOf(reading, command);

    internal Step StepOf(Command command) => _all.CommandNamed(command.GetType()).StepOf(command);

    internal IEnumerable<Command> Offers<TSubject>(Reading reading, TSubject subject) where TSubject : notnull =>
        _all.OffersFor(typeof(TSubject)).SelectMany(offer => offer(reading, subject));

    internal ContentKind<TDef> Content<TDef>() where TDef : class, IRow<TDef> => (ContentKind<TDef>)_all.ContentOf(typeof(TDef));

    internal void MustKnow(Fact fact)
    {
        if (!_all.Knows(fact.GetType())) throw new InvalidOperationException($"No module has added the fact {fact.GetType().Name}.");
    }

    internal void Hear(Change change, Fact fact)
    {
        foreach (Action<Change, Fact> hear in _all.HearersOf(fact.GetType())) hear(change, fact);
        foreach (Action<Change, Fact> hear in _all.HearersOfAll) hear(change, fact);
    }

    internal void CloseUp(Change change)
    {
        foreach (Action<Change> run in _all.ClosersUp) run(change);
    }
}
