using Godot;
using Misfits.Game.Pictures;

namespace Misfits.Game.Fort;

/// <param name="Look">Whose drawings: "orc-man/cooking-2".</param>
/// <param name="Pose">Which of the sheet: "work", "leisure", "rest" ...</param>
public sealed record FigureView(string Look, string Pose);

/// <summary>One pose on somebody's sheet.</summary>
/// <param name="Box">Where on the finished sheet, in its own points.</param>
/// <param name="Feet">What of the box stands on the ground, as shares of it.</param>
/// <param name="PerCentimetre">How many points a centimetre of this person has.</param>
public sealed record Pose(string Key, Rect2 Box, Vector2 Feet, float PerCentimetre)
{
    /// <summary>What it needs to breathe.</summary>
    public required Frame Frame { get; init; }

    /// <summary>How large it is when a centimetre is this long.</summary>
    public Vector2 SizeAt(float centimetre) => Box.Size * centimetre / PerCentimetre;
}

/// <summary>Where the body is, in the points of the pose's box.</summary>
/// <param name="Held">What is in the hands: from end to end.</param>
public sealed record Frame(Vector2 Neck, Vector2 Chest, Vector2 Waist, IReadOnlyList<HeldThing> Held);

/// <param name="Stands">It stands on the ground, so it doesn't move with the hand.</param>
public sealed record HeldThing(Vector2 From, Vector2 To, Vector2 Grip, bool Stands);

/// <summary>Finds a pose by whose it is.</summary>
public sealed class Figures(Tables tables)
{
    // The enemies' sheets don't say it: they are drawn so much larger than people (E-0716).
    private const float OfEnemies = 2.06f;

    private sealed record Sheet(float? PxPerCm, Dictionary<string, Marks> Poses);
    private sealed record Marks(float[] Box, float Low, Dictionary<string, float[]> Points, Item[]? Items);
    private sealed record Item(float[]? Grip, float[]? Base, float[]? Tip, float[]? Rests);

    public Pose Of(FigureView person)
    {
        return OnSheet($"people/{DrawnAs(person.Look)}", person.Pose);
    }

    /// <param name="sheet">"people/orc-man/cooking-2", "enemies/bandits-rogue-boss-a".</param>
    public Pose OnSheet(string sheet, string pose)
    {
        Sheet drawn = tables.Read<Sheet>($"marks/{sheet}");
        Marks marks = drawn.Poses[pose];
        Rect2 box = new(marks.Box[0], marks.Box[1], marks.Box[2] - marks.Box[0], marks.Box[3] - marks.Box[1]);
        return new($"figures/{sheet}", box, new(.5f, marks.Low), drawn.PxPerCm ?? OfEnemies) { Frame = FrameOf(marks, box.Size) };
    }

    /// <summary>
    /// Whose figure it is. Some have no sheet of their own yet (E-0763): they borrow that of somebody of the same people and gender, with the same skill if
    /// there is one.
    /// </summary>
    public string DrawnAs(string look)
    {
        if (Has(look)) return look;
        string kind = look[..look.LastIndexOf('-')], group = look[..look.IndexOf('/')];
        return Enumerable.Range(1, 9).Select(number => $"{kind}-{number}").Append($"{group}/{(look.Contains("/thrall-") ? "thrall-" : "")}mining-1").First(Has);

        bool Has(string one) => tables.Find<Sheet>($"marks/people/{one}") is not null;
    }

    private static Frame FrameOf(Marks marks, Vector2 size)
    {
        // Nobody's body was found whole in every pose: 234 of 6,222 sheets lack a neck somewhere. What is missing is guessed from what is nearest.
        Vector2 low = new(size.X / 2, marks.Low * size.Y);
        Vector2 neck = Point("neck") ?? (Point("shoulderL") is { } left && Point("shoulderR") is { } right ? (left + right) / 2 : Point("head")?.Lerp(low, .1f) ?? Point("crown")?.Lerp(low, .2f) ?? new(low.X, size.Y * .22f));
        Vector2 ground = new(neck.X, low.Y);
        return new(neck, Point("chest") ?? neck.Lerp(ground, .14f), Point("waist") ?? neck.Lerp(ground, .32f),
            [.. (marks.Items ?? []).Where(item => item is { Grip: not null, Tip: not null }).Select(item => new HeldThing(At(item.Base ?? item.Grip!), At(item.Tip!), At(item.Grip!), item.Rests is not null))]);

        Vector2? Point(string name) => marks.Points.TryGetValue(name, out float[]? at) ? At(at) : null;
        Vector2 At(float[] share) => new Vector2(share[0], share[1]) * size;
    }
}
