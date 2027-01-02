using Godot;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;

namespace Misfits.Game.Board;

/// <summary>What the boots of those who walk out leave behind (picture quest-8-march): deep in snow and sand, faint on earth and grass, nothing on stone and planks. Old ones fade.</summary>
/// <param name="ground">How steps sound there. None: nothing is left.</param>
internal sealed partial class Footprints(KitTools kit, string? ground) : Control
{
    // In centimetres; the far foot treads a little higher, and both are seen from the side.
    private const float Long = 32, Between = 5;
    private const double Lasts = 1.8;
    private readonly record struct Print(bool IsNear, Rect2 Where, double From);
    private readonly float _deep = ground switch
    {
        "step-snow" or "step-sand" => .85f,
        "step-mud" => .6f,
        "step-dirt" => .35f,
        "step-grass" or "step-gravel" => .22f,
        _ => 0,
    };
    private readonly List<Print> _prints = [];
    private Inlay? _near, _far;
    private double _now;

    public override void _EnterTree() => (_near, _far, MouseFilter) = (new(kit, "foot-near", QueueRedraw), new(kit, "foot-far", QueueRedraw), MouseFilterEnum.Ignore);

    public override void _ExitTree()
    {
        _near?.Dispose();
        _far?.Dispose();
    }

    /// <param name="number">Of their steps: the feet take turns.</param>
    /// <param name="at">Where they are.</param>
    /// <param name="centimetre">How large one is here.</param>
    public void Tread(int number, Vector2 at, float centimetre)
    {
        if (_deep == 0) return;
        bool isNear = number % 2 == 0;
        Vector2 whole = (isNear ? _near! : _far!).Whole, size = whole * (Long * centimetre / whole.X);
        _prints.Add(new(isNear, new(at - size / 2 + new Vector2(0, (isNear ? 0 : -Between) * centimetre), size), _now));
    }

    public override void _Process(double delta)
    {
        if (_prints.Count == 0) return;
        _now += delta;
        _prints.RemoveAll(one => _now - one.From > Lasts);
        QueueRedraw();
    }

    public override void _Draw()
    {
        foreach (Print one in _prints) (one.IsNear ? _near : _far)?.Draw(this, one.Where, new(1, 1, 1, _deep * (1 - (float)((_now - one.From) / Lasts))));
    }
}
