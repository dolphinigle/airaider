using Misfits.Core;

namespace Misfits.Asks;

/// <summary>What the AI answered. The session gives it like a command of the player's, so a game played again plays the same.</summary>
public sealed record AnswerRequest(Id<Request> Request, Seq<Reply> Fields) : Command;

/// <summary>It failed, was refused or stopped, or the thing is being shown now.</summary>
public sealed record DropRequest(Id<Request> Request) : Command;
