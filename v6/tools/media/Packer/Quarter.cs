using SkiaSharp;

namespace Misfits.Packer;

/// <summary>The small copy of a picture: a quarter as wide and high, for when many are on the screen at once.</summary>
public static class Quarter
{
    private static readonly SKSamplingOptions Smooth = new(SKFilterMode.Linear, SKMipmapMode.Linear);

    public static byte[] Of(byte[] webp)
    {
        using var full = SKBitmap.Decode(webp);
        using var small = full.Resize(full.Info.WithSize((full.Width + 3) / 4, (full.Height + 3) / 4), Smooth);
        using var file = small.Encode(SKEncodedImageFormat.Webp, 95);
        return file.ToArray();
    }
}
