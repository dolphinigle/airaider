namespace Misfits.Game.Pictures;

/// <summary>How much memory pictures may take, in bytes.</summary>
/// <param name="Open">All open pictures together.</param>
/// <param name="Opening">Those opened but not yet handed to the graphics card.</param>
/// <param name="Frame">What is handed to the graphics card in one frame.</param>
public readonly record struct PictureLimits(long Open, long Opening, long Frame)
{
    private const long Megabyte = 1_000_000;

    /// <summary>For a computer whose graphics are built into the processor, with 8 GB for everything.</summary>
    public static readonly PictureLimits Weak = new(1_300 * Megabyte, 100 * Megabyte, 8 * Megabyte);

    public static readonly PictureLimits Usual = new(2_500 * Megabyte, 200 * Megabyte, 8 * Megabyte);
}
