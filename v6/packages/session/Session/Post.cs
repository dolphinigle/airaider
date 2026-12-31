using System.Collections.Concurrent;
using System.Text.Json;
using Misfits.Asks;
using Misfits.Core;

namespace Misfits.Session;

/// <summary>
/// Carries what the game asks of the AI to the server, and the answers back. It holds nobody up: it sends beside the game, and the session collects what has
/// come when it likes. Everything but the sending happens on the caller's thread.
/// </summary>
internal sealed class Post : IDisposable
{
    /// <summary>As in v5.</summary>
    private const int MostAtOnce = 4;
    private static readonly TimeSpan Pause = TimeSpan.FromSeconds(30);

    private readonly AiPlace _place;
    private readonly string _company;
    private readonly TimeProvider _clock;
    private readonly JsonSerializerOptions _form;
    private readonly Action<Action> _onDisk;
    private readonly Action _arrived;
    private readonly Outbox _outbox;
    private readonly HashSet<string> _underWay = [];
    private readonly ConcurrentQueue<(string Key, AiReply Reply)> _back = new();
    private readonly CancellationTokenSource _stop = new();
    private readonly HashSet<string> _failed = [];
    // Working one out takes a while, and it is asked for once a picture.
    private readonly Dictionary<Id<Request>, string> _keys = [];
    private DateTimeOffset _notBefore = DateTimeOffset.MinValue;

    /// <param name="company">Its number.</param>
    /// <param name="form">How the game writes its things.</param>
    /// <param name="onDisk">Does something after everything that was to be written before.</param>
    public Post(AiPlace place, string company, TimeProvider clock, DateTimeOffset? oldestSave, JsonSerializerOptions form, Action<Action> onDisk, Action arrived)
    {
        (_place, _company, _clock, _form, _onDisk, _arrived) = (place, company, clock, form, onDisk, arrived);
        _outbox = Outbox.Open(place.Folder, company, clock.GetUtcNow(), oldestSave, form);
    }

    /// <summary>Sends what is open and not on its way yet, and gives the commands that came of the rest.</summary>
    public IEnumerable<Command> Collect(Seq<Request> open)
    {
        while (_back.TryDequeue(out var back)) Note(back.Key, back.Reply);
        List<Command> come = [];
        foreach (Id<Request> gone in _keys.Keys.Except(open.Select(request => request.Id)).ToList()) _keys.Remove(gone);
        foreach (Request request in open)
        {
            if (!_keys.TryGetValue(request.Id, out string? key)) key = _keys[request.Id] = Outbox.KeyOf(_company, request, Written(request.Dealt));
            if (_outbox.Find(key) is { State: not SentState.Sent } sent) come.Add(sent.State == SentState.Arrived ? new AnswerRequest(request.Id, sent.Fields) : new DropRequest(request.Id));
            else if (_failed.Remove(key)) come.Add(new DropRequest(request.Id));
            else if (!_underWay.Contains(key) && _underWay.Count < MostAtOnce && _clock.GetUtcNow() >= _notBefore && (request.IsByButton || _place.IsOn(request.Dealt.Switch))) Send(new(key, request.Kind, Written(request.Dealt)));
        }
        return come;
    }

    /// <summary>What is on its way may still be answered and paid for: it is asked for again with the same key next time.</summary>
    public void Dispose()
    {
        _stop.Cancel();
        _stop.Dispose();
    }

    private string Written(Dealt dealt) => JsonSerializer.Serialize(dealt, _form);

    private void Send(AiRequest request)
    {
        _underWay.Add(request.Key);
        string line = _outbox.Note(new(request.Key, SentState.Sent, _clock.GetUtcNow(), []));
        CancellationToken stop = _stop.Token;
        _onDisk(() =>
        {
            if (stop.IsCancellationRequested) return;
            // First on the disk, then out. If it can't be written, it isn't sent.
            try { _outbox.Write(line); }
            catch (Exception fault) when (fault is IOException or UnauthorizedAccessException)
            {
                Back(request.Key, AiReply.Without(AiOutcome.NotNow));
                throw;
            }
            _ = Task.Run(async () =>
            {
                AiReply reply;
                try { reply = await _place.Server.Send(request, stop); }
                catch (OperationCanceledException) when (stop.IsCancellationRequested) { return; }
                catch (Exception) { reply = AiReply.Without(AiOutcome.Failed); }
                Back(request.Key, reply);
            }, CancellationToken.None);
        });
    }

    private void Back(string key, AiReply reply)
    {
        _back.Enqueue((key, reply));
        _arrived();
    }

    private void Note(string key, AiReply reply)
    {
        _underWay.Remove(key);
        switch (reply.Outcome)
        {
            case AiOutcome.Answered or AiOutcome.Refused:
                string line = _outbox.Note(new(key, reply.Outcome == AiOutcome.Answered ? SentState.Arrived : SentState.Refused, _clock.GetUtcNow(), reply.Fields));
                _onDisk(() => _outbox.Write(line));
                break;
            // It cost nothing. For this game it is over; another save that wants it asks again.
            case AiOutcome.Failed: _failed.Add(key); break;
            case AiOutcome.NotNow: _notBefore = _clock.GetUtcNow() + Pause; break;
        }
    }
}
