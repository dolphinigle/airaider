using Misfits.Game.Battle;

namespace Misfits.Game.Playback.Checks;

/// <summary>
/// When what happens as somebody tries their skill: the accepted moving mock (D-1103 point 4354, E-0794). They get ready twice, the band slams in, and each of
/// three blows drives the spark along the bar. Seconds since they stand at the thing.
/// </summary>
internal static class CheckBeats
{
    public const double Falls = .28, Fallen = Falls + .2, Says = .12, Leaves = 4.15, Lifts = .25, All = Leaves + Lifts;
    public static readonly double[] Ready = [.1, .42], Hits = [1, 1.42, 1.95];
    public static double Last => Hits[2];

    /// <summary>Where the spark is, a share of the bar. Each blow drives it on, it brakes, and it trembles until the next one.</summary>
    /// <param name="line">From here on it is passed.</param>
    /// <param name="ends">Where the roll lies.</param>
    public static float Spark(double now, float line, float ends)
    {
        float[] stops = StopsOf(line, ends);
        float at = 0;
        for (int hit = 0; hit < Hits.Length; hit++)
            if (now > Hits[hit]) at = float.Lerp(stops[hit], stops[hit + 1], Curves.Lands(Share(now, Hits[hit], hit == 2 ? .5 : .3)));
        return now > Hits[0] && now < Last ? at + .006f * MathF.Sin((float)now * 50) : at;
    }

    /// <summary>After the second blow it stands just before the line, whatever comes of it. Of a check that can hardly fail the line lies at the very beginning.</summary>
    private static float[] StopsOf(float line, float ends)
    {
        bool isPassed = ends > line;
        float before = isPassed ? Math.Max(line, ends * .3f) : ends;
        return isPassed ? [0, before * .53f, before * .9f, ends] : [0, before * .47f, before * .8f, ends];
    }

    /// <summary>How strongly the last blows are still felt: each begins at 1 and dies away.</summary>
    public static float Felt(double now, float dies) => Hits.Where(hit => now > hit).Sum(hit => MathF.Exp(-(float)(now - hit) * dies));

    /// <summary>How much of it is gone, 0 to 1.</summary>
    public static float Share(double now, double from, double lasts) => (float)Math.Clamp((now - from) / lasts, 0, 1);
}
