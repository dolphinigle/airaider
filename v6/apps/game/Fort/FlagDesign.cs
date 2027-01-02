using Godot;
using Misfits.Game.Pictures;
using Misfits.Views;

namespace Misfits.Game.Fort;

/// <summary>A cloth with the company's colours, pattern and emblem on it. What the cloth is like is its own shader's; what is printed on it is the same everywhere (flag_design.gdshaderinc).</summary>
internal abstract partial class FlagDesign : ColorRect
{
    private const float Usual = 100;
    private readonly Picture _drawn;
    private readonly ShaderMaterial _look;
    private readonly PictureLoader _pictures;
    private readonly string _patternEnds;
    private Picture? _pattern, _emblem;

    /// <param name="drawn">The key of the white cloth.</param>
    /// <param name="patternEnds">The patterns are there for a flying and for a hanging cloth.</param>
    /// <param name="tall">Its height for its width.</param>
    /// <param name="detail">How large the pictures are needed, 1 in full.</param>
    protected FlagDesign(PictureLoader pictures, string drawn, string patternEnds, string shader, float tall, float detail)
    {
        (_pictures, _patternEnds, Detail, MouseFilter) = (pictures, patternEnds, detail, MouseFilterEnum.Ignore);
        _drawn = pictures.Show(drawn, detail);
        _drawn.Changed += Dress;
        Material = _look = new() { Shader = GD.Load<Shader>($"res://Fort/shaders/{shader}.gdshader") };
        Look("tall", tall);
    }

    private float Detail { get; }

    /// <summary>So much of the cloth the emblem may take at its usual size.</summary>
    protected abstract Vector2 EmblemBox { get; }

    /// <summary>Another flag on the same cloth.</summary>
    public void Show(FlagView flag)
    {
        Picture? pattern = _pattern, emblem = _emblem;
        _pattern = _pictures.Show($"flag/patterns/{flag.Pattern}-{_patternEnds}", Detail);
        _emblem = _pictures.Show($"flag/emblems/{flag.Emblem}", Detail);
        // The old ones go last: what stays the same needn't be read again.
        foreach (Picture picture in new[] { _pattern, _emblem }) picture.Changed += Dress;
        LetGo(pattern);
        LetGo(emblem);
        Look("cloth", new Color(flag.Cloth));
        Look("second", new Color(flag.Second));
        Look("emblem_colour", new Color(flag.EmblemColour));
        Look("emblem_box", EmblemBox * flag.Size / Usual);
        Look("emblem_wide", (float)_emblem.Size.X / _emblem.Size.Y);
        Dress();
    }

    protected void Look(string name, Variant value) => _look.SetShaderParameter(name, value);

    public override void _ExitTree()
    {
        foreach (Picture? picture in new[] { _drawn, _pattern, _emblem }) LetGo(picture);
        (_pattern, _emblem) = (null, null);
    }

    private void LetGo(Picture? picture)
    {
        if (picture is null) return;
        picture.Changed -= Dress;
        picture.Dispose();
    }

    private void Dress()
    {
        // While another pattern is read the old one stays on the cloth.
        if (_drawn.Texture is not { } drawn || _pattern?.Texture is not { } pattern || _emblem?.Texture is not { } emblem) return;
        Visible = true;
        Look("drawn", drawn);
        Look("pattern", pattern);
        Look("emblem", emblem);
    }
}
