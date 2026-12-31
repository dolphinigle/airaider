namespace Misfits.Game.Pictures;

/// <summary>A picture as it lies open: whole, or shrunk to a half, a quarter or an eighth each way.</summary>
/// <param name="Shrink">1, 2, 4 or 8.</param>
public readonly record struct Copy(string Key, int Shrink)
{
    public const int Smallest = 8;

    /// <summary>What a picture of this size takes, in the graphics card's memory.</summary>
    public static long Bytes(int width, int height, int shrink) => 4L * ((width + shrink - 1) / shrink) * ((height + shrink - 1) / shrink);

    /// <summary>
    /// The smallest copy that is still as large as it is drawn. The card reads four neighbouring points for each one it draws, so a copy
    /// more than twice as large would flicker, and only take room.
    /// </summary>
    /// <param name="drawn">1 = point for point, 0.5 = half as wide and high.</param>
    public static int ShrinkFor(float drawn)
    {
        var shrink = 1;
        while (shrink < Smallest && drawn * shrink * 2 <= 1)
            shrink *= 2;
        return shrink;
    }
}
