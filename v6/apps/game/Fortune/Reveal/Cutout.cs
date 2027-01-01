using Godot;
using Misfits.Game.Kit;
using Misfits.Game.Pictures;

namespace Misfits.Game.Fortune.Reveal;

/// <summary>A cut-out picture on the floor of the hall, or in its air, with an edge of light in the colour of its rarity.</summary>
internal sealed partial class Cutout : Node2D
{
    public static readonly Vector2 OnItsFeet = new(.5f, 1), ByItsMiddle = new(.5f, .5f);
    private const int Around = 16;
    private const float Thick = 4;
    private static readonly Shader Edge = GD.Load<Shader>("res://Fortune/Reveal/edge.gdshader");

    private readonly KitTools _kit;
    private readonly Vector2 _holds;
    private readonly Outline _outline;
    private Picture? _picture;

    /// <param name="holds">Which point of it its place is, in shares of its size.</param>
    public Cutout(KitTools kit, string key, Vector2 size, Color light, Vector2 holds)
    {
        (_kit, Key, Size, _holds, TextureFilter) = (kit, key, size, holds, TextureFilterEnum.LinearWithMipmaps);
        ShaderMaterial ink = new() { Shader = Edge };
        ink.SetShaderParameter("ink", light);
        AddChild(_outline = new(this) { Material = ink, ShowBehindParent = true, TextureFilter = TextureFilterEnum.LinearWithMipmaps });
    }

    public Vector2 Size { get; }

    public string Key
    {
        get;
        set
        {
            field = value;
            if (IsInsideTree()) Take();
        }
    }

    private Rect2 Box => new(-Size * _holds, Size);

    public override void _EnterTree() => Take();
    public override void _ExitTree() => LetGo();

    public override void _Draw()
    {
        if (_picture?.Texture is not { } open) return;
        DrawTextureRect(open, Box, false);
        DrawSetTransform(Box.Position);
        PictureId.Write(this, Key, Size);
        DrawSetTransform(Vector2.Zero);
    }

    private void Take()
    {
        LetGo();
        _picture = _kit.Pictures.Show(Key, 1);
        _picture.Changed += Again;
        _picture.Drawn = Size.Y / _picture.Size.Y * GetViewport().GetStretchTransform().Scale.X;
        Again();
    }

    private void Again()
    {
        QueueRedraw();
        _outline.QueueRedraw();
    }

    private void LetGo()
    {
        if (_picture is null) return;
        _picture.Changed -= Again;
        _picture.Dispose();
        _picture = null;
    }

    private sealed partial class Outline(Cutout of) : Node2D
    {
        public override void _Draw()
        {
            if (of._picture?.Texture is not { } open) return;
            for (int side = 0; side < Around; side++) DrawTextureRect(open, of.Box with { Position = of.Box.Position + Vector2.FromAngle(side * MathF.Tau / Around) * Thick }, false);
        }
    }
}
