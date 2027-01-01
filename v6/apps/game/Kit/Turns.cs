using Godot;

namespace Misfits.Game.Kit;

/// <summary>
/// What is too much for one picture, done a little in each: fifty signs, a row of cards, what every building thinks of somebody. All pages share the one
/// time there is, so that two of them at once don't make the game stand still. What is seen comes before what is made ready for later.
/// </summary>
public sealed partial class Turns : Node
{
    /// <summary>
    /// So far into a picture something new may be begun, in millionths of a second; what was begun is finished. A picture has 16.7 thousandths, and drawing it takes up to half of
    /// them. Where the player's own click has already taken that long, nothing is added to it.
    /// </summary>
    private const ulong Until = 3500;
    /// <summary>On a slow PC every picture is full: then one thing is done in each third all the same, so that it comes to an end.</summary>
    private const int MostSkipped = 2;

    private readonly Queue<Turn> _seen = new(), _later = new();

    private ulong _begun;
    private int _skipped;

    /// <summary>Nothing waits any more.</summary>
    public bool IsIdle => _seen.Count + _later.Count == 0;

    private void Begins() => _begun = Time.GetTicksUsec();

    private readonly record struct Turn(Node Of, Action Does);

    /// <summary>It is done in one of the next pictures, unless whose it is has gone by then.</summary>
    /// <param name="isSeen">Somebody waits for it.</param>
    public void Take(Node of, Action does, bool isSeen = true) => (isSeen ? _seen : _later).Enqueue(new(of, does));

    /// <summary>What still waits of this one isn't done any more: it was asked for something else.</summary>
    public void Forget(Node of)
    {
        foreach (Queue<Turn> waiting in new[] { _seen, _later })
            for (int left = waiting.Count; left > 0; left--)
                if (waiting.Dequeue() is var turn && turn.Of != of) waiting.Enqueue(turn);
    }

    /// <summary>All that waits of this one at once: for a picture, and where the player can't wait.</summary>
    public void Finish(Node of)
    {
        List<Turn> its = [.. _seen.Concat(_later).Where(turn => turn.Of == of)];
        Forget(of);
        foreach (Turn turn in its) turn.Does();
    }

    public override void _Ready()
    {
        ProcessPriority = int.MaxValue;
        GetTree().ProcessFrame += Begins;
    }

    public override void _ExitTree() => GetTree().ProcessFrame -= Begins;

    public override void _Process(double delta)
    {
        if (IsIdle) return;
        bool isFull = Time.GetTicksUsec() - _begun >= Until;
        if (isFull && ++_skipped <= MostSkipped) return;
        _skipped = 0;
        do
        {
            if (!_seen.TryDequeue(out Turn next) && !_later.TryDequeue(out next)) return;
            if (IsInstanceValid(next.Of) && !next.Of.IsQueuedForDeletion()) next.Does();
        }
        while (Time.GetTicksUsec() - _begun < Until);
    }
}
