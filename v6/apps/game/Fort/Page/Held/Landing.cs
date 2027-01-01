using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Type = Misfits.Game.Kit.Type;

namespace Misfits.Game.Fort.Page.Held;

/// <summary>The little dust when somebody lands on a floor.</summary>
internal sealed partial class Dust : Node2D
{
    private const double Takes = .5;
    private static readonly Color Colour = new(.86f, .79f, .66f);
    private float _share;

    public override void _Ready()
    {
        Tween goes = CreateTween();
        goes.TweenMethod(Callable.From<float>(share =>
        {
            _share = share;
            QueueRedraw();
        }), 0f, 1f, Takes);
        goes.TweenCallback(Callable.From(QueueFree));
    }

    public override void _Draw()
    {
        float far = 1 - (1 - _share) * (1 - _share);
        foreach (float side in new[] { -1f, 1f })
            foreach ((float reach, float size) in new[] { (14f, 6f), (32f, 9f) })
                DrawCircle(new(side * (8 + reach * far), -4 - 7 * far), size * (.5f + .8f * far), Colour with { A = .7f * (1 - _share) }, antialiased: true);
    }
}

/// <summary>What was won or lost rises from them and goes.</summary>
internal sealed partial class Gained : Control
{
    private const double Takes = 1.5;
    private readonly string _says;
    private readonly Color _ink;

    public Gained(Amount gain)
    {
        (_says, _ink, MouseFilter) = (Numbers.Change(gain), gain < Amount.Zero ? Colours.BadOnDark : Colours.GoodOnDark, MouseFilterEnum.Ignore);
    }

    public override void _Ready()
    {
        Tween goes = CreateTween().SetParallel();
        goes.TweenProperty(this, "position:y", Position.Y - 46, Takes).SetEase(Tween.EaseType.Out).SetTrans(Tween.TransitionType.Cubic);
        goes.TweenProperty(this, "modulate:a", 0.0, Takes / 3).SetDelay(Takes * 2 / 3);
        goes.Chain().TweenCallback(Callable.From(QueueFree));
    }

    public override void _Draw()
    {
        Font font = Type.Of(Weight.Heavy);
        DrawStringOutline(font, Vector2.Zero, _says, HorizontalAlignment.Left, -1, (int)TextSize.Title, 10, Colours.Ink);
        DrawString(font, Vector2.Zero, _says, HorizontalAlignment.Left, -1, (int)TextSize.Title, _ink);
    }
}
