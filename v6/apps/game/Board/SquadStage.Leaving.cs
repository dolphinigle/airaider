using Godot;
using Misfits.Game.Battle;
using Misfits.Game.Kit.Pieces;

namespace Misfits.Game.Board;

/// <summary>They are sent (pictures quest-7-shout, quest-8-march), here in the quest's own window (D-1103 point 3713).</summary>
internal sealed partial class SquadStage
{
    // So long they cheer before anybody says a word and when nobody does; one goes so much after the other.
    private const double Before = .15, CheersAlone = .9, BetweenTwo = .16, RingsFade = .2;
    private const float Rim = 12;
    private Timeline? _leaving;

    /// <summary>All of them cheer, one shouts, and they walk out at the right, the foremost first.</summary>
    /// <param name="ground">How steps sound there. None: as on stone.</param>
    public void Leave(Shout? shout, string? ground, Action<Shout> hears, Action isGone)
    {
        Footprints prints = new(_kit, ground);
        AddChild(prints);
        MoveChild(prints, _people.GetIndex());
        Timeline time = _leaving = new();
        Actor[] squad = [.. _stand.Values.OrderByDescending(one => one.Home.X)];
        foreach (Actor one in squad) one.Take("celebrate");
        double goes = CheersAlone;
        if (shout is not null && _stand.TryGetValue(shout.By, out Actor? by)) goes = Says(time, by, shout, hears);
        time.Over(goes, RingsFade, share => _rings.Modulate = _numbers.Modulate = new(1, 1, 1, 1 - share));
        time.At(goes, () => _kit.Sound("send-off"));
        double last = goes;
        foreach ((int number, Actor one) in squad.Index())
        {
            float far = Size.X - one.Leftmost - one.Home.X;
            double begins = goes + number * BetweenTwo, ends = time.Goes(one, one.Home, new(far, 0), begins);
            time.Steps(one, far, begins, ends, step =>
            {
                prints.Tread(step, one.Position, one.Centimetre);
                if (number == 0) _kit.Sound(ground ?? "step-stone");
            });
            last = Math.Max(last, ends);
        }
        time.At(last, isGone);
        SetProcess(true);
    }

    public override void _Process(double delta)
    {
        if (_leaving is not { } time)
        {
            SetProcess(false);
            return;
        }
        foreach (Actor one in _stand.Values) one.Pass((float)delta);
        time.Pass(delta);
    }

    /// <returns>When it has been said.</returns>
    private double Says(Timeline time, Actor by, Shout shout, Action<Shout> hears)
    {
        string says = shout.Line.Says;
        SpeechBubble? bubble = null;
        double stays = SpeechBubble.Stays(says);
        time.At(Before, () =>
        {
            AddChild(bubble = new(says));
            bubble.Stand(by.Above, new Rect2(Vector2.Zero, Size).Grow(-Rim));
            by.IsSpeaking = true;
            hears(shout);
        });
        time.Over(Before, stays, share =>
        {
            bubble!.Live(share * stays);
            if (share >= 1) bubble.QueueFree();
        });
        time.At(Before + SpeechBubble.Grows + SpeechBubble.WritesFor(says), () => by.IsSpeaking = false);
        return Before + stays;
    }
}
