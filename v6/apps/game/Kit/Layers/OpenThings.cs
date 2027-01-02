using Godot;

namespace Misfits.Game.Kit.Layers;

/// <summary>A page fills the screen. A popup only shows or explains: a click beside it closes it, as Escape does (D-1103 point 4568). A dialog stays until it is answered: it asks, is being written in, or tells of a great moment.</summary>
public enum Layer { Page, Popup, Dialog }

/// <summary>
/// The one stack of what is open (v6-screens.md section 1). Each thing lies on what it was opened from; closing it shows that again as it was, down to
/// what the keys stood on.
/// </summary>
public sealed partial class OpenThings : Control
{
    private sealed record Opened(Control Room, Layer Layer, Control? KeysWere, Action? OnEscape);

    /// <summary>So many steps of its own may a piece stand before its neighbours (ZIndex) and still lie below whatever is opened over its page.</summary>
    private const int StepsInARoom = 8;
    private readonly List<Opened> _all = [];
    private readonly Control _ground;
    private readonly Action<string> _sound;
    private Spotlight? _light;

    /// <param name="ground">The title or the fort. Nothing closes it.</param>
    public OpenThings(Control ground, Action<string> sound)
    {
        (_ground, _sound) = (ground, sound);
        SetAnchorsPreset(LayoutPreset.FullRect);
        ground.SetAnchorsPreset(LayoutPreset.FullRect);
        AddChild(ground);
    }

    /// <summary>Escape was pressed and nothing was open.</summary>
    public event Action? EscapeOnGround;

    /// <summary>A page covers the ground now: whoever comes back finds it as it is at rest (D-1103 point 4695).</summary>
    public event Action? PageOpened;

    public bool IsGroundOnTop => _all.Count == 0;

    /// <summary>The screen is dark but for something that is shown.</summary>
    public bool IsPointing => _light is { HasEnded: false };

    /// <summary>Over all that is open now. Whatever opens or closes meanwhile ends it.</summary>
    internal void Point(Spotlight light)
    {
        _light?.End();
        light.ZIndex = (_all.Count + 2) * StepsInARoom - 1;
        AddChild(_light = light);
    }

    /// <summary>It is open, and nothing lies over it.</summary>
    public bool IsOnTop(Control what) => _all is [.., var top] && IsInstanceValid(what) && top.Room.IsAncestorOf(what);

    /// <param name="keysOn">What the keys stand on at first.</param>
    /// <param name="onEscape">What Escape does instead of closing it.</param>
    public void Open(Control what, Layer layer, Control? keysOn = null, Action? onEscape = null)
    {
        _light?.End();
        Control? keysWere = GetViewport()?.GuiGetFocusOwner();
        Control room = new() { MouseFilter = MouseFilterEnum.Stop, ZIndex = (_all.Count + 1) * StepsInARoom };
        room.SetAnchorsPreset(LayoutPreset.FullRect);
        if (layer == Layer.Page)
        {
            what.SetAnchorsPreset(LayoutPreset.FullRect);
            room.AddChild(what);
        }
        else
        {
            ColorRect dark = new() { Color = Colours.Behind, MouseFilter = MouseFilterEnum.Ignore };
            dark.SetAnchorsPreset(LayoutPreset.FullRect);
            CenterContainer middle = new() { MouseFilter = MouseFilterEnum.Ignore };
            middle.SetAnchorsPreset(LayoutPreset.FullRect);
            middle.AddChild(what);
            if (layer == Layer.Popup) room.GuiInput += happened => CloseBeside(what, happened);
            room.AddChild(dark);
            room.AddChild(middle);
        }
        Under().FocusBehaviorRecursive = FocusBehaviorRecursiveEnum.Disabled;
        _all.Add(new(room, layer, keysWere, onEscape));
        AddChild(room);
        if (layer == Layer.Page) PageOpened?.Invoke();
        _sound("open");
        keysOn?.GrabFocus(true);
    }

    /// <summary>What is pressed on the popup itself and not taken by any button comes here too.</summary>
    private void CloseBeside(Control popup, InputEvent happened)
    {
        if (happened is not InputEventMouseButton { ButtonIndex: MouseButton.Left, Pressed: true } press || popup.GetGlobalRect().HasPoint(press.GlobalPosition)) return;
        GetViewport().SetInputAsHandled();
        Leave();
    }

    public void CloseTop()
    {
        if (_all.Count == 0) return;
        _light?.End();
        Opened top = _all[^1];
        _all.RemoveAt(_all.Count - 1);
        RemoveChild(top.Room);
        top.Room.QueueFree();
        Under().FocusBehaviorRecursive = FocusBehaviorRecursiveEnum.Inherited;
        // As hidden as it was: the ring around it shows only to those who use the keys.
        if (top.KeysWere is { } was && IsInstanceValid(was) && was.IsInsideTree()) was.GrabFocus(true);
        _sound("close");
    }

    /// <summary>Closes all that lies on the ground: after loading, the player stands on the fort.</summary>
    public void CloseAll()
    {
        while (_all.Count > 0) CloseTop();
    }

    public override void _UnhandledInput(InputEvent happened)
    {
        if (!happened.IsActionPressed("ui_cancel")) return;
        GetViewport().SetInputAsHandled();
        if (_all.Count == 0) EscapeOnGround?.Invoke();
        else Leave();
    }

    private void Leave()
    {
        if (_all[^1].OnEscape is { } instead) instead();
        else CloseTop();
    }

    private Control Under() => _all.Count == 0 ? _ground : _all[^1].Room;
}
