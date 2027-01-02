using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;
using Type = Misfits.Game.Kit.Type;

namespace Misfits.Game.Goals;

/// <summary>The steps of a goal under one another: what is done is ticked, and every other one has a button that leads to where it can be done.</summary>
internal sealed partial class GoalSteps : Control
{
    private readonly GoalView _goal;
    private readonly bool _isLarge;
    private readonly List<(float Top, float High)> _rows = [];

    public GoalSteps(KitTools kit, GoalView goal, GoalActions acts, float wide, bool isLarge)
    {
        (_goal, _isLarge, MouseFilter) = (goal, isLarge, MouseFilterEnum.Ignore);
        float y = 0, left = Mark + (isLarge ? 16 : 10), button = isLarge ? 54 : 42, least = isLarge ? 58 : 48, right = wide - button - 12;
        foreach (GoalStepView step in goal.Steps)
        {
            BuildHint? hint = step.Hint is { } best ? new(kit, best, right - left, isLarge) : null;
            Words says = new(kit, step.Says, isLarge ? TextSize.Strong : TextSize.Small, Weight.Bold) { Wraps = true };
            Words? how = step.How is { } line && !step.IsDone && hint is null ? new(kit, line, isLarge ? TextSize.Plain : TextSize.Small) { Wraps = true, Ink = Colours.Faint } : null;
            float own = says.HighAt(right - left), under = how?.HighAt(right - left) ?? hint?.Size.Y ?? 0, high = Math.Max(least, own + under + 14), top = y + (high - own - under) / 2;
            Lie(says, new(left, top, right - left, own));
            if (how is not null) Lie(how, new(left, top + own, right - left, under));
            if (hint is not null) Lie(hint, new(new(left, top + own), hint.Size));
            if (!step.IsDone) Lie(new SmallButton(kit, "then", Line.Of("goals/go"), Deed.Main, () => acts.Leads(step.Leads)), new(wide - button, y + (high - button * .86f) / 2, button, button * .86f));
            _rows.Add((y, high));
            y += high;
        }
        CustomMinimumSize = Size = new(wide, y);
    }

    private float Mark => _isLarge ? 36 : 28;

    public override void _Draw()
    {
        foreach ((int at, (float top, float high)) in _rows.Index())
        {
            DrawLine(new(0, top), new(Size.X, top), Colours.Low with { A = .55f }, 1.5f);
            Vector2 middle = new(Mark / 2 + 1, top + high / 2);
            if (_goal.Steps[at].IsDone) Drawn.Of("done").Stamp(this, new(middle - new Vector2(Mark, Mark) / 2, Mark, Mark), Colours.Stamp);
            else
            {
                Framed.Disc(this, middle, Mark / 2, Colours.Card, Colours.Ink);
                if (_goal.InOrder) Number(middle, at + 1);
            }
        }
    }

    private void Number(Vector2 middle, int number)
    {
        Font font = Type.Of(Weight.Bold);
        int size = _isLarge ? 20 : 16;
        Vector2 own = font.GetStringSize($"{number}", fontSize: size);
        DrawString(font, middle + new Vector2(-own.X / 2, font.GetAscent(size) - own.Y / 2), $"{number}", fontSize: size, modulate: Colours.Ink);
    }

    private void Lie(Control part, Rect2 place)
    {
        (part.Position, part.Size) = (place.Position, place.Size);
        AddChild(part);
    }
}
