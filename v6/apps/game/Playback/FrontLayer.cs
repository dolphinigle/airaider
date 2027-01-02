using Godot;

namespace Misfits.Game.Playback;

/// <summary>What lies before everybody on the stage: words, cards, prizes.</summary>
internal sealed partial class FrontLayer : Control
{
    private readonly List<Node> _later = [];

    public FrontLayer() => MouseFilter = MouseFilterEnum.Ignore;

    /// <summary>It is made now and comes onto the stage when its moment is there. A scene may be left before that: then it is put away with the scene.</summary>
    public T Later<T>(T one) where T : Node
    {
        _later.Add(one);
        return one;
    }

    public override void _Notification(int what)
    {
        if (what != NotificationPredelete) return;
        foreach (Node one in _later.Where(one => IsInstanceValid(one) && one.GetParent() is null)) one.Free();
    }
}
