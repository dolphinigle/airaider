using Godot;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;

namespace Misfits.Game.Screens.Start;

/// <summary>
/// A page that is one painted picture; live words and buttons stand in its blank places. So everything has its place in a picture of 1920 x 1080. A window of another shape shows
/// it whole in the middle, and round it the same picture, dark.
/// </summary>
internal abstract partial class PaintedPage : Control
{
    public static readonly Vector2 Whole = new(1920, 1080);
    /// <summary>The pictures are painted 1672 wide, and the places on them are measured there.</summary>
    internal const float Unit = 1920 / 1672f;
    private readonly Control _inside = new() { Size = Whole, MouseFilter = MouseFilterEnum.Pass };

    /// <param name="picture">Its name in the folder start/.</param>
    /// <param name="under">What is seen through the holes of the picture.</param>
    protected PaintedPage(KitTools kit, string picture, Control? under = null)
    {
        Kit = kit;
        SetAnchorsPreset(LayoutPreset.FullRect);
        PictureBox around = new(kit, $"start/{picture}", fills: true);
        ColorRect dark = new() { Color = Colours.Behind, MouseFilter = MouseFilterEnum.Ignore };
        foreach (Control each in new Control[] { around, dark })
        {
            each.SetAnchorsPreset(LayoutPreset.FullRect);
            AddChild(each);
        }
        AddChild(_inside);
        if (under is not null) _inside.AddChild(under);
        _inside.AddChild(new PictureBox(kit, $"start/{picture}", fills: true) { Size = Whole });
        Resized += () => _inside.Position = ((Size - Whole) / 2).Floor();
    }

    protected KitTools Kit { get; }

    /// <summary>A place as it is measured in the painting.</summary>
    internal static Rect2 At(float x, float y, float wide, float high) => new((new Vector2(x, y) * Unit).Round(), (new Vector2(wide, high) * Unit).Round());

    /// <summary>Lays something at its place in the picture.</summary>
    protected T Put<T>(T what, Rect2 at) where T : Control
    {
        (what.Position, what.Size) = (at.Position, at.Size);
        return Put(what);
    }

    /// <summary>What knows its own place.</summary>
    protected T Put<T>(T what) where T : Control
    {
        _inside.AddChild(what);
        return what;
    }
}
