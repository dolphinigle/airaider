using Misfits.Core;
using Misfits.Fort;
using Misfits.Views;

namespace Misfits.Game.Fort;

/// <summary>
/// The shape of the fort. Every roof, edge and end follows from it. An opened place has its walls and its roof from the first day, also while only
/// scaffolding stands in it (point 4770): what is built there later changes only the inside.
/// </summary>
public sealed class Outline
{
    private readonly HashSet<Spot> _open;

    /// <param name="open">All places, built or not.</param>
    public Outline(IEnumerable<Spot> open)
    {
        _open = [.. open];
        First = _open.Min(place => place.Column);
        Last = _open.Max(place => place.Column);
        Storeys = [.. _open.Select(place => place.Floor).Distinct().OrderDescending()];
    }

    public Outline(Seq<RoomView> rooms) : this(rooms.Select(room => room.Where)) { }

    public int First { get; }
    public int Last { get; }
    /// <summary>From the top down.</summary>
    public IReadOnlyList<int> Storeys { get; }

    public bool HasFloor(int column, int storey) => _open.Contains(new(column, storey));

    /// <summary>The highest storey of a column; -1 where nothing stands on the ground.</summary>
    public int Top(int column)
    {
        int top = -1;
        while (HasFloor(column, top + 1)) top++;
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
}
