using Misfits.Core;

namespace Misfits.Asks;

public enum RequestState { Open, Answered, Closed }

/// <summary>Something the game would like the AI to write or draw, and the written answer that already stands.</summary>
/// <param name="Subject">Whom or what it is about.</param>
/// <param name="Round">The round it is for: with it over, it is too late.</param>
/// <param name="StandIn">Complete, except for what only a button asks for: that has none.</param>
/// <param name="Answer">What passed its check. Frozen: never asked again, never changed.</param>
public sealed record Request(Id<Request> Id, Whom Subject, int Round, Dealt Dealt, Seq<Filled> StandIn, Seq<Filled> Answer, RequestState State)
{
    public string Kind => Dealt.GetType().Name;
    public bool IsByButton => Dealt.Switch == AskSwitch.Button;
}

/// <summary>Asks' own count of the weeks, since it doesn't know them.</summary>
internal sealed record Round(int Number)
{
    public static readonly Pen<Round> Pen = new("asks-round", 1, new(1));
}

internal static class AsksState
{
    public static readonly TablePen<Id<Request>, Request> Requests = new("requests", 1);
}
