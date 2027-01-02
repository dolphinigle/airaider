using Godot;
using Misfits.Fight;
using Misfits.Game.Kit;
using Side = Misfits.Fight.Side;
using Time = Misfits.Fight.Time;

namespace Misfits.Game.Battle;

/// <summary>What a fighter of ours is shown by when the picture is held for them.</summary>
/// <param name="Move">What their attack is called.</param>
internal sealed record HeroLook(string Sheet, string Name, string Move, Color Rim);

/// <summary>
/// The great moments of a fight: the blow that fells a boss and one of ours who falls, in which everything stands still, and a great move, whose picture
/// lies over the stage while the fight goes on (pictures midquest-4, 5, 6 and 8). The director says when; here is only what is seen. When a move is announced is Claude's: the first
/// critical blow of each of ours that hits hard, once a fight.
/// </summary>
/// <param name="bars">Shows or hides the bars over their heads.</param>
internal sealed class Moments(KitTools kit, BattleStage stage, Timeline time, IReadOnlyList<HeroLook> squad, BossBar? bossBar, BattleRecord record, Action<bool> bars, float sharpness)
{
    /// <summary>So long a killing blow stands in black and red, and so long it is held in all after that.</summary>
    public const float Red = 1.05f, Kills = 2.6f, Falls = 1.05f;
    /// <summary>So long the last blow of a fight without a boss is held (D-1103 point 4453).</summary>
    public const float Wins = .34f;
    private const float Nearer = .05f, ComesNear = .07f, GoesBack = .2f;
    private const float Announces = 1.25f * Director.Goes, ComesIn = .16f, GoesOut = .2f, Settles = .1f, Still = .06f;
    private readonly HashSet<Who> _announced = [];
    private readonly Who[] _bosses = [.. record.Blows.OfType<Began>().Single().Bout.Foes.Index().Where(foe => foe.Item.Rank == Rank.Boss).Select(foe => new Who(Side.Foes, foe.Index))];

    private readonly Acted? _winning = WinningBlowOf(record);

    /// <summary>The blow that fells the last of the foes, where no boss stands. None: the fight is lost, or the last one fell without a blow.</summary>
    public static Acted? WinningBlowOf(BattleRecord record)
    {
        if (!record.IsWon || record.Blows.OfType<Began>().Single().Bout.Foes.Any(foe => foe.Rank == Rank.Boss)) return null;
        return record.Blows.OfType<Acted>().LastOrDefault(acted => acted.By.Side == Side.Squad && acted.Struck.Any(one => one.IsKill && one.Who.Side == Side.Foes)) is { } last
            && !record.Blows.Any(blow => blow.At > last.At && (blow is Rose { Who.Side: Side.Foes } or StruckBack { IsKill: true } or Ticked or BombThrown || blow is Fell { Who.Side: Side.Foes } fell && last.Struck.All(one => one.Who != fell.Who))) ? last : null;
    }

    public bool IsWinning(Acted acted) => ReferenceEquals(acted, _winning);

    /// <summary>It is held for a moment as it lands, from a little nearer: no night, no words, and then it goes on at once.</summary>
    /// <param name="hasLines">A critical hit has lines of its own.</param>
    public void WinningBlow(double lands, Func<Vector2> at, bool hasLines)
    {
        Vector2 about = default;
        time.At(lands, () =>
        {
            about = at();
            if (!hasLines) (stage.Lines.Position, stage.Lines.IsFew) = (about, true);
        });
        if (!hasLines)
        {
            time.Over(lands, ComesNear, share => stage.Lines.In = Curves.Lands(share));
            time.Over(lands + Wins, GoesBack, share => stage.Lines.In = 1 - Curves.Lands(share));
        }
        time.Over(lands, ComesNear, share => stage.Look(1 + Nearer * Curves.Lands(share), about, Vector2.Zero));
        time.Over(lands + Wins, GoesBack, share => stage.Look(1 + Nearer * (1 - Curves.Lands(share)), about, Vector2.Zero));
        Holds(lands, Wins);
    }

