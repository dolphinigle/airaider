using Godot;

namespace Misfits.Game.People;

internal static class Shaders
{
    public static readonly Shader Woodcut = GD.Load<Shader>("res://People/woodcut.gdshader");
    public static readonly Shader Figure = GD.Load<Shader>("res://People/figure.gdshader");
}
