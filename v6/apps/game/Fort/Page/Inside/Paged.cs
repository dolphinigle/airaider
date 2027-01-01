using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Inside;

/// <summary>Cards of one size that fill a place; more than fit have pages, turned under them.</summary>
internal static class Paged
{
    private const float Gap = 10, Foot = 56, Sign = 48;

    /// <summary>How many have room there without pages.</summary>
    public static int Holds(Vector2 where, Vector2 each) => Math.Max(1, (int)((where.X + Gap) / (each.X + Gap))) * (int)((where.Y + Gap) / (each.Y + Gap));

    /// <summary>How high cards are that may stretch: as high as there is room for, when as many of them are seen as can be.</summary>
    public static float HighOf(int count, float wide, float least, float most, Vector2 where)
    {
        float left = where.Y - (Holds(where, new(wide, least)) < count ? Foot : 0);
        int inARow = Holds(new(where.X, least), new(wide, least)), rows = Math.Min((int)((left + Gap) / (least + Gap)), (count + inARow - 1) / inARow);
        return rows < 1 ? least : Math.Min(most, (left + Gap) / rows - Gap);
    }

    /// <param name="first">The first that is seen.</param>
    /// <param name="make">The card of one of them.</param>
    public static void Lay(KitTools kit, Control on, int count, Vector2 each, Rect2 where, int first, Action<int> turns, Func<int, Control> make)
    {
        if (count == 0) return;
        int inARow = Math.Max(1, (int)((where.Size.X + Gap) / (each.X + Gap)));
        bool isPaged = count > Rows(where.Size.Y) * inARow;
        int seen = Rows(where.Size.Y - (isPaged ? Foot : 0)) * inARow, pages = (count + seen - 1) / seen, page = Math.Min(first / seen, pages - 1);
        float between = inARow == 1 ? 0 : (where.Size.X - inARow * each.X) / (inARow - 1);
        for (int at = page * seen; at < Math.Min(count, (page + 1) * seen); at++)
        {
            int place = at - page * seen;
            Put(make(at), new(where.Position + new Vector2(place % inARow * (each.X + between), place / inARow * (each.Y + Gap)), each));
        }
        if (!isPaged) return;
        float middle = where.GetCenter().X, y = where.End.Y - Sign;
        Put(new SignButton(kit, "arrow", Line.Of("kit/before"), () => turns((page + pages - 1) % pages * seen), Sign), new(middle - 100, y, Sign, Sign));
        Put(new Words(kit, Line.Of("fort-page/inside/of", ("has", Amount.Of(page + 1)), ("of", Amount.Of(pages))), TextSize.Plain, Weight.Bold) { Align = HorizontalAlignment.Center }, new(middle - 50, y, 100, Sign));
        Put(new SignButton(kit, "arrow", Line.Of("kit/next"), () => turns((page + 1) % pages * seen), Sign) { IsMirrored = true }, new(middle + 52, y, Sign, Sign));

        int Rows(float high) => Math.Max(1, (int)((high + Gap) / (each.Y + Gap)));
        void Put(Control part, Rect2 at)
        {
            on.AddChild(part);
            (part.Position, part.Size) = (at.Position, at.Size);
        }
    }
}

/// <summary>Relics side by side.</summary>
internal static class RelicGrid
{
    public static void Lay(KitTools kit, Control on, Seq<RelicCardView> relics, Rect2 where, int first, Action<int> turns, Action<RelicCardView> does) =>
        Paged.Lay(kit, on, relics.Count, RelicPiece.Whole, where, first, turns, at => new RelicPiece(kit, relics[at], () => does(relics[at])));
}
