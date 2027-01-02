using Misfits.Game.Battle;
using Misfits.Quests;

namespace Misfits.Game.Playback.Checks;

/// <summary>What whoever tries it does: they get ready, and each of the three blows is a stroke of theirs, a word or a step (<see cref="CheckBeats"/>).</summary>
internal static class CheckActing
{
    private const double Draws = .24, Footfall = .3;

    /// <param name="flight">So long before a blow lands what they shoot leaves their hand.</param>
    public static void Lay(Timeline time, double begins, Actor by, CurioPose pose, double flight = 0)
    {
        double[] hits = [.. CheckBeats.Hits.Select(hit => begins + hit)];
        switch (pose)
        {
            case CurioPose.Attack:
                time.At(begins, () => by.Take("windup"));
                foreach (double hit in hits) time.At(hit - flight, () => by.Take("attack"));
                foreach (double hit in hits[..^1]) time.At(hit + Draws, () => by.Take("windup"));
                break;
            case CurioPose.Talk or CurioPose.Angry:
                time.At(begins, () => by.Take(pose == CurioPose.Talk ? "talk" : "angry"));
                time.At(hits[0] - .1, () => by.IsSpeaking = true);
                time.At(hits[^1] + .3, () => by.IsSpeaking = false);
                break;
            case CurioPose.Walk:
                time.Over(begins, CheckBeats.Last, share => by.Walk((float)(share * CheckBeats.Last / Footfall)));
                break;
            default:
                // Their own work, as fast as the blows come: the other drawing is seen as each of them lands.
                time.At(begins + CheckBeats.Falls, () =>
                {
                    by.Pace = (float)(by.Works.First / (CheckBeats.Hits[0] - CheckBeats.Falls));
                    by.Take("work");
                });
                for (int hit = 1; hit < hits.Length; hit++)
                {
                    double until = hits[hit] - hits[hit - 1];
                    time.At(hits[hit - 1], () => by.Pace = (float)(by.Works.Round / until));
                }
                time.At(hits[^1], () => by.Pace = .2f);
                time.At(begins + CheckBeats.All, () => by.Pace = 1);
                break;
        }
    }
}
