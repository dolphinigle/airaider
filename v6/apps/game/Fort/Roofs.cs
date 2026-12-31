namespace Misfits.Game.Fort;

/// <summary>One roof on the fort.</summary>
/// <param name="Name">Its piece: "slope-2b".</param>
/// <param name="LeansLeft">It leans on a taller part to its left.</param>
/// <param name="IsFlipped">Drawn to lean to the left, it leans to the right.</param>
public sealed record Roof(string Name, int First, int Count, int Storey, bool LeansLeft, bool LeansRight, bool IsFlipped)
{
    public bool IsCrown => Name.StartsWith("crown", StringComparison.Ordinal);
}

/// <summary>Which roof lies where: a crown on what stands free, a slope where one side leans on a taller part, a vale between two.</summary>
public static class Roofs
{
    private const int Widest = 5;

    public static IReadOnlyList<Roof> Of(Outline outline, FortPieces pieces)
    {
        List<Roof> roofs = [];
        foreach ((int first, int count, int storey) in outline.Tops())
        {
            bool leansLeft = outline.Top(first - 1) > storey, leansRight = outline.Top(first + count) > storey;
            // The drawn roofs are at most five rooms wide; a wider part gets several side by side.
            for (int at = 0; at < count; at += Widest)
            {
                int wide = Math.Min(Widest, count - at);
                bool left = leansLeft && at == 0, right = leansRight && at + wide == count;
                string kind = left && right ? "vale" : left || right ? "slope" : "crown";
                if (!pieces.Has($"{kind}-{wide}")) kind = "crown";
                roofs.Add(new($"{kind}-{wide}", first + at, wide, storey, left, right, kind == "slope" && right));
            }
        }
        return Varied(roofs, pieces);
    }

    // Two designs of every roof: by its place, and never the same one twice while the other is free.
    private static List<Roof> Varied(List<Roof> roofs, FortPieces pieces)
    {
        Dictionary<string, int[]> used = [];
        List<Roof> varied = [];
        foreach (Roof roof in roofs.OrderBy(roof => roof.First))
        {
            if (!pieces.Has(roof.Name + "b"))
            {
                varied.Add(roof);
                continue;
            }
            int[] times = used.TryGetValue(roof.Name, out int[]? known) ? known : used[roof.Name] = [0, 0];
            int design = Math.Abs(roof.First + roof.Storey + roof.Count) % 2;
            if (times[design] > times[1 - design]) design = 1 - design;
            times[design]++;
            varied.Add(design == 1 ? roof with { Name = roof.Name + "b" } : roof);
        }
        return varied;
    }
}
