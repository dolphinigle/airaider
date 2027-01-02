using Godot;
using Misfits.Core;
using Misfits.Game.Battle;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.Goals;

/// <summary>The steps of a goal that is done, side by side in the middle, each behind its tick.</summary>
internal sealed partial class DoneSteps : Control
{
    private const float Tick = 24, Row = 30, Gap = 24;
    private readonly List<(Words Says, Ticked Mark)> _all = [];

    public DoneSteps(KitTools kit, Seq<GoalStepView> steps, float wide)
    {
        MouseFilter = MouseFilterEnum.Ignore;
        List<List<(Control Says, Ticked Mark, float Wide)>> rows = [[]];
        float left = wide;
        foreach (GoalStepView step in steps)
        {
            Words says = new(kit, step.Says, TextSize.Plain, Weight.Bold);
            float own = Math.Min(wide, Tick + 8 + says.GetMinimumSize().X);
            if (rows[^1].Count > 0 && left < own + Gap) { rows.Add([]); left = wide; }
            left -= own + Gap;
            Ticked mark = new() { Size = new(Tick, Tick), PivotOffset = new(Tick / 2, Tick / 2) };
            rows[^1].Add((says, mark, own));
            _all.Add((says, mark));
            AddChild(mark);
            AddChild(says);
        }
        foreach ((int at, var row) in rows.Index())
        {
            float x = (wide - row.Sum(one => one.Wide + Gap) + Gap) / 2;
            foreach ((Control says, Ticked mark, float own) in row)
            {
                mark.Position = new(x, at * Row + (Row - Tick) / 2);
                (says.Position, says.Size) = (new(x + Tick + 8, at * Row), new(own - Tick - 8, Row));
                x += own + Gap;
            }
        }
        Size = new(wide, rows.Count * Row);
        foreach (int step in Enumerable.Range(0, Many)) Ticks(step, 0);
    }

    public int Many => _all.Count;

    /// <summary>The tick is struck onto it.</summary>
    public void Ticks(int step, float share)
    {
        (Words says, Ticked mark) = _all[step];
        says.Modulate = mark.Modulate = new(1, 1, 1, share);
        mark.Scale = Vector2.One * Mathf.Lerp(2.4f, 1, Curves.Lands(share));
    }

    private sealed partial class Ticked : Control
    {
        public override void _Draw() => Drawn.Of("done").Stamp(this, new(Vector2.Zero, Size), Colours.Good);
    }
}
