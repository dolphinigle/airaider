using Misfits.Core;

namespace Misfits.Asks;

/// <summary>How the systems above ask, and let go.</summary>
public static class Asking
{
    /// <summary>
    /// Asks for one thing. Its stand-in is dealt by whoever asks, with their own dice, answer or not: so the AI never moves anybody's luck. An older
    /// request of this kind about the same subject goes.
    /// </summary>
    public static Id<Request> Ask(this Change change, Whom subject, Dealt dealt, Seq<Filled> standIn, AskedFor when = AskedFor.ThisRound)
    {
        Seq<string> fields = dealt.Form().Select(field => field.Name).ToSeq();
        bool isWritten = !dealt.IsKeptByAsker || standIn.Count > 0;
        if (fields.Count == 0 || fields.Distinct().Count() < fields.Count) throw new ArgumentException($"{dealt.GetType().Name} has no fields, or two of one name.");
        if (isWritten && !fields.Order().SequenceEqual(standIn.Where(filled => filled.Texts.Count > 0).Select(filled => filled.Field).Order()))
            throw new ArgumentException($"The stand-in of {dealt.GetType().Name} must fill each of its fields once: {string.Join(", ", fields)}.");
        if (change.Now.RequestOf(dealt.GetType(), subject) is { } old) change.CloseRequest(old.Id);

        Request request = new(change.NewId<Request>(), subject, change.Now.Of(Round.Pen.Part).Number + (when == AskedFor.NextRound ? 1 : 0), dealt, standIn, [], RequestState.Open);
        change.Put(AsksState.Requests, request.Id, request);
        change.Tell(new Asked(request.Id, request.Kind, subject));
        return request.Id;
    }

    /// <summary>Its subject is gone, or whoever asked has taken what they wanted: nothing of it is kept.</summary>
    public static void CloseRequest(this Change change, Id<Request> id)
    {
        if (change.Now.Row(AsksState.Requests.Table, id) is not { } request) return;
        change.Drop(AsksState.Requests, id);
        if (request.State == RequestState.Open) change.Tell(new RequestClosed(id, request.Kind, request.Subject));
    }

    /// <summary>The same for all that is asked about this one.</summary>
    public static void CloseRequestsOf(this Change change, Whom subject)
    {
        foreach (Request request in change.Now.RequestsOf(subject)) change.CloseRequest(request.Id);
    }

    internal static void NextRound(Change change) => change.Set(Round.Pen, new(change.Now.Of(Round.Pen.Part).Number + 1));

    internal static void CloseOld(Change change)
    {
        int now = change.Now.Of(Round.Pen.Part).Number;
        foreach (Request old in change.Now.Of(AsksState.Requests.Table).Values.Where(request => request.State == RequestState.Open && !request.IsByButton && request.Round < now).ToList())
            LeaveAsWritten(change, old);
    }

    internal static Refusal? WhyNot(Reading reading, Id<Request> id) => reading.Row(AsksState.Requests.Table, id) is { State: RequestState.Open } ? null : Refusal.Because("asks/not-open");

    /// <summary>Each field by itself: a bad one keeps its stand-in, the rest is taken.</summary>
    internal static void Answer(Change change, AnswerRequest answer)
    {
        Request request = change.Now.Row(AsksState.Requests.Table, answer.Request)!;
        Seq<Filled> good = request.Dealt.Form()
            .Select(field => (field.Name, Texts: answer.Fields.FirstOrDefault(reply => reply.Field == field.Name) is { } reply ? field.Checked(reply.Texts) : null))
            .Where(field => field.Texts is not null).Select(field => new Filled(field.Name, field.Texts!.Select(text => (Said)new Word(text)).ToSeq())).ToSeq();
        if (good.Count == 0)
        {
            LeaveAsWritten(change, request);
            return;
        }
        change.Put(AsksState.Requests, request.Id, request with { Answer = good, State = RequestState.Answered });
        change.Tell(new Answered(request.Id, request.Kind, request.Subject));
    }

    internal static void Drop(Change change, DropRequest drop) => LeaveAsWritten(change, change.Now.Row(AsksState.Requests.Table, drop.Request)!);

    // What is written goes on being shown. Where nothing is written here, nothing of it is left.
    private static void LeaveAsWritten(Change change, Request request)
    {
        if (request.StandIn.Count == 0)
        {
            change.CloseRequest(request.Id);
            return;
        }
        change.Put(AsksState.Requests, request.Id, request with { State = RequestState.Closed });
        change.Tell(new RequestClosed(request.Id, request.Kind, request.Subject));
    }
}
