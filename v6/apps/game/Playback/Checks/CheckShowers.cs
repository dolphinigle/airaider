using Godot;
using Misfits.Game.Battle;

namespace Misfits.Game.Playback.Checks;

/// <summary>Which bits fly when, as in the accepted mock (E-0794). Dice for what is only seen, never the rules'.</summary>
internal static class CheckShowers
{
    /// <summary>The mock's stage is 1672 points wide.</summary>
    public const float Larger = BattleStage.Wide / 1672f;
    private static readonly Random Dice = new();

    private static float Any(float from, float to) => float.Lerp(from, to, Dice.NextSingle());
    private static Vector2 Towards(float angle, float fast) => Vector2.FromAngle(angle) * fast * Larger;

    /// <summary>In the room: where they strike, and out of what has sprung open.</summary>
    /// <param name="blade">From its hilt to its tip as it is sharpened. None: it isn't.</param>
    /// <param name="hard">How hard they strike, 0 to 1: nobody throws sparks who sews.</param>
    /// <param name="splinters">It is of wood.</param>
    public static IEnumerable<Bit> InTheRoom(Vector2 at, Rect2 thing, (Vector2 Hilt, Vector2 Tip)? blade, float hard, bool splinters, bool isPassed)
    {
        if (blade is var (hilt, tip))
            foreach (double begins in CheckBeats.Ready)
                for (int spark = 0; spark < 26; spark++)
                {
                    float along = Dice.NextSingle();
                    yield return new(begins + along * .2, hilt.Lerp(tip, along), new Vector2(Any(60, 420), Any(-320, 60)) * Larger) { Weight = 900 * Larger, Life = Any(.2f, .5f), Size = Any(1.7f, 3.9f) };
                }
        foreach ((int hit, double begins) in CheckBeats.Hits.Index())
        {
            float much = hit == 2 ? isPassed ? 1.9f : .8f : .8f + hit * .25f;
            // Away from the thing, back to whoever strikes it.
            for (int spark = 0; spark < 46 * much * hard; spark++)
                yield return new(begins, at, Towards(MathF.PI + Any(-1.25f, 1.25f), Any(200, 1050) * (.8f + .2f * much)) - new Vector2(0, 180)) { Weight = 1300 * Larger, Life = Any(.25f, .85f), Size = Any(1.8f, 5.3f) };
            for (int chip = 0; splinters && chip < 13 * much; chip++)
                yield return new(begins, at + new Vector2(Any(-9, 9), Any(-30, 30)), Towards(MathF.PI + Any(-1.2f, 1.1f), Any(160, 620)) - new Vector2(0, 240), BitLook.Chip) { Weight = 1500 * Larger, Life = Any(.6f, 1.1f), Size = Any(24, 58), Turns = Any(-14, 14), Drag = .6f };
            for (int puff = 0; puff < 9 * hard; puff++)
                yield return new(begins, at + new Vector2(Any(-23, 23), Any(-23, 46)), new(Any(-138, 69), Any(-103, -12)), BitLook.Dust) { Life = Any(.5f, 1), Size = Any(30, 62), Drag = 2 };
        }
        if (!isPassed) yield break;
        double opens = CheckBeats.Last + .05;
        for (int spark = 0; spark < 90; spark++)
            yield return new(opens, thing.GetCenter(), Towards(Any(-MathF.PI, MathF.PI), Any(200, 900)) * new Vector2(1, .8f) - new Vector2(0, 138)) { Weight = 500 * Larger, Life = Any(.5f, 1.3f), Size = Any(2, 5.3f) };
        for (int piece = 0; splinters && piece < 7; piece++)
            yield return new(opens, thing.GetCenter() + new Vector2(Any(-69, 69), Any(-103, 103)), new Vector2(Any(-900, 100), Any(-620, -120)) * Larger, BitLook.Debris) { Weight = 1500 * Larger, Life = 1.2f, Size = Any(110, 210), Turns = Any(-11, 11), Drag = .5f };
        for (double late = CheckBeats.Last + .2; late < CheckBeats.Leaves + .25; late += .03)
            yield return new(late, thing.Position + thing.Size * new Vector2(Dice.NextSingle(), Dice.NextSingle()), new(Any(-18, 18), Any(-69, -21))) { Life = Any(.9f, 1.7f), Size = Any(1.5f, 3.3f), Drag = 0, Sways = Any(7, 18) };
    }

    /// <summary>At the bar: the spark throws embers as long as it runs, each blow sprays them, and fire burns where it has passed the line.</summary>
    /// <param name="bar">Where it lies.</param>
    public static IEnumerable<Bit> AtTheBar(Rect2 bar, float line, float ends)
    {
        bool isPassed = ends > line;
        double stops = isPassed ? CheckBeats.Leaves : CheckBeats.Last + .1;
        float X(float share) => bar.Position.X + bar.Size.X * share;
        foreach ((int hit, double begins) in CheckBeats.Hits.Index())
            for (int spark = 0; spark < 26 * (hit == 2 ? isPassed ? 1.9f : .8f : .8f + hit * .25f); spark++)
                yield return Off(begins + .02 + Dice.NextSingle() * .1, Any(0, 1), new Vector2(Any(-520, 160), Any(-420, 160)) * Larger) with { Weight = 700 * Larger, Life = Any(.25f, .6f), Size = Any(1.7f, 4.1f) };
        for (double at = CheckBeats.Hits[0]; at < Math.Min(stops, CheckBeats.Last + .6); at += .007)
            yield return Off(at, Any(.15f, .85f), new Vector2(Any(-260, -20), Any(-190, 40)) * Larger) with { Weight = 260 * Larger, Life = Any(.25f, .7f), Size = Any(1.5f, 3.7f) };
        for (double at = CheckBeats.Hits[0]; at < stops; at += .0042)
        {
            float there = Any(0, CheckBeats.Spark(at, line, ends));
            bool burns = there > line;
            if (!burns && Dice.NextSingle() < .72f) continue;
            yield return new(at, new(X(there), bar.Position.Y + Any(.14f, burns ? .45f : .65f) * bar.Size.Y), new(Any(-30, 30), burns ? Any(-172, -57) : Any(-57, -17)), BitLook.Flame) { Life = Any(.3f, burns ? .62f : .5f), Size = burns ? Any(17, 36) : Any(6, 12), Drag = 0 };
        }
        if (isPassed)
            for (double at = CheckBeats.Last; at < stops; at += .03)
                yield return new(at, new(X(Any(line, ends)), bar.Position.Y), new(Any(-46, 69), Any(-195, -80))) { Weight = -69, Life = Any(.7f, 1.4f), Size = Any(1.5f, 3.2f), Drag = .4f, Sways = Any(9, 25) };
        else
            for (int puff = 0; puff < 46; puff++)
                yield return new(CheckBeats.Last + .1 + Dice.NextSingle() * .5, new(X(Any(0, ends)), bar.Position.Y + 14), new(Any(-18, 18), Any(-103, -41)), BitLook.Smoke) { Life = Any(.7f, 1.5f), Size = Any(16, 39), Drag = .3f };

        Bit Off(double at, float down, Vector2 speed) => new(at, new(X(CheckBeats.Spark(at, line, ends)), bar.Position.Y + bar.Size.Y * down), speed);
    }
}
