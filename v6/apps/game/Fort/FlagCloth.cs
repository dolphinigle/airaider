using Godot;
using Misfits.Game.Pictures;
using Misfits.Views;

namespace Misfits.Game.Fort;

/// <summary>The company's flag at one place, a drawn cloth with pattern, emblem and colours on it (docs/design/flag-art.md).</summary>
internal sealed partial class FlagCloth : ColorRect
{
    // The shader's quad is this much larger than the cloth on each side, so that it has room to wave.
    private const float Room = .1f, Whole = 1 - 2 * Room, Usual = 100;
    private readonly Picture _drawn, _pattern, _emblem;
    private readonly ShaderMaterial _look;

    public FlagCloth(PictureLoader pictures, FlagView flag, FlagPlace place)
    {
        float tall = place.IsHanging ? 1.5f : 2 / 3f;
        string cloth = place.IsHanging ? "hanging" : "flying";
        _drawn = pictures.Show($"flag/cloth-{cloth}", .3f);
        _pattern = pictures.Show($"flag/patterns/{flag.Pattern}-{cloth}", .3f);
        _emblem = pictures.Show($"flag/emblems/{flag.Emblem}", .3f);
        Size = new Vector2(place.Wide, place.Wide * tall) / Whole;
        Position = place.At - Size * Room;
        MouseFilter = MouseFilterEnum.Ignore;
        Material = _look = new() { Shader = GD.Load<Shader>("res://Fort/shaders/flag.gdshader") };
        _look.SetShaderParameter("cloth", new Color(flag.Cloth));
        _look.SetShaderParameter("second", new Color(flag.Second));
        _look.SetShaderParameter("emblem_colour", new Color(flag.EmblemColour));
        _look.SetShaderParameter("emblem_box", (place.IsHanging ? new Vector2(.72f, .74f) : new Vector2(.66f, .74f)) * flag.Size / Usual);
        _look.SetShaderParameter("emblem_wide", (float)_emblem.Size.X / _emblem.Size.Y);
        _look.SetShaderParameter("tall", tall);
        _look.SetShaderParameter("is_hanging", place.IsHanging);
        foreach (Picture picture in new[] { _drawn, _pattern, _emblem }) picture.Changed += Dress;
        Dress();
    }

    public override void _ExitTree()
    {
        foreach (Picture picture in new[] { _drawn, _pattern, _emblem })
        {
            picture.Changed -= Dress;
            picture.Dispose();
        }
    }

    private void Dress()
    {
        Visible = _drawn.Texture is not null && _pattern.Texture is not null && _emblem.Texture is not null;
        _look.SetShaderParameter("drawn", _drawn.Texture!);
        _look.SetShaderParameter("pattern", _pattern.Texture!);
        _look.SetShaderParameter("emblem", _emblem.Texture!);
    }
}
