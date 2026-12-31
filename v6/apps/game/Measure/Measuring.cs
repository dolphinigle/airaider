using System.Diagnostics;
using Godot;
using Misfits.Game.Pictures;
using Misfits.Media;

namespace Misfits.Game.Measure;

/// <summary>
/// Started with <c>-- --measure</c> (and <c>--walk</c> or <c>--sound</c> for that question alone): goes through the questions of docs/design/v6-media.md part 7 with real files and writes the
/// answers to <c>user://measured.txt</c>. The page says what each number is held against.
/// </summary>
public sealed partial class Measuring : Node
{
    private readonly Frames _frames = new();
    private readonly List<string> _said = [];

    public override async void _Ready()
    {
        AddChild(_frames);
        AddChild(new Turning());
        Say($"{BuildNumber.Full}, {OS.GetName()}, {OS.GetProcessorName()}, {RenderingServer.GetVideoAdapterName()}, screen {DisplayServer.WindowGetSize()}");
        try
        {
            await Wait(1);
            Say($"nothing to do: {_frames.Take()}");
            using var files = new PackedFiles(MediaHere.Packs);
            var pictures = new PictureMeasures(this, files);
            var only = OS.GetCmdlineUserArgs();
            if (only.Contains("--walk"))
                await pictures.Walk();
            else if (!only.Contains("--sound"))
                await pictures.All();
            if (!only.Contains("--walk"))
                await new SoundMeasures(this, files).All();
            if (only.Length < 3)
                await new FightMeasures(this).All();
        }
        catch (Exception fault)
        {
            Say(fault.ToString());
        }
        File.WriteAllLines(ProjectSettings.GlobalizePath("user://measured.txt"), _said);
        GetTree().Quit();
    }

    public Frames Frames => _frames;

    public void Say(string line)
    {
        _said.Add(line);
        GD.Print(line);
    }

    public async Task Frame() => await ToSignal(GetTree(), SceneTree.SignalName.ProcessFrame);

    public async Task Wait(double seconds) => await ToSignal(GetTree().CreateTimer(seconds), SceneTreeTimer.SignalName.Timeout);

    /// <summary>Waits until something is so; says how long that took.</summary>
    public async Task<double> Until(Func<bool> so)
    {
        var start = Stopwatch.GetTimestamp();
        while (!so())
        {
            await Frame();
            if (Stopwatch.GetElapsedTime(start).TotalSeconds > 60)
                throw new TimeoutException();
        }
        return Stopwatch.GetElapsedTime(start).TotalMilliseconds;
    }

    /// <summary>Something that moves in every frame, so that the frames are drawn at all.</summary>
    private sealed partial class Turning : Node2D
    {
        public override void _Process(double delta)
        {
            Rotation += (float)delta;
            QueueRedraw();
        }

        public override void _Draw() => DrawRect(new Rect2(300, 0, 200, 200), Colors.Orange);
    }
}
