using Godot;
using Misfits.Game.Kit;
using Misfits.Game.People;
using Type = Misfits.Game.Kit.Type;

namespace Misfits.Game.Screens.Start;

/// <summary>What something costs of the points for one's own person: a gold coin and a number. What is given back is green and has a plus.</summary>
internal static class Prices
{
    private const float Coin = .95f, Gap = 3;

    /// <summary>"+3", "8".</summary>
    public static string Says(int price) => price < 0 ? $"+{-price}" : $"{price}";

    /// <summary>In the middle of its place.</summary>
    public static void Price(this Printing on, int price, Rect2 where)
    {
        string says = Says(price);
        float high = where.Size.Y, coin = high * Coin;
        int size = (int)(high * .82f);
        float wide = Type.Of(Weight.Heavy).GetStringSize(says, fontSize: size).X, from = where.Position.X + (where.Size.X - coin - Gap - wide) / 2;
        on.Picture(Printed.Of("coin"), new(from, where.Position.Y + (high - coin) / 2, coin, coin));
        on.Text(says, new(from + coin + Gap, where.Position.Y, wide + 2, high), size, price < 0 ? Colours.High : Colours.Ink);
    }
}
