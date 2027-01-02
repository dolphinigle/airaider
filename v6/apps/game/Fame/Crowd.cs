using Godot;
using Misfits.Core;
using Misfits.Game.Battle;
using Misfits.Game.Fort;
using Misfits.Game.Kit;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Fame;

/// <summary>Everybody who is at home, in rows before the painting, each as tall as they are. The tall ones stand at the back, and nobody's face is hidden.</summary>
internal sealed partial class Crowd : Node2D
{
    /// <param name="Feet">Where they stand, down the page.</param>
    /// <param name="Centimetre">How long one is there.</param>
    private sealed record Row(float Feet, float Centimetre, float From, float To);

    /// <summary>More don't fit into the hall.</summary>
    private const int Most = 50;
    private const float EachWide = 118, Zigzag = 8;
    private static readonly Row[] One = [new(1030, 1.66f, 180, 1600)], Two = [new(812, 1.4f, 290, 1630), new(1042, 1.62f, 150, 1610)],
        Three = [new(770, 1.16f, 230, 1690), new(905, 1.34f, 160, 1740), new(1050, 1.54f, 170, 1580)],
        Four = [new(700, .98f, 130, 1790), new(815, 1.13f, 230, 1690), new(936, 1.27f, 120, 1740), new(1064, 1.44f, 170, 1560)];
    private readonly Dictionary<Id<Unit>, Actor> _all = [];

    public Crowd(KitTools kit, Seq<FaceView> who, float sharpness)
    {
        Figures figures = new(kit.Tables);
        FaceView[] here = [.. who.Take(Most)];
        Row[] rows = here.Length switch { <= 7 => One, <= 16 => Two, <= 30 => Three, _ => Four };
        // The mercs come first in the list; the longest of all go to the back.
        Queue<FaceView> left = new(here.OrderByDescending(one => TallOf(figures, one)));
        foreach ((int back, Row row) in rows.Index())
        {
            int many = left.Count / (rows.Length - back);
            FaceView[] these = [.. Enumerable.Range(0, many).Select(_ => left.Dequeue())];
            Random.Shared.Shuffle(these);
            float each = Math.Min((row.To - row.From) / many, EachWide * row.Centimetre), from = (row.From + row.To - each * many) / 2;
            foreach ((int at, FaceView one) in these.Index())
            {
                Vector2 stands = new(from + (at + .5f) * each, row.Feet + at % 2 * Zigzag);
                _all[one.Unit] = new(kit, Sheet(figures, one), one.Unit.Number, row.Centimetre, looksLeft: stands.X > Middle, sharpness) { Position = stands, Home = stands };
                AddChild(_all[one.Unit]);
            }
        }
    }

    private const float Middle = 960;

    public Actor? this[Id<Unit> unit] => _all.GetValueOrDefault(unit);

    /// <summary>They cheer, one a little after the other.</summary>
    public void Cheer()
    {
        foreach ((int number, Actor one) in _all.Values.Index()) GetTree().CreateTimer(number * 7 % 10 * .06).Timeout += () => { if (IsInstanceValid(one)) one.Take("celebrate"); };
    }

    public override void _Process(double delta)
    {
        foreach (Actor one in _all.Values) one.Pass((float)delta);
    }

    private static string Sheet(Figures figures, FaceView who) => $"people/{figures.DrawnAs(who.Look.Name)}";

    /// <summary>In centimetres, with what they hold up.</summary>
    private static float TallOf(Figures figures, FaceView who) => figures.OnSheet(Sheet(figures, who), "idle") is var drawn ? drawn.Box.Size.Y / drawn.PerCentimetre : 0;
}
