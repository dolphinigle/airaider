using Godot;
using Misfits.Game.Battle;

namespace Misfits.Game.Board;

/// <summary>Somebody walks a straight way, as they do on a quest's stage.</summary>
internal static class Marching
{
    // So many centimetres in a second, and with one step.
    private const float Speed = 590, StepLong = 130, Starts = .18f;

    /// <param name="by">How they go from where they stand.</param>
    /// <param name="inTime">So long it takes. None: as long as they need.</param>
    /// <returns>When they are there.</returns>
    public static double Goes(this Timeline time, Actor who, Vector2 from, Vector2 by, double begins, double? inTime = null)
    {
        float far = by.Length() / who.Centimetre;
        double takes = inTime ?? far / (Speed * Curves.OfFullSpeed(Starts, 0));
        time.Over(begins, takes, share =>
        {
            float gone = Curves.Walks(share, Starts, 0);
            who.Position = from + by * gone;
            who.Walk(gone * far / StepLong);
        });
        return begins + takes;
    }

    /// <param name="step">What each of their steps does, by its number from 0.</param>
    public static void Steps(this Timeline time, Actor who, float far, double begins, double ends, Action<int> step)
    {
        double each = (ends - begins) * StepLong * who.Centimetre / far;
        for (int number = 0; begins + number * each < ends; number++)
        {
            int now = number;
            time.At(begins + number * each, () => step(now));
        }
    }
}
