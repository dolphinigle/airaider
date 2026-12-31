using Misfits.Asks;
using Misfits.Core;

namespace Misfits.Session;

/// <summary>The way to our own server. What it is told: the kind, the key and what was dealt, and nothing about the player or their machine.</summary>
public interface IAiServer
{
    /// <summary>Asked with the same key again, it gives the same answer and takes nothing for it.</summary>
    Task<AiReply> Send(AiRequest request, CancellationToken stop);
}

/// <param name="Key">Names the request for good: a fingerprint of the company, the request's number and what was dealt.</param>
/// <param name="Dealt">As JSON.</param>
public sealed record AiRequest(string Key, string Kind, string Dealt);

public enum AiOutcome
{
    Answered,
    /// <summary>The provider won't write or draw it. It cost nothing and is never asked again.</summary>
    Refused,
    /// <summary>An error, or too late. It cost nothing.</summary>
    Failed,
    /// <summary>No connection, not signed in, or no credit left: it may be sent later.</summary>
    NotNow,
}

public sealed record AiReply(AiOutcome Outcome, Seq<Reply> Fields)
{
    public static AiReply Without(AiOutcome outcome) => new(outcome, []);
}

/// <summary>What a session needs to ask the AI. Without it a game is whole all the same.</summary>
/// <param name="Folder">Where the outboxes lie: beside the saves, not in them.</param>
/// <param name="IsOn">The player's three switches. What they press a button for needs none.</param>
public sealed record AiPlace(IAiServer Server, string Folder, Func<AskSwitch, bool> IsOn);
