using Godot;

namespace Misfits.Game.Playback.Checks;

/// <summary>Drawn anew for each moment, by whoever it belongs to.</summary>
internal sealed partial class Layer : Node2D
{
    private readonly Action<CanvasItem> _draws;

    /// <param name="isLight">It makes what lies under it lighter.</param>
    public Layer(Action<CanvasItem> draws, bool isLight)
    {
        (_draws, TextureFilter) = (draws, TextureFilterEnum.LinearWithMipmaps);
        if (isLight) Material = Light.Adds;
    }

    public override void _Draw() => _draws(this);
}
