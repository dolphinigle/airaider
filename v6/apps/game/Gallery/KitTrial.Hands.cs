using System.Diagnostics;
using Godot;

namespace Misfits.Game.Gallery;

/// <summary>What the player's hands and eyes do: press, drag, scroll, type, wait, and find something on the screen.</summary>
internal sealed partial class KitTrial
{
    private int _looks;

    private static Vector2 Middle(Control of) => of.GetGlobalRect().GetCenter();

    // So many pictures and the time they take at sixty a second: what moves goes by the clock, what is laid out by the picture.
    private async Task Settle(int frames = 4)
    {
        Stopwatch clock = Stopwatch.StartNew();
        for (int frame = 0; frame < frames || clock.Elapsed.TotalSeconds < frames / 60f || !kit.Turns.IsIdle; frame++) await on.ToSignal(on.GetTree(), SceneTree.SignalName.ProcessFrame);
    }

    /// <summary>What the player sees at this moment, for whoever asked for pictures.</summary>
    private async Task Look(string name)
    {
        if (seen is null) return;
        await Until(() => kit.Pictures.IsComplete && kit.Turns.IsIdle);
        await Settle(60);
        on.GetViewport().GetTexture().GetImage().SavePng(Path.Combine(seen, $"{++_looks:00}-{name}.png"));
    }

    /// <summary>Whatever lies over the fort is put away: the report, then the newspaper.</summary>
    private async Task ToTheFort()
    {
        const int Most = 20;
        for (int press = 0; press < Most && !open.IsGroundOnTop; press++)
        {
            await Look("before-the-fort");
            await Key(Godot.Key.Escape);
            await Settle();
        }
        Must(open.IsGroundOnTop, "Escape leads back to the fort");
    }

    /// <summary>Waits for what comes from the disk, from another thread or at the end of a flight, however busy the PC is. Whether it came is for <see cref="Must"/> to say.</summary>
    private async Task Until(Func<bool> isSo)
    {
        const double Longest = 15;
        for (Stopwatch clock = Stopwatch.StartNew(); !isSo() && clock.Elapsed.TotalSeconds < Longest;) await Settle(1);
    }

    // The engine begins to drag a thing only when the button is down and the mouse has come some way.
    private async Task Pull(Vector2 at, Vector2 by) => await Push(new InputEventMouseMotion { Position = at, GlobalPosition = at, Relative = by, ButtonMask = MouseButtonMask.Left });
    private async Task Point(Vector2 at) => await Push(new InputEventMouseMotion { Position = at, GlobalPosition = at });

    private async Task Click(Vector2 at)
    {
        await Point(at);
        await Hold(at, true);
        await Hold(at, false);
        await Settle();
    }

    /// <summary>As the system reports it: the second press of a double click says so itself.</summary>
    private async Task DoubleClick(Vector2 at)
    {
        await Click(at);
        await Push(new InputEventMouseButton { Position = at, GlobalPosition = at, ButtonIndex = MouseButton.Left, Pressed = true, DoubleClick = true, ButtonMask = MouseButtonMask.Left });
        await Hold(at, false);
        await Settle();
    }

    /// <summary>The newest of these on the screen.</summary>
    private TPart? Top<TPart>() where TPart : Node => open.FindChildren("*", owned: false).OfType<TPart>().LastOrDefault();

    /// <summary>What can be seen in it.</summary>
    private List<TPart> In<TWhole, TPart>() where TWhole : Node where TPart : Control => [.. Top<TWhole>()!.FindChildren("*", owned: false).OfType<TPart>().Where(part => part.IsVisibleInTree() && !part.IsQueuedForDeletion())];

    private async Task RightClick(Vector2 at)
    {
        await Point(at);
        await Push(new InputEventMouseButton { Position = at, GlobalPosition = at, ButtonIndex = MouseButton.Right, Pressed = true, ButtonMask = MouseButtonMask.Right });
        await Push(new InputEventMouseButton { Position = at, GlobalPosition = at, ButtonIndex = MouseButton.Right, Pressed = false });
        await Settle();
    }

    private async Task Hold(Vector2 at, bool isDown) => await Push(new InputEventMouseButton { Position = at, GlobalPosition = at, ButtonIndex = MouseButton.Left, Pressed = isDown, ButtonMask = isDown ? MouseButtonMask.Left : 0 });

    private async Task Wheel(Vector2 at, int turns)
    {
        await Point(at);
        // A wheel lets go as well; the engine gives the next press to whatever is still held.
        foreach (bool isDown in Enumerable.Repeat<bool[]>([true, false], Math.Abs(turns)).SelectMany(turn => turn))
            on.GetViewport().PushInput(new InputEventMouseButton { Position = at, GlobalPosition = at, ButtonIndex = turns < 0 ? MouseButton.WheelUp : MouseButton.WheelDown, Pressed = isDown, Factor = 1 }, inLocalCoords: true);
        await Settle();
    }

    private async Task Key(Key key)
    {
        await Push(new InputEventKey { Keycode = key, PhysicalKeycode = key, Pressed = true });
        await Push(new InputEventKey { Keycode = key, PhysicalKeycode = key, Pressed = false });
        await Settle();
    }

    private async Task Type(string text)
    {
        foreach (char letter in text) on.GetViewport().PushInput(new InputEventKey { Unicode = letter, Pressed = true });
        await Settle();
    }

    private async Task Push(InputEvent happens)
    {
        on.GetViewport().PushInput(happens, inLocalCoords: true);
        await Settle(1);
    }

    private async Task Drag(Vector2 from, Vector2 to)
    {
        await Point(from);
        await Settle();
        await Hold(from, true);
        for (int step = 1; step <= 8; step++) await Pull(from.Lerp(to, step / 8f), (to - from) / 8);
        await Settle(20);
    }
}
