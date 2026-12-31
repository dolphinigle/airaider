using Misfits.Core;

namespace Misfits.Asks;

/// <summary>
/// The game's side of the AI: what was asked, the written answer that stands, the AI's answer once it came in time. It knows no kind of request itself, and
/// nothing of servers, switches or credit: a game played with the AI off takes the same commands.
/// </summary>
public sealed class AsksModule : Module
{
    /// <summary>Before the first step of a week: what is asked from now on is for the next one.</summary>
    public static readonly Step RoundBegins = new("the next round of requests", Asking.NextRound);
    /// <summary>The last step of a week.</summary>
    public static readonly Step OldOnesClose = new("old requests close", Asking.CloseOld);

    public override void Add(Registry to)
    {
        to.Language<Dealt>();
        to.Part(AsksState.Requests.Table);
        to.Part(Round.Pen.Part);
        to.Fact<Asked>();
        to.Fact<Answered>();
        to.Fact<RequestClosed>();
        to.Command<AnswerRequest>((reading, answer) => Asking.WhyNot(reading, answer.Request), Asking.Answer);
        to.Command<DropRequest>((reading, drop) => Asking.WhyNot(reading, drop.Request), Asking.Drop);
    }
}
