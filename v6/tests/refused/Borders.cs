namespace Misfits.Low;

internal static class Borders
{
    internal static int Upwards() => High.Names.Fine(1); // refused: CS0103
    internal static object Screen() => new Godot.Node(); // refused: CS0246
    internal static object Session() => new Misfits.Session.GameSession(); // refused: CS0234
}
