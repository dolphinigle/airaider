using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.Goals;

/// <summary>A goal on the player's list: what is to be done for it now, and how far it is. A press opens its card.</summary>
internal sealed partial class GoalOnList : Pressable
{
    private const float In = 14, Dot = 9, PictureWide = 132;
    private readonly GoalView _goal;

    public GoalOnList(KitTools kit, GoalView goal, GoalActions acts, Line listIsFull, Action opens, Vector2 size) : base(kit, opens)
    {
        (_goal, Size) = (goal, size);
        float left = In + PictureWide + 14, right = size.X - In - 54;
        Lie(GoalHead.WoodcutOf(kit, goal.Key), new(In, In, PictureWide, size.Y - 2 * In));
        Lie(new Words(kit, goal.Name, TextSize.Small) { GivesWay = true }, new(left, 12, right - left - 8, 26));
        if (goal.Now is { } step)
        {
            Lie(new Words(kit, step.Says, TextSize.Plain, Weight.Heavy) { GivesWay = true }, new(left, 38, right - left - 8, size.Y - 38 - 34));
            SmallButton goes = new(kit, "then", Line.Of("goals/go"), Deed.Main, () => acts.Leads(step.Leads));
            Lie(goes, new(right, size.Y - In - 46, 54, 46));
        }
        AddChild(GoalCard.FlagOf(kit, goal, acts, listIsFull, new(size.X - In - 42, In)));
    }

    public override void _Draw()
    {
        Framed.Card(this, new(Vector2.Zero, Size), State is PressState.Under or PressState.Pressed ? Colours.PickedCard : Colours.Card, Colours.Stamp);
        foreach ((int at, GoalStepView step) in _goal.Steps.AsEnumerable().Index())
            Framed.Disc(this, new(In + PictureWide + 14 + Dot + at * (2 * Dot + 6), Size.Y - 20), Dot, step.IsDone ? Colours.Stamp : Colours.Card, Colours.Stamp);
        DrawFocus(new Rect2(Vector2.Zero, Size).Grow(-3));
    }

    private void Lie(Control part, Rect2 place)
    {
        (part.Position, part.Size) = (place.Position, place.Size);
        AddChild(part);
    }
}
