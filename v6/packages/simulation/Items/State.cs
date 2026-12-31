using Misfits.Core;
using Misfits.Units;

namespace Misfits.Items;

/// <summary>An item as it lies in the inventory: all that are the same lie together.</summary>
/// <param name="Star">None, where the kind has none.</param>
/// <param name="Skill">Only of one for a single skill.</param>
public readonly record struct Item(Key<ItemKind> Kind, Star? Star = null, Key<Skill>? Skill = null) : IComparable<Item>
{
    public int CompareTo(Item other) => (Kind, Star, Skill).CompareTo((other.Kind, other.Star, other.Skill));
}

/// <param name="Held">None are left, and the row stays: that there was one is known for good.</param>
/// <param name="Gained">All there ever were.</param>
internal sealed record Pile(int Held, int Gained)
{
    public static readonly Pile None = new(0, 0);
}

/// <param name="Uses">It numbers the dice, so the same item used after a save was loaded does the same.</param>
/// <param name="HadFirstGift">The one that comes with the inventory came.</param>
internal sealed record ItemCounts(int Uses, bool HadFirstGift);

internal static class ItemState
{
    public static readonly TablePen<Item, Pile> Piles = new("items", 1);
    public static readonly Pen<ItemCounts> Counts = new("item-counts", 1, new(0, false));
}
