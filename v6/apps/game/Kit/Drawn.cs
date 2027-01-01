using System.Text.Json;
using Godot;

namespace Misfits.Game.Kit;

/// <summary>
/// A piece drawn in black and white (Kit/drawn). The game prints it: the ground in one colour, the lines in another. Its corners keep their shape, the
/// plain sides between them are stretched, so one drawing serves every state and every length.
/// </summary>
public sealed class Drawn
{
    private sealed record Measures(int Width, int Height, int CornerX, int CornerY);

    private const string Folder = "res://Kit/drawn/";
    private static readonly Dictionary<string, Drawn> Made = [];
    private static readonly Dictionary<string, Measures> Sizes = JsonSerializer.Deserialize<Dictionary<string, Measures>>(Godot.FileAccess.GetFileAsString(Folder + "pieces.json"), JsonSerializerOptions.Web)!;
    private readonly Texture2D _ground, _lines;
    private readonly Vector2 _size, _corner;

    private Drawn(Texture2D ground, Texture2D lines, Vector2 corner) => (_ground, _lines, _size, _corner) = (ground, lines, ground.GetSize(), corner);

    public static Drawn Of(string name) => Made.TryGetValue(name, out Drawn? made) ? made : Made[name] = Read(name);

    /// <summary>Prints them all beside the game, before the first is asked for: one alone would cost a frame.</summary>
    public static async Task ReadAll()
    {
        string[] names = [.. Sizes.Keys];
        Drawn[] all = await Task.WhenAll(names.Select(name => Beside.Make(() => Read(name))));
        foreach ((string name, Drawn drawn) in names.Zip(all)) Made.TryAdd(name, drawn);
    }

    /// <summary>How wide it is when it is this high and nothing is stretched.</summary>
    public float WidthAt(float height) => _size.X * height / _size.Y;

    /// <param name="height">How high the whole piece would be at this thickness of its lines; a box that is higher gets longer sides, not thicker lines.</param>
    public void Print(CanvasItem on, Rect2 box, Print print, float? height = null) => Print(on.GetCanvasItem(), box, print, height);

    internal void Print(Rid on, Rect2 box, Print print, float? height = null)
    {
        float scale = (height ?? box.Size.Y) / _size.Y;
        Vector2 shrunk = new(Math.Min(_corner.X * scale, box.Size.X / 2), Math.Min(_corner.Y * scale, box.Size.Y / 2));
        // A box as high as the piece needs no cut across, so nothing is stretched downwards.
        bool isWhole = Math.Abs(scale * _size.Y - box.Size.Y) < .5f;
        Span<float> fromX = [0, _corner.X, _size.X - _corner.X, _size.X], toX = [0, shrunk.X, box.Size.X - shrunk.X, box.Size.X];
        Span<float> fromY = isWhole ? [0, _size.Y] : [0, _corner.Y, _size.Y - _corner.Y, _size.Y], toY = isWhole ? [0, box.Size.Y] : [0, shrunk.Y, box.Size.Y - shrunk.Y, box.Size.Y];
        foreach ((Texture2D layer, Color colour) in new[] { (_ground, print.Ground), (_lines, print.Line) })
            for (int y = 0; y < fromY.Length - 1; y++)
                for (int x = 0; x < fromX.Length - 1; x++)
                {
                    if (colour.A == 0 || toX[x + 1] - toX[x] < .1f || toY[y + 1] - toY[y] < .1f) continue;
                    layer.DrawRectRegion(on, Between(box.Position, toX, toY, x, y), Between(Vector2.Zero, fromX, fromY, x, y), colour);
                }
    }

    /// <summary>A sign: its ink alone, as large as fits, in the middle.</summary>
    public void Stamp(CanvasItem on, Rect2 box, Color ink)
    {
        Vector2 size = _size * Math.Min(box.Size.X / _size.X, box.Size.Y / _size.Y);
        on.DrawTextureRect(_lines, new(box.Position + (box.Size - size) / 2, size), false, ink);
    }

    private static Rect2 Between(Vector2 at, ReadOnlySpan<float> xs, ReadOnlySpan<float> ys, int x, int y) => new(at + new Vector2(xs[x], ys[y]), xs[x + 1] - xs[x], ys[y + 1] - ys[y]);

    private static Drawn Read(string name)
    {
        Measures measures = Sizes[name];
        using Image drawn = GD.Load<Image>($"{Folder}{name}.webp");
        drawn.Convert(Image.Format.Rgba8);
        byte[] pixels = drawn.GetData(), ground = new byte[pixels.Length], lines = new byte[pixels.Length];
        for (int at = 0; at < pixels.Length; at += 4)
        {
            (byte grey, byte alpha) = (pixels[at], pixels[at + 3]);
            ground.AsSpan(at, 3).Fill(255);
            lines.AsSpan(at, 3).Fill(255);
            (ground[at + 3], lines[at + 3]) = (alpha, (byte)(alpha * (255 - grey) / 255));
        }
        return new(Layer(drawn.GetSize(), ground), Layer(drawn.GetSize(), lines), new(measures.CornerX, measures.CornerY));
    }

    // Drawn for a 4K screen and mostly shown far smaller: without its smaller copies a thin line would break up.
    private static ImageTexture Layer(Vector2I size, byte[] pixels)
    {
        Image image = Image.CreateFromData(size.X, size.Y, false, Image.Format.Rgba8, pixels);
        image.GenerateMipmaps();
        return ImageTexture.CreateFromImage(image);
    }
}
