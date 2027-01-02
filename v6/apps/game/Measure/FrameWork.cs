using System.Diagnostics;
using System.Globalization;
using Godot;

namespace Misfits.Game.Measure;

/// <summary>
/// The work of each frame, from its beginning until it is drawn, and which part of it took how long. What other programs took meanwhile isn't counted.
/// </summary>
internal sealed partial class FrameWork
{
    /// <summary>In milliseconds: what the test's step asked for; what every piece does in every frame; laying out and drawing what changed; handing it to the graphics card.</summary>
    /// <param name="Cleaned">Of all that, how long everything stood still while .NET cleared its memory.</param>
    internal readonly record struct Parts(double Asked, double Processed, double LaidOut, double Handed, double Cleaned)
    {
        public double All => Asked + Processed + LaidOut + Handed;
    }

    private readonly List<Parts> _frames = [];
    private readonly List<(double Own, double Card)> _drawn = [];
    private readonly double[] _at = new double[4];
    private double _cleaned;

    public FrameWork(Node on)
    {
        on.GetTree().ProcessFrame += () => (_at[0], _cleaned) = (Now(), Cleaned());
        on.AddChild(new Mark(() => _at[1] = Now()) { ProcessPriority = int.MinValue });
        on.AddChild(new Mark(() => _at[2] = Now()) { ProcessPriority = int.MaxValue });
        RenderingServer.FramePreDraw += () => _at[3] = Now();
        Rid seen = on.GetViewport().GetViewportRid();
        RenderingServer.ViewportSetMeasureRenderTime(seen, true);
        RenderingServer.FramePostDraw += () => _drawn.Add((RenderingServer.ViewportGetMeasuredRenderTimeCpu(seen) + RenderingServer.GetFrameSetupTimeCpu(), RenderingServer.ViewportGetMeasuredRenderTimeGpu(seen)));
        RenderingServer.FramePostDraw += () => _frames.Add(new(_at[1] - _at[0], _at[2] - _at[1], _at[3] - _at[2], Now() - _at[3], Cleaned() - _cleaned));
    }

    public void Begin()
    {
        _frames.Clear();
        _drawn.Clear();
    }

    public double Longest => _frames.Select(frame => frame.All).DefaultIfEmpty().Max();

    /// <summary>How long most frames take, and how much of that is the graphics card's: when that grows, every step does.</summary>
    public string Usual
    {
        get
        {
            double[] all = [.. _frames.Select(frame => frame.All).Order()], handed = [.. _frames.Select(frame => frame.Handed).Order()];
            return all.Length == 0 ? "no frame" : string.Create(CultureInfo.InvariantCulture, $"mostly {all[all.Length / 2]:0.0}, {handed[handed.Length / 2]:0.0} of it to the card (our own part {Middle(_drawn.Select(one => one.Own)):0.0}, at most {_drawn.Max(one => one.Own):0.0}; the card itself {Middle(_drawn.Select(one => one.Card)):0.0}, at most {_drawn.Max(one => one.Card):0.0})");

            static double Middle(IEnumerable<double> all) => all.Order().ElementAt(all.Count() / 2);
        }
    }

    /// <summary>The frames that took too long, for whoever looks for the reason.</summary>
    public IEnumerable<string> Over(double most) => _frames.Index().Where(frame => frame.Item.All > most).Select(frame => string.Create(CultureInfo.InvariantCulture,
        $"frame {frame.Index}: {frame.Item.All:0} ms (asked for {frame.Item.Asked:0}, every frame's {frame.Item.Processed:0}, laid out and drawn {frame.Item.LaidOut:0}, to the card {frame.Item.Handed:0}; {frame.Item.Cleaned:0} of it clearing memory)"));

    private static double Cleaned() => GC.GetTotalPauseDuration().TotalMilliseconds;

    private static double Now() => Stopwatch.GetTimestamp() * 1000.0 / Stopwatch.Frequency - Stood();

    /// <summary>How long, in milliseconds, the game stood ready and other programs had the processor: Linux counts it. Waiting for the disk or for each other isn't in it.</summary>
    private static double Stood() => double.Parse(File.ReadAllText("/proc/thread-self/schedstat").Split(' ')[1], CultureInfo.InvariantCulture) / 1e6;

    private sealed partial class Mark(Action passes) : Node
    {
        public override void _Process(double delta) => passes();
    }
}
