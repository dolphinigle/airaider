using Misfits.Core;

namespace Misfits.Asks;

public static class Requests
{
    private static readonly Index<(string Kind, Whom Subject), Request> BySubject = new("requests by subject", reading => reading.Of(AsksState.Requests.Table).Values, request => (request.Kind, request.Subject));

    private static readonly Index<Whom, Request> AllOf = new("all requests by subject", reading => reading.Of(AsksState.Requests.Table).Values, request => request.Subject);

    private static readonly Derived<TheGame, Seq<Request>> Open = new("open requests", (reading, _) =>
        reading.Of(AsksState.Requests.Table).Values.Where(request => request.State == RequestState.Open).OrderBy(request => !request.IsByButton).ThenBy(request => request.Id).ToSeq());

    /// <summary>What a text of this kind about this subject says: the AI's answer, else what is written. Nothing if it was never asked for.</summary>
    public static Seq<Said> TextOf<T>(this Reading reading, Whom subject, string field) where T : Dealt => reading.RequestOf(typeof(T), subject)?.Text(field) ?? [];

    public static Request? RequestOf<T>(this Reading reading, Whom subject) where T : Dealt => reading.RequestOf(typeof(T), subject);

    /// <summary>Everything that was asked about this one and is still kept.</summary>
    public static Seq<Request> RequestsOf(this Reading reading, Whom subject) => reading.At(AllOf, subject);

    public static Request? RequestOf(this Reading reading, Id<Request> id) => reading.Row(AsksState.Requests.Table, id);

    /// <summary>What the session should send, in this order: the player's buttons first, then the oldest.</summary>
    public static Seq<Request> OpenRequests(this Reading reading) => reading.Get(Open);

    /// <summary>What is still being asked for about these: they are to be shown now.</summary>
    public static Seq<Request> WaitingFor(this Reading reading, params IEnumerable<Whom> subjects)
    {
        HashSet<Whom> shown = [.. subjects];
        return reading.OpenRequests().Where(request => shown.Contains(request.Subject)).ToSeq();
    }

    public static Seq<Said> Text(this Request request, string field) =>
        (request.Answer.FirstOrDefault(filled => filled.Field == field) ?? request.StandIn.FirstOrDefault(filled => filled.Field == field))?.Texts ?? [];

    /// <summary>What the AI said, and nothing else. None: it left the field out, or it was bad.</summary>
    public static Seq<string>? AnswerTo(this Request request, string field) => request.Answer.FirstOrDefault(filled => filled.Field == field)?.Texts.Cast<Word>().Select(word => word.Text).ToSeq();

    internal static Request? RequestOf(this Reading reading, Type kind, Whom subject) => reading.At(BySubject, (kind.Name, subject)).FirstOrDefault();
}
