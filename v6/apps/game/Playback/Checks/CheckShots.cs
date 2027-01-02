using Godot;
using Misfits.Game.Battle;

namespace Misfits.Game.Playback.Checks;

/// <summary>Whoever shoots, throws or casts strikes the thing with what flies, not with their hand (D-1103 point 4756): three times, and each lands with its blow.</summary>
internal sealed class CheckShots
{
    private const int MostAtOnce = 3;
    private const float OneAfterTheOther = .05f, StruckWide = 95;
    /// <summary>Seconds. The way is short: it is slower than in a fight, or nobody would see it.</summary>
    private const double Shortest = .12, Longest = .2;
    private readonly BattleStage _stage;
    private readonly Actor _by;
    private readonly Sheet.Blow _way;
    private readonly Sheet.Flies _what;
    private readonly Element _element;
    private readonly Missiles _missiles;

    private CheckShots(PlayTools tools, BattleStage stage, Actor by, Sheet.Blow way, Element element)
    {
        (_stage, _by, _way, _element, _what) = (stage, by, way, element, way.Flies ?? new("ball", 1, null, null));
        stage.AddChild(_missiles = new(tools.Kit, [_what], tools.Sharpness));
        Flight = Flyer.IsThere(_what) ? Shortest : Math.Clamp(Flyer.Slow(_what) * .5, Shortest, Longest);
    }

    /// <summary>None: they strike with what they hold.</summary>
    public static CheckShots? Of(PlayTools tools, BattleStage stage, Actor by, Element element) =>
        by.Marks.Attack is { IsFromAfar: true } way ? new(tools, stage, by, way.With(element), element) : null;

    /// <summary>So long before a blow lands it leaves their hand.</summary>
    public double Flight { get; }

    /// <param name="to">Where it lands.</param>
    public void Lay(Timeline time, double begins, Vector2 to)
    {
        foreach (double hit in CheckBeats.Hits)
        {
            double lands = begins + hit;
            if (Flyer.IsThere(_what))
            {
                Vector2 size = Vector2.One * StruckWide * BattleStage.Centimetre;
                time.At(lands, () => _stage.Air.Play(new(Flyer.ThereOf(_what), new(to - size / 2, size), BattleStage.Centimetre) { Colour = _element.Full, Pale = _element.Pale, IsBlow = true }));
                continue;
            }
            for (int number = 0; number < Math.Clamp(_what.Count ?? 1, 1, MostAtOnce); number++) Fling(time, lands + (_what.Together ? 0 : number * OneAfterTheOther), to, number);
        }
    }

    private void Fling(Timeline time, double lands, Vector2 to, int number)
    {
        Flyer? flyer = null;
        Vector2 from = default, end = to + new Vector2(0, number * 9 * _by.Centimetre);
        time.At(lands - Flight, () =>
        {
            from = Reach.LeavesFrom(_by, number);
            _stage.Add(flyer = new(_what, _element, _way.Sheds, _by.Centimetre, _missiles));
        });
        time.Over(lands - Flight, Flight, share =>
        {
            flyer!.Fly(from, end, share);
            if (share >= 1) flyer.QueueFree();
        });
    }
}
