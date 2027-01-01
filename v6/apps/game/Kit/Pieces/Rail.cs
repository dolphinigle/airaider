using Godot;

namespace Misfits.Game.Kit.Pieces;

/// <summary>The drawn bar at the right of whatever scrolls. It is gone while all of that is in sight.</summary>
public sealed partial class Rail : Control
{
    public const float Wide = 24;
    private const float LeastHandle = 60;
    private readonly Action<float> _moves;
    private float _place, _sight = 1, _whole = 1;
    private float? _heldAt;

    /// <param name="moves">Scroll to there, in pixels from the top.</param>
    public Rail(Action<float> moves) => (_moves, TextureFilter) = (moves, TextureFilterEnum.LinearWithMipmaps);

    /// <param name="place">How far it is scrolled.</param>
    /// <param name="sight">How much is in sight.</param>
    /// <param name="whole">How long all of it is.</param>
    public void Show(float place, float sight, float whole)
    {
        (_place, _sight, _whole) = (place, sight, whole);
        Visible = Farthest > 0;
        QueueRedraw();
    }

    public override void _GuiInput(InputEvent happened)
    {
        if (happened is InputEventMouseButton { ButtonIndex: MouseButton.Left } press) Hold(press);
        else if (happened is InputEventMouseMotion motion && _heldAt is { } held) _moves((motion.Position.Y - held) / (Size.Y - Handle) * Farthest);
    }

    public override void _Draw()
    {
        // The bar is drawn lying down: turned by a quarter it stands.
        DrawSetTransform(new(Size.X, 0), MathF.PI / 2);
        Drawn.Of("scroll-bar").Print(this, new(0, 0, Size.Y, Wide), Colours.Rest with { Ground = Colours.Sunk });
        Rect2 handle = new(HandleAt, 1, Handle, Wide - 2);
        Drawn.Of("scroll-handle").Print(this, handle, _heldAt is null ? Colours.Rest : Colours.Pressed);
        Drawn.Of("scroll-grip").Stamp(this, new Rect2(handle.GetCenter() - new Vector2(14, 6), 28, 12), Colours.Ink);
        DrawSetTransform(Vector2.Zero);
    }

    private float Farthest => Math.Max(0, _whole - _sight);
    private float Handle => Math.Max(LeastHandle, Size.Y * _sight / _whole);
    private float HandleAt => Farthest <= 0 ? 0 : _place / Farthest * (Size.Y - Handle);

    private void Hold(InputEventMouseButton press)
    {
        _heldAt = null;
        if (press.Pressed)
        {
            bool isOnHandle = press.Position.Y >= HandleAt && press.Position.Y <= HandleAt + Handle;
            _heldAt = isOnHandle ? press.Position.Y - HandleAt : Handle / 2;
            if (!isOnHandle) _moves((press.Position.Y - Handle / 2) / (Size.Y - Handle) * Farthest);
        }
        AcceptEvent();
        QueueRedraw();
    }
}
