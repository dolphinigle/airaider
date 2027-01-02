using Misfits.Core;
using Misfits.NewGame;

namespace Misfits.Game.Screens.Start;

/// <summary>A company while it is being chosen. It follows the rules of every game, but lies on no disk before it begins: whoever goes back to the title leaves nothing behind.</summary>
internal sealed class Founder
{
    private readonly Rules _rules;

    public Founder(Rules rules, Func<Reading, PlayedBefore> before)
    {
        _rules = rules;
        State = rules.Start((ulong)Random.Shared.NextInt64());
        Reading = rules.Read(State);
        if (Do(new NewCompany(before(Reading))) is { } no) throw new InvalidOperationException($"No company can be chosen: {no}");
    }

    public Reading Reading { get; }
    public GameState State { get; private set; }

    /// <returns>Why not.</returns>
    public Refusal? Do(Command command)
    {
        Result done = _rules.Apply(Reading, command);
        if (done.Refused is null)
        {
            State = done.State;
            Changed?.Invoke();
        }
        return done.Refused;
    }

    /// <summary>Something was chosen.</summary>
    public event Action? Changed;
}
