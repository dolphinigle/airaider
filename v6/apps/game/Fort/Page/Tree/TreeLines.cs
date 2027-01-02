using Godot;
using Misfits.Game.Kit;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Tree;

/// <summary>What leads to what on the tree: a line in its family's colour, in dashes to what is closed.</summary>
internal sealed partial class TreeLines : Control
{
    private BuildView? _view;

    public TreeLines() => MouseFilter = MouseFilterEnum.Ignore;

    public void Show(BuildView view)
    {
        _view = view;
        QueueRedraw();
    }

    public override void _Draw()
    {
        if (_view is not { } view) return;
        foreach (TreeLine line in TreePlan.Lines) Line(view, line);
        Stroke(TreePlan.Flag with { Y = TreePlan.PrestigeRail }, TreePlan.Flag, Colours.Family((int)BuildFamily.Prestige), isOpen: true);
    }

    // One shared rail, and from it a stub to each building.
    private void Line(BuildView view, TreeLine line)
    {
        Color colour = Colours.Family((int)view.Families.First(family => family.Signs.Any(sign => sign.Building.Name == line.To[0])).Family);
        (Vector2 At, bool IsOpen)[] to = [.. line.To.Select(name => (TreePlan.At(name), view.Sign(new(name)).State != SignState.Locked))];
        Vector2[] from = line.From is { } point ? [point] : [.. line.Before.Select(TreePlan.At)];
        bool any = to.Any(one => one.IsOpen);
        if (line.RailDown is null && line.RailAcross is null)
        {
            foreach ((Vector2 at, bool isOpen) in to) Stroke(from[0], at, colour, isOpen);
            return;
        }
        bool isUpright = line.RailDown is not null;
        float rail = isUpright ? TreePlan.Across(line.RailDown!.Value) : TreePlan.Down(line.RailAcross!.Value);
        foreach ((Vector2 at, bool isOpen) in to) Stroke(OnRail(at), at, colour, isOpen);
        foreach (Vector2 at in from) Stroke(at, OnRail(at), colour, any);
        float[] along = [.. from.Concat(to.Select(one => one.At)).Select(at => isUpright ? at.Y : at.X)];
        Stroke(isUpright ? new(rail, along.Min()) : new(along.Min(), rail), isUpright ? new(rail, along.Max()) : new(along.Max(), rail), colour, any);

        Vector2 OnRail(Vector2 at) => isUpright ? new(rail, at.Y) : new(at.X, rail);
    }

    private void Stroke(Vector2 from, Vector2 to, Color colour, bool isOpen)
    {
        const float Thick = 5;
        if (isOpen)
        {
            Vector2 cap = (to - from).Normalized() * Thick / 2;
            DrawLine(from - cap, to + cap, colour, Thick);
        }
        else
        {
            const float Dash = 11, Gap = 7;
            float far = from.DistanceTo(to);
            Vector2 along = (to - from).Normalized();
            for (float at = 0; at < far; at += Dash + Gap) DrawLine(from + along * at, from + along * Math.Min(at + Dash, far), colour, Thick);
        }
    }
}
