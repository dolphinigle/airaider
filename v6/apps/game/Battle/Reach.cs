using Godot;

namespace Misfits.Game.Battle;

/// <summary>Where a weapon is as it lands, and where somebody stands so that it lands on whom it strikes.</summary>
internal static class Reach
{
    // Centimetres.
    private const float Overlap = 10, Nearest = 88;
    private static readonly string[] Limbs = ["handR", "handL", "footR", "footL", "head"];

    /// <summary>To where they look.</summary>
    public static float Forward(Actor one) => one.LooksLeft ? -1 : 1;

    /// <summary>The end of the weapon as it lands. Whoever holds none strikes with what reaches farthest: a fist, a foot, the head.</summary>
    public static Vector2 Striking(Actor by, Vector2 stands)
    {
        if (by.Marks.Weapon("attack") is { } weapon) return by.From(stands, "attack", weapon.Held.Tip);
        Vector2[] limbs = [.. Limbs.Select(limb => by.Marks.Point("attack", limb)).OfType<Vector2>().Select(at => by.From(stands, "attack", at))];
        return limbs.Length == 0 ? stands : limbs.MaxBy(at => at.X * Forward(by));
    }

    /// <summary>Where on them it leaves, as they stand now: what is shot, thrown or cast.</summary>
    /// <param name="number">Which one, if there are several.</param>
    public static Vector2 LeavesFrom(Actor by, int number) =>
        by.Pose == "attack" && by.Marks.Poses["attack"].Leaves is { Length: > 0 } hands ? by.OnStage(by.Marks.In("attack", hands[number % hands.Length].At))
        : by.Marks.Weapon(by.Pose) is { } weapon ? by.OnStage(weapon.Held.Tip) : by.PointOf("handR");

    /// <summary>The nearest point to it that surely lies on them: what strikes may reach beyond them, or end before their cloak (D-1103 point 4350).</summary>
    public static Vector2 Inside(Actor one, Vector2 at)
    {
        Vector2 chest = one.PointOf("chest"), body = new(one.Wide * .2f, one.Tall * one.Centimetre);
        return new(Math.Clamp(at.X, chest.X - body.X, chest.X + body.X), Math.Clamp(at.Y, chest.Y - body.Y * .16f, chest.Y + body.Y * .4f));
    }

    /// <summary>Where they stand so that what strikes reaches whom it strikes.</summary>
    public static Vector2 Reaching(Actor by, Actor one)
    {
        Vector2 tip = by.Marks.Weapon("attack") is { } weapon ? weapon.Held.Tip : by.Marks.Point("attack", "handR") ?? by.Marks.Point("attack", "chest")!.Value;
        Vector2 reach = by.From(Vector2.Zero, "windup", tip + by.Marks.ShiftOf("windup"));
        float least = Nearest * by.Centimetre, far = Math.Max(least, Math.Abs(reach.X) - Overlap * by.Centimetre);
        return new(one.Home.X - Forward(by) * far, by.Home.Y);
    }
}
