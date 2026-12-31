namespace Misfits.Game.Fort;

/// <summary>Which places of the fort are built. Every roof, edge and end follows from it.</summary>
public sealed class Outline
{
    private readonly HashSet<Place> _built;

    public Outline(IEnumerable<Place> built)
    {
        _built = [.. built];
        First = _built.Min(place => place.Column);
        Last = _built.Max(place => place.Column);
        Storeys = [.. _built.Select(place => place.Storey).Distinct().OrderDescending()];
    }

    public int First { get; }
    public int Last { get; }
    /// <summary>From the top down.</summary>
    public IReadOnlyList<int> Storeys { get; }

    public bool Has(int column, int storey) => _built.Contains(new(column, storey));

    /// <summary>The highest storey of a column; -1 where nothing stands on the ground.</summary>
    public int Top(int column)
    {
        int top = -1;
        while (Has(column, top + 1)) top++;
        return top;
    }

    /// <summary>The columns that stand side by side at one height, each group under one roof.</summary>
    public IEnumerable<(int First, int Count, int Storey)> Tops()
    {
        for (int first = First; first <= Last;)
        {
            int storey = Top(first), last = first;
            if (storey >= 0)
            {
                while (last < Last && Top(last + 1) == storey) last++;
                yield return (first, last - first + 1, storey);
            }
            first = last + 1;
        }
    }

    /// <summary>A number from 0 to 1 that is always the same for the same place, so that a fort looks the same each time.</summary>
    public static float Chance(int column, int storey, int what)
    {
        unchecked
        {
            int mixed = (int)((long)column * 73856093) ^ (int)((long)storey * 19349663) ^ (int)((long)what * 83492791);
            mixed ^= (int)((uint)mixed >> 13);
            return (uint)mixed % 1000 / 1000f;
        }
    }

    /// <summary>
    /// The flights of stairs: in front of the wall between two rooms, one from each storey to the next, from the ground two if there is room. Never right above
    /// the one below, as long as there is another wall.
    /// </summary>
    public IEnumerable<(int Storey, int Wall)> Stairs()
    {
        HashSet<int> below = [];
        foreach (int storey in Storeys.Where(storey => Storeys.Contains(storey + 1)).Order())
        {
            List<int> walls = [.. Enumerable.Range(First + 1, Last - First).Where(wall => new[] { wall - 1, wall }.All(column => Has(column, storey) && Has(column, storey + 1)))];
            if (walls.Exists(wall => !below.Contains(wall))) walls.RemoveAll(below.Contains);
            below = [];
            if (walls.Count == 0) continue;
            int first = walls[(int)(Chance(walls.Count, storey, 21) * walls.Count)];
            below.Add(first);
            // From the ground up everybody passes.
            if (storey == 0 && walls.Exists(wall => Math.Abs(wall - first) > 1)) below.Add(walls.Find(wall => Math.Abs(wall - first) > 1));
            foreach (int wall in below) yield return (storey, wall);
        }
    }
}
