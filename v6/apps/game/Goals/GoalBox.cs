using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.Goals;

/// <summary>A goal's card (concept-art.md, "The goals"): the same when it opens by itself, from its line on the fort and from the menu.</summary>
internal sealed partial class GoalBox : PanelContainer
{
    private const float Wide = 860, Strip = 52, In = 34, Cross = 50;
    private readonly KitTools _kit;
    private readonly GoalActions _acts;
    private readonly Action _closes;
    private readonly Control _sheet = new() { MouseFilter = MouseFilterEnum.Ignore };

    private GoalBox(KitTools kit, GoalActions acts, Action closes)
    {
        (_kit, _acts, _closes) = (kit, acts, closes);
        StyleBoxFlat look = Sheet.LookOf(SheetKind.Sheet);
        look.SetContentMarginAll(2);
        AddThemeStyleboxOverride("panel", look);
        HBoxContainer across = new();
        across.AddThemeConstantOverride("separation", 0);
        across.AddChild(new Carving(kit, new("carvings/dialogs/leaves", (int)Mood.Everyday, 3), Strip, isMirrored: false));
        across.AddChild(_sheet);
        AddChild(across);
    }

    /// <param name="goal">As it stands whenever it is asked. None: it is done.</param>
    public static GoalBox Open(KitTools kit, OpenThings open, GoalActions acts, Func<GoalView?> goal)
    {
        GoalBox? box = null;
        GoalActions within = acts with { Does = command => { acts.Does(command); if (goal() is { } now) box!.Lay(now); else open.CloseTop(); } };
        box = new(kit, within, open.CloseTop);
        box.Lay(goal()!);
        open.Open(box, Layer.Popup);
        return box;
    }

    private void Lay(GoalView goal)
    {
        foreach (Node old in _sheet.GetChildren()) old.QueueFree();
        float inside = Wide - Strip - 2 * In;
        GoalHead head = new(_kit, goal, inside, Cross, isLarge: true) { Position = new(In, 26) };
        GoalSteps steps = new(_kit, goal, _acts, inside, isLarge: true) { Position = new(In, head.Position.Y + head.Size.Y + 18) };
        WordButton list = goal.Turns is { } turns
            ? new(_kit, goal.IsFollowed ? Line.Of("goals/take-off") : Line.Of("goals/put-on"), () => _acts.Does(turns), goal.IsFollowed || goal.ShowsHow is not null ? Deed.Plain : Deed.Main)
            : new(_kit, Line.Of("goals/list-full-short"), () => { }) { WhyNot = [Line.Of("goals/list-is-full")] };
        float foot = steps.Position.Y + steps.Size.Y + 20;
        Vector2 size = list.GetCombinedMinimumSize();
        (list.Position, list.Size) = (new(In + inside - size.X, foot), size);
        if (goal.ShowsHow is not null)
        {
            WordButton shows = new(_kit, Line.Of("goals/show-me"), _acts.Shows, Deed.Main);
            Vector2 wide = shows.GetCombinedMinimumSize();
            (shows.Position, shows.Size) = (list.Position - new Vector2(wide.X + 14, 0), wide);
            _sheet.AddChild(shows);
        }
        StarPoints points = new(_kit, $"{goal.Points}", TextSize.Heading, 44) { Position = new(In, foot + (size.Y - 44) / 2) };
        SignButton cross = new(_kit, "cross", Line.Of("kit/close"), _closes, Cross) { Position = new(Wide - Strip - Cross - 16, 16), Size = new(Cross, Cross) };
        foreach (Control part in new Control[] { head, steps, points, list, cross }) _sheet.AddChild(part);
        _sheet.CustomMinimumSize = new(Wide - Strip, foot + size.Y + 26);
    }
}
