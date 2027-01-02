using Godot;
using Misfits.Core;
using Misfits.Game.Battle;
using Misfits.Game.Fort;
using Misfits.Game.Kit;
using Misfits.Units;

namespace Misfits.Game.Board;

/// <summary>The squad on the golden route, from the fort to the quest's place, the foremost first (picture quest-9-on-the-map). The map is darker as long as they walk.</summary>
internal sealed partial class MapMarch : Control
{
    private const float PersonTall = 185, High = 96, Apart = 78, Dark = .38f;
    private const double Dims = .25, Walks = 2.4, LongestBetween = .9, Fades = .25;
    private readonly Timeline _time = new();
    private readonly List<Actor> _squad = [];

    /// <param name="squad">From the front.</param>
    public MapMarch(KitTools kit, IEnumerable<Key<Look>> squad, Vector2 from, Vector2 to, Vector2 size, float sharpness)
    {
        (MouseFilter, Size) = (MouseFilterEnum.Ignore, size);
        ColorRect dark = new() { Color = Colors.Black with { A = Dark }, Size = size, MouseFilter = MouseFilterEnum.Ignore };
        AddChild(dark);
        Figures figures = new(kit.Tables);
        // So far apart that one tells them from each other, however short the way.
        double last = 0, between = Math.Min(LongestBetween, Walks * Apart / Math.Max(1, from.DistanceTo(to)));
        foreach ((int number, Key<Look> look) in squad.Index())
        {
            Actor one = new(kit, $"people/{figures.DrawnAs(look.Name)}", number, High / PersonTall, looksLeft: to.X < from.X, sharpness) { Position = from, Modulate = Colors.Transparent };
            // Who is behind is before: they are nearer to the fort's gate, and nobody hides the next.
            _squad.Add(one);
            AddChild(one);
            double begins = Dims + number * between, there = _time.Goes(one, from, to - from, begins, Walks);
            _time.Over(begins, Fades, share => one.Modulate = new(1, 1, 1, share));
            _time.Over(there, Fades, share => one.Modulate = new(1, 1, 1, 1 - share));
            last = there + Fades;
        }
        _time.Over(0, Dims, share => dark.Modulate = new(1, 1, 1, share));
        _time.Over(last, Dims, share => dark.Modulate = new(1, 1, 1, 1 - share));
        _time.At(last + Dims, QueueFree);
    }

    public override void _Process(double delta)
    {
        foreach (Actor one in _squad) one.Pass((float)delta);
        _time.Pass(delta);
    }
}
