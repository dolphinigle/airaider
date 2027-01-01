using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.People.Items;

/// <summary>Which woodcut an item has, and the colours of how rare it is.</summary>
internal static class ItemLook
{
    private const int Mythic = 11, Rarest = 13;

    private static readonly Dictionary<string, string> Files = new()
    {
        ["add-craft-skill"] = "add-a-craft-skill",
        ["add-fighting-skill"] = "add-a-fighting-skill",
        ["attribute-trade"] = "trade-attributes",
        ["book-of-any-skill"] = "skill-training",
        ["book-of-random-skill"] = "random-skill-training",
        ["book-of-skill"] = "training-for-one-skill",
        ["forget-skill"] = "remove-a-skill",
        ["raise-any-skill"] = "raise-a-random-skill",
        ["raise-main-skill"] = "raise-the-best-skill",
        ["raise-skill"] = "raise-a-star",
        ["risky-star"] = "risky-star-raise",
    };

    /// <summary>Each star has a drawing of its own.</summary>
    public static string SignOf(ItemView item) => SignOf(item.Kind, item.Star);

    public static string SignOf(string kind, Star? stars)
    {
        string name = Files.GetValueOrDefault(kind, kind);
        return stars is { } star ? $"items/{name}-{star.Whole}{(star.IsHalf ? "-5" : "")}" : "prizes-and-items/" + name;
    }

    /// <summary>The colour of its rarity. What is a little rarer is stitched with the colour of the next.</summary>
    public static void Frame(CanvasItem on, Rect2 box, Color ground, int rarity)
    {
        Framed.Card(on, box, ground, ColourOf(rarity));
        if (rarity % 2 == 0) Framed.Stitched(on, box, Colors.Transparent, ColourOf(rarity + 1));
    }

    /// <summary>A relic is as rare as its stars say: the rarities of items go the same way.</summary>
    public static int RarityOf(Star star) => star.Halves - Star.Lowest.Halves + 1;

    public static Color ColourOf(int rarity) => rarity switch { < Mythic => Colours.Rarity((rarity + 1) / 2), < Rarest => Colours.Mythic, _ => Colours.Ink };
}

/// <summary>A pile of the same item: its picture, its stars, whose skill it is for, and how many there are.</summary>
internal sealed partial class ItemTile : Pressable
{
    public static readonly Vector2 Whole = new(94, 112);
    private readonly ItemView _item;

    public ItemTile(KitTools kit, ItemView item, Action picks) : base(kit, picks)
    {
        (_item, CustomMinimumSize, Size) = (item, Whole, Whole);
        Tip = new(item.Name, item.Does);
        AddChild(Picture(kit, item, new(12, 8, 70, 70)));
    }

    public bool IsPicked { get; set { field = value; QueueRedraw(); } }

    /// <summary>Its woodcut, with the sign of its skill in the corner.</summary>
    public static Control Picture(KitTools kit, ItemView item, Rect2 where)
    {
        Icon picture = new(kit, ItemLook.SignOf(item), null) { CustomMinimumSize = Vector2.Zero, Position = where.Position, Size = where.Size, MouseFilter = MouseFilterEnum.Ignore };
        if (item.Skill is { } skill) picture.AddChild(new SkillBadge(kit, Signs.Of(skill), where.Size.X * .46f) { Position = where.Size * .6f });
        return picture;
    }

    public override void _Draw()
    {
        Rect2 box = new(Vector2.Zero, Size);
        if (IsPicked) Framed.Card(this, box.Grow(4), Colours.Ink, Colours.Ink);
        ItemLook.Frame(this, box, IsPicked || State is PressState.Under or PressState.Pressed ? Colours.PickedCard : Colours.Card, _item.Rarity);
        if (_item.Star is { } star)
        {
            float size = Math.Min(17, (Size.X - 20) / Stars.Wide(star, 1));
            Stars.Draw(this, new((Size.X - Stars.Wide(star, size)) / 2, Size.Y - 18 - size / 2), size, star);
        }
        DrawFocus(box.Grow(-5));
    }

    public override void _Ready()
    {
        if (_item.HowMany < 2) return;
        Printing over = new();
        AddChild(over);
        over.Disc($"{_item.HowMany}", new(Size.X - 13, 13), 15);
    }

    private sealed partial class SkillBadge : Control
    {
        public SkillBadge(KitTools kit, string sign, float side)
        {
            (Size, MouseFilter) = (new(side, side), MouseFilterEnum.Ignore);
            AddChild(new Icon(kit, sign, null) { CustomMinimumSize = Vector2.Zero, Position = new(side * .14f, side * .14f), Size = new(side * .72f, side * .72f), MouseFilter = MouseFilterEnum.Ignore });
        }

        public override void _Draw() => Framed.Disc(this, Size / 2, Size.X / 2, Colours.Card, Colours.Ink);
    }
}

/// <summary>A line of the shelves. Its tiles are made when it first comes into sight.</summary>
internal sealed partial class ShelfLine(KitTools kit, ItemView[] items, Action<ItemView> picks) : Control
{
    public const float Gap = 6;
    private readonly List<ItemTile> _tiles = [];

    public ItemView? Picked
    {
        get;
        set
        {
            field = value;
            Mark();
        }
    }

    public override void _EnterTree()
    {
        if (_tiles.Count > 0) return;
        MouseFilter = MouseFilterEnum.Pass;
        foreach ((int at, ItemView item) in items.Index())
        {
            ItemTile tile = new(kit, item, () => picks(item)) { Position = new(4 + at * (ItemTile.Whole.X + Gap), 4) };
            _tiles.Add(tile);
            AddChild(tile);
        }
        Mark();
    }

    private void Mark()
    {
        foreach ((int at, ItemTile tile) in _tiles.Index()) tile.IsPicked = items[at] == Picked;
    }
}
