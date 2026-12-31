using Misfits.Core;
using Misfits.Fort;
using Misfits.Views;

namespace Misfits.Game.Fort;

/// <summary>
/// The shape of the fort. Every roof, edge and end follows from it. A place is open floor; it has walls once something is built there or something lies on
/// top of it, and under the ground always. A roof lies only on what is built.
/// </summary>
public sealed class Outline
{
    private readonly HashSet<Spot> _open, _built;

    /// <param name="open">All places, built or not.</param>
    public Outline(IEnumerable<Spot> open, IEnumerable<Spot> built)
    {
        (_open, _built) = ([.. open], [.. built]);
        First = _open.Min(place => place.Column);
        Last = _open.Max(place => place.Column);
        Storeys = [.. _open.Select(place => place.Floor).Distinct().OrderDescending()];
    }

    public Outline(Seq<RoomView> rooms) : this(rooms.Select(room => room.Where), rooms.Where(room => room.Building is not null).Select(room => room.Where)) { }

    public int First { get; }
    public int Last { get; }
    /// <summary>From the top down.</summary>
    public IReadOnlyList<int> Storeys { get; }

    public bool HasFloor(int column, int storey) => _open.Contains(new(column, storey));
    public bool HasRoom(int column, int storey) => _built.Contains(new(column, storey));

    /// <summary>It stands between walls.</summary>
    public bool HasWalls(int column, int storey) => HasFloor(column, storey) && (storey < 0 || HasRoom(column, storey) || HasFloor(column, storey + 1));

    /// <summary>The highest storey with walls in a column; -1 where nothing stands on the ground.</summary>
    public int Top(int column)
    {
        int top = -1;
        while (HasWalls(column, top + 1)) top++;
        return top;
    }

    /// <summary>The columns that stand side by side at one height, each group under one roof.</summary>
    public IEnumerable<(int First, int Count, int Storey)> Tops()
    {
        for (int first = First; first <= Last;)
        {
            int storey = Top(first), last = first;
            if (IsRoofed(first))
            {
                while (last < Last && Top(last + 1) == storey && IsRoofed(last + 1)) last++;
                yield return (first, last - first + 1, storey);
            }
            first = last + 1;
        }

        bool IsRoofed(int column) => Top(column) >= 0 && HasRoom(column, Top(column));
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
}
