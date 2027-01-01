using Godot;

namespace Misfits.Game.People;

/// <summary>
/// How a movement goes from one picture (0) to the other (1), second by second: the accepted timings (D-1103 point 2123, experiments/E-0634 page/acts.js).
/// Less than 0 is winding up, more than 1 is going too far.
/// </summary>
internal static class Strokes
{
    /// <summary>One blow at work and back, and one slow stroke: stirring, wringing.</summary>
    public const float Blow = 1.5f, Slow = 2.1f;
    public const float Changes = .28f, WindsUp = .17f, Coils = .33f, Strikes = .08f, Settles = .6f;
    private const float Back = -.1f, Coil = -.16f;
    // When the hammer begins to fall, lands, rests, and when it is lifted again.
    private const float Falls = .42f, Lands = .52f, Rests = .6f, Lifts = .95f, Lifted = .36f;
    /// <summary>When the other drawing is seen: the blow bites.</summary>
    public const float Bites = .502f, Turned = Stirs / 2;
    private const float Stirs = .55f, Turns = 1.05f, Stays = .5f, Over = .05f;

    /// <summary>Holds, strikes at once, stops short, and lifts slowly.</summary>
    public static float OfBlow(float now) => now switch
    {
        < Falls => Back * Even(now / Falls),
        < Lands => Mathf.Lerp(Back, 1, Cube((now - Falls) / (Lands - Falls))),
        < Rests => 1,
        < Lifts => 1 + .1f * MathF.Sin((now - Rests) / (Lifts - Rests) * 9) * MathF.Exp(-(now - Rests) / (Lifts - Rests) * 4),
        _ => 1 - Even(Even(Math.Min(1, (now - Lifts) / Lifted))),
    };

    /// <summary>To and fro between its two ends.</summary>
    public static float OfSlow(float now) => now switch
    {
        < Stirs => Even(now / Stirs),
        < Turns => 1 + Over * MathF.Sin((now - Stirs) / Stays * MathF.PI),
        < Turns + Stirs => 1 - Even((now - Turns) / Stirs),
        _ => -Over * MathF.Sin((now - Turns - Stirs) / Stays * MathF.PI),
    };

    public static float OfChange(float now) => Even(Math.Min(1, now / Changes));
    public static float OfWindUp(float now) => Out(Math.Min(1, now / WindsUp));
    /// <summary>The weapon is drawn back a little further before it falls.</summary>
    public static float OfCoil(float now) => Coil * Out(Math.Min(1, now / Coils));
    public static float OfStrike(float now) => now < Strikes ? Mathf.Lerp(Coil, 1, .3f * Cube(now / Strikes) + .7f * now / Strikes) : OfJolt(now - Strikes);
    /// <summary>It is there at once and trembles to a stop.</summary>
    public static float OfJolt(float now) => 1 + .1f * MathF.Exp(-now * 7) * MathF.Cos(now * 16);

    private static float Even(float share) => share * share * (3 - 2 * share);
    private static float Cube(float share) => share * share * share;
    private static float Out(float share) => 1 - Cube(1 - share);
}