    /// <summary>A boss who falls by it, and doesn't get up again.</summary>
    public bool IsKillOfBoss(Acted acted) => acted.By.Side == Side.Squad && acted.Struck.Any(one => one.IsKill && IsForGood(one.Who, acted.At));
    public static bool FellsOneOfOurs(Acted acted) => acted.Struck.Any(one => one.IsKill && one.Who.Side == Side.Squad);

    /// <summary>It is a boss, and this is the last time he falls.</summary>
    private bool IsForGood(Who who, Time when) => _bosses.Contains(who) && !record.Blows.OfType<Rose>().Any(rose => rose.Who == who && rose.At >= when);

    /// <summary>A boss who bled to death or fell by a bomb: nobody's blow is held, but his bar breaks.</summary>
    public void Take(Shown shown)
    {
        if (shown is { Part: ShownPart.Lands, Blow: Fell fell } && IsForGood(fell.Who, fell.At) && bossBar is { Broken: 0 }) time.Over(time.Now, 1.5, share => bossBar.Broken = share);
    }

    /// <summary>A great move has its picture over the stage while it is done: nothing waits for it and nothing gets darker (D-1103 point 4337).</summary>
    public void Announce(Acted acted, double begins)
    {
        if (acted.By.Side != Side.Squad || !acted.IsCritical || acted.Struck.All(one => one.Force != Force.Big) || IsKillOfBoss(acted) || !_announced.Add(acted.By)) return;
        Goes(Made(acted.By, CutInShape.Across), begins, Announces);
    }

    /// <param name="lands">The blow has just landed.</param>
    /// <param name="at">Where on him it lands.</param>
    public void KillingBlow(Who by, Who boss, double lands, Func<Actor, Vector2> at)
    {
        Night(lands, Red, VeilLook.Kills, [boss, by]);
        KillBurst burst = new();
        time.At(lands, () =>
        {
            stage.Add(burst);
            burst.Position = at(stage[boss]);
            bars(false);
            // Black, white and red, and only the blow in gold.
            (stage.Lines.Colour, stage.Lines.Dims) = (Colors.White, false);
        });
        time.Over(lands, Kills, share =>
        {
            burst.Goes = share;
            if (share >= 1) burst.QueueFree();
        });
        CutIn cut = Made(by, CutInShape.Corner);
        Goes(cut, lands + Red, Kills - Red);
        // The comic lines of the blow let go of time when they are gone; it is held on.
        time.At(lands + Red, () =>
        {
            stage.Speed = Still;
            bars(true);
        });
        Holds(lands, Kills);
        if (bossBar is null) return;
        // It makes room for the picture in the corner, and breaks there.
        time.Over(lands + Red, ComesIn, share => bossBar.Aside = share);
        time.Over(lands + Red + ComesIn, 1.8, share => bossBar.Broken = share);
    }

    public void GoesDown(Who by, Who who, double lands)
    {
        Night(lands, Falls, VeilLook.Falls, [who, by]);
        Holds(lands, Falls);
    }

    /// <summary>A moment after the blow everybody stands still.</summary>
    private void Holds(double lands, double lasts)
    {
        time.At(lands + Settles, () => stage.Speed = Still);
        time.At(lands + lasts, () => stage.Speed = 1);
    }

    private CutIn Made(Who who, CutInShape shape)
    {
        CutIn cut = new(kit, squad[who.Number], shape, sharpness);
        stage.AddChild(cut);
        return cut;
    }

    private void Goes(CutIn cut, double begins, double lasts)
    {
        // Over the bars, which were laid down after it.
        time.At(begins, () => stage.MoveChild(cut, -1));
        time.Over(begins, ComesIn, share => cut.In = Math.Max(.01f, Curves.Lands(share)));
        time.Over(begins + lasts - GoesOut, GoesOut, share =>
        {
            cut.Gone = share;
            if (share >= 1) cut.QueueFree();
        });
    }

    private void Night(double begins, double lasts, VeilLook look, Who[] about)
    {
        time.At(begins, () =>
        {
            stage.Veil.Look = look;
            stage.Veiled(about);
        });
        time.Over(begins, .05, share => stage.Veil.In = share);
        time.Over(begins + lasts - .18, .18, share => stage.Veil.In = 1 - share);
    }
}
