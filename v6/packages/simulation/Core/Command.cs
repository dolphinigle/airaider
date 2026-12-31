namespace Misfits.Core;

/// <summary>What the player, or an answer of the AI, asks for. Nothing else comes into the game from outside.</summary>
public abstract record Command;

/// <summary>Why a command can't be carried out.</summary>
public sealed record Refusal(Line Why)
{
    public static Refusal Because(string key, params ReadOnlySpan<(string Slot, Said Said)> with) => new(Line.Of(key, with));
}

/// <summary>Something the player could do, what it takes, and why not, if not.</summary>
public sealed record Choice(Command Command, Cost Cost, Refusal? Refused);

/// <summary>Something that happened. Data, never a sentence.</summary>
public abstract record Fact;

/// <summary>What came of a command: the new state and what happened on the way, or the reason why not.</summary>
public sealed record Result(GameState State, Refusal? Refused, Seq<Fact> Facts);
