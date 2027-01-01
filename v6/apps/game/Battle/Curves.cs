namespace Misfits.Game.Battle;

/// <summary>
/// How everything on a quest's stage moves: nothing goes at one even speed (D-1103 point 4350). All of it is tuned here. Each takes how much of the time is gone,
/// 0 to 1, and gives how much of the way.
/// </summary>
internal static class Curves
{
    /// <summary>It comes to rest: fast at first, and it brakes.</summary>
    public static float Lands(float share) => 1 - MathF.Pow(1 - share, 3);

    /// <summary>It comes to rest a hair beyond its place, and springs back.</summary>
    public static float Springs(float share) => 1 + 2.4f * MathF.Pow(share - 1, 3) + 1.4f * MathF.Pow(share - 1, 2);

    /// <summary>It leaves: slowly at first, and then it is gone.</summary>
    public static float Leaves(float share) => share * share * share;

    /// <summary>A number counts up, and brakes on the last few.</summary>
    public static float Counts(float share) => 1 - MathF.Pow(1 - share, 4);

    /// <summary>Somebody walks: up to speed, on evenly, and braking in the last steps.</summary>
    /// <param name="starts">So much of the time they need to be as fast as they go. 0: they come from outside and are.</param>
    /// <param name="brakes">0: they don't stop where one sees it.</param>
    public static float Walks(float share, float starts, float brakes)
    {
        float gone = share < starts ? share * share / (2 * starts) : share <= 1 - brakes ? share - starts / 2 : OfFullSpeed(starts, brakes) - (1 - share) * (1 - share) / (2 * brakes);
        return gone / OfFullSpeed(starts, brakes);
    }

    /// <summary>How far they come in that time, as a share of how far they would at full speed.</summary>
    public static float OfFullSpeed(float starts, float brakes) => 1 - (starts + brakes) / 2;
}
