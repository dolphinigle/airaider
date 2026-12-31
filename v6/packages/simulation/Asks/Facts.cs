using Misfits.Core;

namespace Misfits.Asks;

/// <param name="Kind">The name of what was dealt.</param>
public sealed record Asked(Id<Request> Request, string Kind, Whom Subject) : Fact;

/// <summary>Whoever asked hears it, and takes what belongs to them.</summary>
public sealed record Answered(Id<Request> Request, string Kind, Whom Subject) : Fact;

/// <summary>No answer is wanted any more: what is written stands.</summary>
public sealed record RequestClosed(Id<Request> Request, string Kind, Whom Subject) : Fact;
