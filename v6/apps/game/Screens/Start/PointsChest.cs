using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;

namespace Misfits.Game.Screens.Start;

/// <summary>The points still to spend, as coins in the painted chest: what is bought flies out of it, what is given back flies in.</summary>
internal sealed class PointsChest
{
    private const int MostFlying = 9, Fillings = 4;
    /// <summary>From so many points on it is fuller. Over the last it is full, as the scene is painted.</summary>
    private static readonly int[] Fuller = [1, 5, 13, 27];
    private static readonly Vector2 Coins = new Vector2(738, 170) * PaintedPage.Unit;
    private readonly PictureBox[] _less;
    private readonly Words _points, _ofPoints;
    private readonly Control _flying = new() { MouseFilter = Control.MouseFilterEnum.Ignore };
    private int? _now;

    /// <param name="under">What lies on the scene, under everything else of the page.</param>
    public PointsChest(KitTools kit, Control under)
    {
        _less = [.. Enumerable.Range(0, Fillings).Select(at => On(new PictureBox(kit, "start/chest") { Part = new((float)at / Fillings, 0, 1f / Fillings, 1), Visible = false }, 500, 0, 480, 320))];
        On(new PaintedPiece("company/points-plaque"), 905, 16, 262, 150);
        _points = On(new Words("", TextSize.Key, Weight.Heavy) { IsSign = true, Align = HorizontalAlignment.Center }, 935, 36, 202, 66);
        _ofPoints = On(new Words(kit, Line.Of("start/points"), TextSize.Strong, Weight.Bold) { IsSign = true, Align = HorizontalAlignment.Center, GivesWay = true }, 935, 100, 202, 34);

        T On<T>(T what, float x, float y, float wide, float high) where T : Control
        {
            Rect2 at = PaintedPage.At(x, y, wide, high);
            (what.Position, what.Size) = (at.Position, at.Size);
            under.AddChild(what);
            return what;
        }
    }

    /// <summary>The coins on their way: it belongs over everything.</summary>
    public Control Flying => _flying;

    public void Show(int points)
    {
        int moved = _now is { } before ? points - before : 0, filling = Fuller.Count(from => points >= from);
        _now = points;
        for (int i = 0; i < _less.Length; i++) _less[i].Visible = i == filling;
        _points.Text = Numbers.Rounded(Amount.Of(points));
        _points.Ink = _ofPoints.Ink = points < 0 ? Colours.Bad : Colours.Ink;
        if (moved == 0) return;
        Vector2 pointer = _flying.GetLocalMousePosition();
        for (int i = 0; i < Math.Min(MostFlying, Math.Abs(moved)); i++) Fly(moved < 0 ? Coins : pointer, moved < 0 ? pointer : Coins, i);
    }

    private void Fly(Vector2 from, Vector2 to, int which)
    {
        static Vector2 Beside() => new(Random.Shared.Next(-34, 34), Random.Shared.Next(-34, 34));
        const float Side = 44;
        Vector2 half = new(Side / 2, Side / 2);
        TextureRect coin = new() { Texture = Printed.Of("coin"), ExpandMode = TextureRect.ExpandModeEnum.IgnoreSize, Size = 2 * half, Position = from - half + Beside(), MouseFilter = Control.MouseFilterEnum.Ignore, TextureFilter = CanvasItem.TextureFilterEnum.LinearWithMipmaps };
        _flying.AddChild(coin);
        double halfway = .21 + which * .022;
        Vector2 top = new Vector2((from.X + to.X) / 2, Math.Min(from.Y, to.Y) - 70) - half;
        Tween flies = coin.CreateTween();
        flies.TweenProperty(coin, "position", top + Beside(), halfway).SetEase(Tween.EaseType.Out).SetTrans(Tween.TransitionType.Sine);
        flies.TweenProperty(coin, "position", to - half, halfway).SetEase(Tween.EaseType.In).SetTrans(Tween.TransitionType.Sine);
        flies.TweenCallback(Callable.From(coin.QueueFree));
    }
}
