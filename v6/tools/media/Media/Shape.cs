using System.Buffers.Binary;

namespace Misfits.Media;

/// <summary>Reads how large a WebP picture is from its first bytes, without opening it.</summary>
public static class Shape
{
    public const int BytesNeeded = 30;

    public static (int Width, int Height) Of(ReadOnlySpan<byte> file)
    {
        if (file.Length < BytesNeeded || !file[..4].SequenceEqual("RIFF"u8) || !file[8..12].SequenceEqual("WEBP"u8))
            return (0, 0);
        var body = file[20..];
        return file[12..16] switch
        {
            [(byte)'V', (byte)'P', (byte)'8', (byte)'X'] => (1 + Three(body[4..]), 1 + Three(body[7..])),
            [(byte)'V', (byte)'P', (byte)'8', (byte)'L'] => Lossless(BinaryPrimitives.ReadUInt32LittleEndian(body[1..])),
            _ => (BinaryPrimitives.ReadUInt16LittleEndian(body[6..]) & 0x3FFF, BinaryPrimitives.ReadUInt16LittleEndian(body[8..]) & 0x3FFF),
        };
    }

    private static int Three(ReadOnlySpan<byte> at) => at[0] | at[1] << 8 | at[2] << 16;

    private static (int, int) Lossless(uint bits) => ((int)(bits & 0x3FFF) + 1, (int)(bits >> 14 & 0x3FFF) + 1);
}
