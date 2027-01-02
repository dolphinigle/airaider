using Misfits.Core;

namespace Misfits.Records;

/// <summary>Something that comes once: as things stand, or by a deed. Goals wait for their steps, and for the moment of their card.</summary>
internal abstract record Awaited
{
    public abstract Seq<Condition> When(Reading reading);
    public abstract bool HasCome(Reading reading);
    /// <summary>It can come now.</summary>
    public virtual bool IsTime(Reading reading) => true;
    public abstract void Comes(Change change);
}

internal sealed record StepAwaited(Key<Goal> Goal, string Step) : Awaited
{
    public override Seq<Condition> When(Reading reading) => reading.Def(Goal).Steps.First(step => step.Name == Step).When;
    public override bool HasCome(Reading reading) => reading.StepsDone(Goal).Contains(Step);
    // What the player isn't told of before its moment isn't done before it, either: a company begins with more food than the first winter asks for.
    public override bool IsTime(Reading reading) => !reading.Def(Goal).HiddenUntilThen || reading.Goals().Called.Contains(Goal);
    public override void Comes(Change change) => change.Finish(Goal, Step);
}

internal sealed record CardAwaited(Key<Goal> Goal) : Awaited
{
    public override Seq<Condition> When(Reading reading) => reading.Def(Goal).Appears;
    public override bool HasCome(Reading reading) => reading.Goals().Called.Contains(Goal);
    public override void Comes(Change change) => change.Set(RecordState.Goals, change.Now.Goals() is var goals ? goals with { Called = [.. goals.Called, Goal] } : goals);
}

/// <summary>Every step counts at any time, also before its goal is open; only those of a goal that is hidden until its moment wait for that.</summary>
internal static class Waiting
{
    private static readonly Index<string, (string Fact, Awaited What)> ByFact = new("goals that wait for a fact",
        reading => from one in All(reading) from fact in one.When(reading).AwaitedFacts() select (fact, one), one => one.Fact);

    /// <summary>What can be seen without being told.</summary>
    private static readonly Derived<TheGame, Seq<Awaited>> ToSee = new("goals that wait for how things stand", (reading, _) => All(reading).Where(one => !one.When(reading).NeedAFact()).ToSeq());

    private static readonly Derived<TheGame, Seq<Awaited>> StillToSee = new("goals that still wait for how things stand", (reading, _) => reading.Get(ToSee).Where(one => !one.HasCome(reading)).ToSeq());

    /// <summary>Asked after every step of a week, so each looks again only when what it asks about has changed.</summary>
    private static readonly Derived<Awaited, bool> IsSo = new("a goal's condition", (reading, one) => reading.WhoeverFits(one.When(reading), Cast.Nobody).Any());

    public static void Hear(Change change, Fact fact)
    {
        foreach ((_, Awaited one) in change.Now.At(ByFact, fact.GetType().Name))
            if (!one.HasCome(change.Now) && one.IsTime(change.Now) && change.Now.WhoeverFits(one.When(change.Now), Cast.Of(fact)).Any()) one.Comes(change);
    }

    public static void Look(Change change)
    {
        GoalsHere goals = change.Now.Goals();
        if (goals.Count == Counting.NotYet) return;
        // Whatever was told as the company began has been heard by now.
        if (goals.Count == Counting.FromNowOn) change.Set(RecordState.Goals, goals with { Count = Counting.Yes });
        foreach (Awaited one in change.Now.Get(StillToSee))
            if (one.IsTime(change.Now) && change.Now.Get(IsSo, one)) one.Comes(change);
        change.OpenCards();
    }

    private static IEnumerable<Awaited> All(Reading reading) =>
    [
        // The cards first: some steps wait for theirs.
        .. from goal in reading.Defs<Goal>() where goal.Appears.Count > 0 select new CardAwaited(goal.Key),
        .. from goal in reading.Defs<Goal>() from step in goal.Steps select new StepAwaited(goal.Key, step.Name),
    ];
}
