using Godot;
using Misfits.Game.Kit;

namespace Misfits.Game.Screens.Start;

/// <summary>The points still to spend, as coins in a box: what is bought flies out of it, what is given back flies in.</summary>
internal sealed partial class CoinTray : Control
{
    private const float Edge = 18, Coin = 46, SmallCoin = 30;
    private const int Many = 60, MostFlying = 9;
    private int? _points;

    public CoinTray() => (MouseFilter, TextureFilter) = (MouseFilterEnum.Ignore, TextureFilterEnum.LinearWithMipmaps);

    /// <param name="over">Where the coins fly: over everything.</param>
    public void Show(int points, Control over)
    {
        int moved = _points is { } before ? points - before : 0;
        _points = points;
        QueueRedraw();
        Vector2 pointer = over.GetLocalMousePosition(), own = Position + Size / 2;
        for (int i = 0; i < Math.Min(MostFlying, Math.Abs(moved)); i++) Fly(over, moved < 0 ? own : pointer, moved < 0 ? pointer : own, i);
    }

    public override void _Draw()
    {
        Framed.Plate(this, new(Vector2.Zero, Size), new(.48f, .29f, .13f), Colours.Ink);
        if (_points is not > 0) return;
        bool isMany = _points > Many;
        float coin = isMany ? SmallCoin : Coin, wide = Size.X - 2 * Edge - coin, high = Size.Y - 2 * Edge - coin;
        int inARow = (int)(wide / (isMany ? 15.5f : 31)) + 1, rows = (_points.Value + inARow - 1) / inARow;
        float down = Math.Min(isMany ? 17 : 32, rows > 1 ? high / (rows - 1) : 0);
        for (int i = 0; i < _points; i++) DrawTextureRect(Printed.Of("coin"), new(Edge + i % inARow * wide / (inARow - 1), Edge + i / inARow * down, coin, coin), false);
    }

    private static void Fly(Control over, Vector2 from, Vector2 to, int which)
    {
        Vector2 Beside() => new(Random.Shared.Next(-30, 30), Random.Shared.Next(-30, 30));
        TextureRect coin = new() { Texture = Printed.Of("coin"), ExpandMode = TextureRect.ExpandModeEnum.IgnoreSize, Size = new(38, 38), Position = from + Beside(), MouseFilter = MouseFilterEnum.Ignore, TextureFilter = TextureFilterEnum.LinearWithMipmaps };
        over.AddChild(coin);
        double half = .21 + which * .022;
        Vector2 top = new((from.X + to.X) / 2, Math.Min(from.Y, to.Y) - 60);
        Tween flies = coin.CreateTween();
        flies.TweenProperty(coin, "position", top + Beside(), half).SetEase(Tween.EaseType.Out).SetTrans(Tween.TransitionType.Sine);
        flies.TweenProperty(coin, "position", to, half).SetEase(Tween.EaseType.In).SetTrans(Tween.TransitionType.Sine);
        flies.TweenCallback(Callable.From(coin.QueueFree));
    }
}
