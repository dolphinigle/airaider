using Godot;
using Misfits.Fight;
using Misfits.Game.Effects;
using Side = Misfits.Fight.Side;
using Time = Misfits.Fight.Time;

namespace Misfits.Game.Battle;

/// <summary>
/// Turns the record of a fight into what is seen: one blow after the other, each a wind-up, a strike, a moment in which it is held, and the way back. It only
/// shows what the record says and decides nothing (docs/design/particles.md section 7).
/// </summary>
internal sealed class Director
{
    // Seconds. The blow's own are those of the accepted live page (D-1103 points 3352, 3398).
    private const float WindUp = .2f, Strikes = .07f, Back = .18f, HeldGreat = .42f, HeldMedium = .16f, HeldSmall = .09f, AfterEach = .07f, First = .1f, SlowWhileHeld = .3f, BombFlies = .42f, Helps = .32f, Rises = .45f, OneAfterTheOther = .05f;
    /// <summary>The next one winds up while the last one still goes back (D-1103 point 4350).</summary>
    private const float GoesOn = .4f;
    // Centimetres.
    private const float Overlap = 10, Nearest = 88, HitWide = 95, ShotSteps = 14;
    // Degrees.
    private const float Lifts = 12;
    private const int MostAtOnce = 5;
    private static readonly string[] Limbs = ["handR", "handL", "footR", "footL", "head"];
    private static readonly HashSet<string> FromAfar = ["shoot", "throw", "cast", "breathe", "sound", "creature"];

    private readonly BattleStage _stage;
    private readonly IReadOnlyList<string> _madeOf;
    private readonly Moments? _moments;
    private readonly Missiles _missiles;
    private readonly Timeline _time;
    private readonly FightClock _clock = new();
    private readonly HashSet<Who> _down = [];
    /// <summary>When the next blow may begin, and when the last one had done its work: what it brings about is seen then.</summary>
    private double _next, _done;

    /// <param name="madeOf">What each foe is made of: that flies off when it is struck.</param>
    /// <param name="begins">When on this timeline.</param>
    /// <param name="missiles">The pictures of what flies.</param>
    public Director(BattleStage stage, BattleRecord record, IReadOnlyList<string> madeOf, Timeline time, double begins, Missiles missiles, Moments? moments = null)
    {
        (_stage, _madeOf, _time, _next, _missiles, _moments) = (stage, madeOf, time, begins + First, missiles, moments);
        _done = _next;
        _clock.Mark(begins, Time.Start);
        foreach (Blow blow in record.Blows) Take(blow);
        _clock.Mark(_next, record.Length);
    }

    /// <summary>At the moment it is seen.</summary>
    public event Action<Shown>? Shows;

    /// <summary>When on its timeline.</summary>
    public double Ends => _next;
    /// <summary>How late it is in the fight.</summary>
    public double Clock => _clock.At(_time.Now);

    private void Tell(double when, ShownPart part, Blow blow, int number = 0) => _time.At(when, () => Shows?.Invoke(new(part, blow, number)));

    private void Take(Blow blow)
    {
        // What only happens to somebody, and nobody moves for it, is seen with the blow before it.
        if (blow is Healed or Shielded or StruckBack or Ticked or ModBroken or ClockStarted) Tell(_done, ShownPart.Lands, blow);
        switch (blow)
        {
            case Acted { Struck.Count: > 0 } acted: Strike(acted); break;
            case Acted acted: Help(acted); break;
            case Healed healed: _time.At(_done, () => OnBody(healed.Who, new("magic", default, 0) { Colour = new("#8fe06a"), For = .9f })); break;
            case Shielded shielded: _time.At(_done, () => OnBody(shielded.Who, new("shield", default, 0) { For = .9f })); break;
            case BombThrown bomb: Throw(bomb); break;
            case StruckBack back: HitBack(back); break;
            case Ticked ticked: Tick(ticked); break;
            case Fell fell: Fall(fell); break;
            case Rose rose: Rise(rose, rose.Who); break;
            case StoodUp up: Rise(up, up.Who); break;
        }
    }

    private void Strike(Acted acted)
    {
        Actor by = _stage[acted.By];
        Who[] struck = [.. acted.Struck.Select(one => one.Who)];
        Element element = Element.Of(acted.Element?.Name);
        Sheet.Blow way = by.Marks.Attack ?? new("strike", null, null);
        bool isShot = FromAfar.Contains(way.Way), isGreat = acted.Struck.Any(one => one.Force == Force.Big);
        bool isKill = _moments?.IsKillOfBoss(acted) == true, isFall = _moments is not null && Moments.FellsOneOfOurs(acted);
        float held = isKill ? Moments.Kills : isFall ? Moments.Falls : isGreat ? HeldGreat : acted.Struck.Any(one => one.Force == Force.Medium) ? HeldMedium : HeldSmall;
        _moments?.Announce(acted, _next);
        Actor first = _stage[struck[0]];
        double begins = _next, strikes = begins + WindUp, lands = strikes + (isShot ? FlightOf(way, by, first) : Strikes * .6f);

        Vector2 stands = isShot ? by.Home + new Vector2(Forward(by) * ShotSteps * by.Centimetre, 0) : Reaching(by, first);
        Tell(begins, ShownPart.Begins, acted);
        Tell(strikes, ShownPart.Leaves, acted);
        _clock.Mark(strikes, acted.At);
        _time.At(begins, () =>
        {
            _stage.Forward([.. struck, acted.By]);
            by.Take("windup");
            Smoulder(by, "windup", element, WindUp);
        });
        _time.Over(begins, WindUp * .8f, share => by.Position = by.Home.Lerp(stands, Curves.Lands(share)));
        _time.At(strikes, () =>
        {
            by.Take("attack");
            Smoulder(by, "attack", element, held + .2f);
        });
        // What is shot arrives at whom it strikes from the side it comes from.
        Vector2 end = Striking(by, stands);
        Func<Actor, Vector2> strikesAt = isShot ? one => Inside(one, by.PointOf("chest")) : one => Inside(one, end);
        if (isShot) Shoot(by, struck, way, element, strikes, lands);
        else Sweep(by, stands, way, element, isGreat, strikes, held);
        for (int number = 0; number < struck.Length; number++)
        {
            Hit(acted.Struck[number], by, element, lands + number * AfterEach, held, strikesAt);
            Tell(lands + number * AfterEach, ShownPart.Lands, acted, number);
        }
        double after = lands + (struck.Length - 1) * AfterEach + held;
        if (acted.IsCritical && isGreat || isKill) Critical(() => strikesAt(first), element, lands, isKill ? Moments.Red : held);
        if (isKill) _moments!.KillingBlow(acted.By, acted.Struck.First(one => one.IsKill).Who, lands, strikesAt);
        else if (isFall) _moments!.GoesDown(acted.By, acted.Struck.First(one => one.IsKill && one.Who.Side == Side.Squad).Who, lands);
        _time.Over(after, Back, share =>
        {
            if (share > .25f && by.Pose != "idle" && !_down.Contains(acted.By)) by.Take("idle");
            by.Position = stands.Lerp(by.Home, Curves.Lands(share));
        });
        Tell(after + Back * GoesOn, ShownPart.Ends, acted);
        (_done, _next) = (after, after + Back * GoesOn);
    }

    /// <summary>What the weapon leaves in the air.</summary>
    private void Sweep(Actor by, Vector2 stands, Sheet.Blow way, Element element, bool isGreat, double strikes, float held)
    {
        Trail? trail = null;
        // A sweep hangs in the air while the blow is held; the gleam of a thrust is gone at once.
        bool isSweep = way.Way != "thrust" && by.Marks.Sweep() is { } whole && Math.Abs(whole.Turn) > .5f;
        float thick = (isGreat ? 32 : 19) * by.Centimetre;
        _time.At(strikes, () =>
        {
            Vector2 OnStage(Vector2 at) => by.From(stands, "windup", at);
            if (isSweep && by.Marks.Sweep() is { } swing) trail = Trail.Of(swing, OnStage, thick, element);
            else
            {
                Sheet.Strikes? weapon = by.Marks.Weapon("attack");
                Vector2 to = weapon is null ? by.PointOf("handR") : by.OnStage(weapon.Held.Tip);
                Vector2 from = weapon is not null && way.Way == "thrust" ? by.OnStage(weapon.Held.Grip) : by.From(stands, "windup", by.Marks.Point("windup", "handR") ?? Vector2.Zero);
                trail = Trail.Straight(from, to, thick * .8f, element);
            }
            _stage.Add(trail);
            if (element.Glows is { } glows && by.Marks.Weapon("attack") is { } hot) Scatter(glows == "flame" ? "embers" : glows, by.OnStage(hot.Held.Tip), 40, by.Centimetre);
        });
        _time.Over(strikes, Strikes, share => trail!.Head = share);
        _time.Over(strikes + Strikes + (isSweep ? held * .7f : 0), .22, share =>
        {
            trail!.Fades = share;
            if (share >= 1) trail.QueueFree();
        });
    }

    private void Shoot(Actor by, Who[] struck, Sheet.Blow way, Element element, double leaves, double lands)
    {
        Sheet.Flies what = way.Flies ?? new("ball", 1, null, null);
        if (Flyer.IsThere(what))
            foreach (Who who in struck) _time.At(lands, () => Place(Flyer.ThereOf(what), Inside(_stage[who], by.PointOf("chest")), HitWide, null, element, isBlow: true));
        else
            foreach (Who who in struck)
                for (int number = 0; number < Math.Clamp(what.Count ?? 1, 1, MostAtOnce); number++)
                    Fling(what, element, way.Sheds, by, who, leaves + number * OneAfterTheOther, lands + number * OneAfterTheOther, number);
    }

    /// <summary>One thing flies from them to whom it strikes.</summary>
    private void Fling(Sheet.Flies what, Element element, string? sheds, Actor by, Who who, double leaves, double lands, int number = 0)
    {
        Flyer? flyer = null;
        Vector2 from = default, to = default;
        _time.At(leaves, () =>
        {
            from = by.Pose == "attack" && by.Marks.Poses["attack"].Leaves is { Length: > 0 } hands ? by.OnStage(by.Marks.In("attack", hands[number % hands.Length].At)) : by.Marks.Weapon(by.Pose) is { } weapon ? by.OnStage(weapon.Held.Tip) : by.PointOf("handR");
            to = Inside(_stage[who], by.PointOf("chest")) + new Vector2(0, number * 9 * by.Centimetre);
            _stage.Add(flyer = new(what, element, sheds, by.Centimetre, _missiles));
            if (element.Glows is { } glows) Scatter(glows == "flame" ? "embers" : glows, from, 20, by.Centimetre);
        });
        _time.Over(leaves, lands - leaves, share =>
        {
            flyer!.Fly(from, to, share);
            if (share >= 1) flyer.QueueFree();
        });
    }

    /// <param name="strikesAt">Where on somebody the weapon, or what was shot, is as it lands.</param>
    private void Hit(Struck struck, Actor by, Element element, double lands, float held, Func<Actor, Vector2> strikesAt)
    {
        Actor one = _stage[struck.Who];
        bool isOurs = struck.Who.Side == Side.Squad;
        float away = Forward(by), strong = struck.Force switch { Force.Big => 1.5f, Force.Medium => 1.1f, _ => .75f } * (struck.Match == Match.Resisted ? .6f : 1), back = (struck.Force switch { Force.Big => 44, Force.Medium => 22, _ => 8 }) * one.Centimetre;
        _time.At(lands, () =>
        {
            Vector2 at = strikesAt(one);
            // The sparks go on as the blow went, and a little up.
            float goes = Mathf.RadToDeg((at - by.PointOf("chest")).Angle()) - Lifts * away;
            if (!_down.Contains(struck.Who)) one.Take(isOurs ? "surprised" : "hurt");
            Place($"hit/{element.Name}", at, HitWide * strong, goes, element, isBlow: true);
            if (struck.Match != Match.Resisted) Place(BitsOf(isOurs ? "flesh" : _madeOf[struck.Who.Number]), at, 24, goes - Lifts * away, null, isBlow: false);
            if (struck.Force == Force.Big) Place("dust", new(at.X, BattleStage.Floor), 70, null, null, isBlow: false);
            if (element.Stays is { } stays && struck.Force != Force.Small) OnBody(struck.Who, new(stays, default, 0) { For = .8f });
        });
        _time.Over(lands, struck.Force == Force.Big ? .14 : .07, share => one.White = share < 1 ? .65f : 0);
        _time.Over(lands, .55, share => one.Surround.Ring = 1 - share);
        float leans = (struck.Force == Force.Big ? .2f : struck.Force == Force.Medium ? .09f : .03f) * away;
        _time.Over(lands, .16, share => Throw(Curves.Lands(share)));
        _time.Over(lands + held + .05, .22, share =>
        {
            if (_down.Contains(struck.Who)) return;
            Throw(1 - Curves.Lands(share));
            if (share >= .5f && one.Pose is "hurt" or "surprised") one.Take("idle");
        });
        if (struck.Force != Force.Small) _time.Over(lands, .22, share => _stage.Shake = new Vector2(MathF.Sin(share * 31), MathF.Cos(share * 23)) * (1 - share) * (struck.Force == Force.Big ? 11 : 4));

        void Throw(float share)
        {
            one.Off = new(one.Within(back * away, isOurs ? "surprised" : "hurt") * share, 0);
            one.Lean = leans * share;
        }
    }

    private void Critical(Func<Vector2> at, Element element, double lands, float held)
    {
        _time.At(lands, () =>
        {
            _stage.Lines.Position = at();
            _stage.Lines.Colour = element.Full;
            _stage.Speed = SlowWhileHeld;
        });
        _time.Over(lands, .1, share => _stage.Lines.In = Curves.Lands(share));
        _time.At(lands + held, () => _stage.Speed = 1);
        _time.Over(lands + held, .22, share => _stage.Lines.In = 1 - Curves.Lands(share));
    }

    /// <summary>A move that strikes nobody: it does somebody good.</summary>
    private void Help(Acted acted)
    {
        Actor by = _stage[acted.By];
        double begins = _next;
        Tell(begins, ShownPart.Begins, acted);
        Tell(begins + WindUp, ShownPart.Leaves, acted);
        Tell(begins + WindUp, ShownPart.Lands, acted);
        _clock.Mark(begins + WindUp, acted.At);
        _time.At(begins, () => by.Take("windup"));
        _time.At(begins + WindUp, () =>
        {
            by.Take("attack");
            foreach (Who who in acted.Does.Select(done => done.To).Distinct()) OnBody(who, new("magic", default, 0) { Colour = new("#ffd76a"), For = .9f });
        });
        _time.At(begins + WindUp + Helps, () => by.Take("idle"));
        (_done, _next) = (begins + WindUp, begins + WindUp + Helps);
    }

    /// <summary>A bomb bursts among them, thrown from where the thrower stands.</summary>
    private void Throw(BombThrown bomb)
    {
        Element element = Element.Of(bomb.Element.Name);
        Actor by = _stage[bomb.By];
        Who[] struck = [.. bomb.Struck.Select(one => one.Who)];
        double lands = _next + BombFlies;
        Tell(_next, ShownPart.Leaves, bomb);
        if (struck.Length == 0) Tell(lands, ShownPart.Lands, bomb);
        _clock.Mark(lands, bomb.At);
        if (struck.Length > 0) Fling(new("bomb", 1, "arc", null), element, null, by, struck[struck.Length / 2], _next, lands);
        for (int number = 0; number < struck.Length; number++)
        {
            Hit(bomb.Struck[number], by, element, lands + number * AfterEach / 2, HeldMedium, one => Inside(one, by.PointOf("chest")));
            Tell(lands + number * AfterEach / 2, ShownPart.Lands, bomb, number);
        }
        _done = _next = lands + HeldMedium;
    }

    /// <summary>Whoever struck is hurt by it: a small burst on them, and nothing flies.</summary>
    private void HitBack(StruckBack back) => _time.At(_done, () =>
    {
        if (!_down.Contains(back.Who)) Place("hit/physical", Inside(_stage[back.Who], _stage[back.By].PointOf("chest")), HitWide * .6f, null, Element.Of("physical"), isBlow: true);
    });

    private void Tick(Ticked ticked)
    {
        _time.At(_done, () =>
        {
            if (!_down.Contains(ticked.Who)) Place("blood", _stage[ticked.Who].PointOf("chest"), 20, null, null, isBlow: false);
        });
    }

    private void Fall(Fell fell)
    {
        Who who = fell.Who;
        Actor one = _stage[who];
        float away = who.Side == Side.Squad ? -1 : 1;
        double falls = _done;
        Tell(falls, ShownPart.Lands, fell);
        _time.At(falls, () =>
        {
            _down.Add(who);
            if (who.Side == Side.Foes) one.Take("defeated");
        });
        // Ours have no picture of lying: the surprised one is thrown back and tipped over (D-1103 point 3045).
        _time.Over(falls, .45, share =>
        {
            float gone = Curves.Lands(share);
            one.Off = new((who.Side == Side.Squad ? 50 * one.Centimetre * away : one.Within(14 * one.Centimetre * away, "defeated")) * gone, who.Side == Side.Squad ? -18 * one.Centimetre * gone : 0);
            one.Lean = who.Side == Side.Squad ? 1.35f * away * gone * gone : 0;
        });
        _time.At(falls + .3, () => Place("dust", new(one.Position.X + 30 * away * one.Centimetre, BattleStage.Floor), 90, null, null, isBlow: false));
    }

    private void Rise(Blow blow, Who who)
    {
        Tell(_next, ShownPart.Lands, blow);
        Actor one = _stage[who];
        _time.At(_next, () =>
        {
            _down.Remove(who);
            (one.Off, one.Lean) = (Vector2.Zero, 0);
            one.Take("idle");
            OnBody(who, new("magic", default, 0) { Colour = new("#ffd76a"), For = 1 });
        });
        _done = _next += Rises;
    }

    /// <summary>The weapon, or the hand that casts, has its damage about it.</summary>
    private static void Smoulder(Actor by, string pose, Element element, float seconds)
    {
        if (element.Glows is not { } glows) return;
        Vector2 from, to;
        if (by.Marks.Weapon(pose) is { } weapon) (from, to) = (weapon.Held.At(weapon.Edge), weapon.Held.Tip);
        else from = to = by.Marks.Point(pose, "handR") ?? by.Marks.Point(pose, "chest")!.Value;
        Vector2 start = by.OnStage(from) - by.Position, end = by.OnStage(to) - by.Position;
        const int Pieces = 3;
        for (int piece = 0; piece < Pieces; piece++)
        {
            Vector2 at = start.Lerp(end, (piece + .5f) / Pieces), size = Vector2.One * Math.Max(14 * by.Centimetre, start.DistanceTo(end) / Pieces);
            by.Aura.Play(new(glows, new(at - size / 2, size), by.Centimetre * .8f) { For = seconds, Colour = element.Name == "fire" ? null : element.Full.Lerp(Colors.White, .25f) });
        }
    }

    private void OnBody(Who who, Effect what)
    {
        Actor one = _stage[who];
        Vector2 size = new(62 * one.Centimetre, 105 * one.Centimetre), middle = one.PointOf("chest") - one.Position + new Vector2(0, 14 * one.Centimetre);
        one.Aura.Play(what with { Place = new(middle - size / 2, size), Centimetre = one.Centimetre });
    }

    private void Scatter(string kind, Vector2 at, float wide, float centimetre) => Place(kind, at, wide * centimetre / BattleStage.Centimetre, null, null, isBlow: false, seconds: .18f);

    /// <param name="wide">In centimetres.</param>
    private void Place(string kind, Vector2 at, float wide, float? way, Element? element, bool isBlow, float? seconds = null)
    {
        Vector2 size = Vector2.One * wide * BattleStage.Centimetre;
        _stage.Air.Play(new(kind, new(at - size / 2, size), BattleStage.Centimetre) { Way = way, Colour = element?.Full, Pale = element?.Pale, IsBlow = isBlow, For = seconds });
    }

    /// <summary>The end of the weapon as it lands. Whoever holds none strikes with what reaches farthest: a fist, a foot, the head.</summary>
    private static Vector2 Striking(Actor by, Vector2 stands)
    {
        if (by.Marks.Weapon("attack") is { } weapon) return by.From(stands, "attack", weapon.Held.Tip);
        Vector2[] limbs = [.. Limbs.Select(limb => by.Marks.Point("attack", limb)).OfType<Vector2>().Select(at => by.From(stands, "attack", at))];
        return limbs.Length == 0 ? stands : limbs.MaxBy(at => at.X * Forward(by));
    }

    /// <summary>The nearest point to it that surely lies on them: what strikes may reach beyond them, or end before their cloak (D-1103 point 4350).</summary>
    private static Vector2 Inside(Actor one, Vector2 at)
    {
        Vector2 chest = one.PointOf("chest"), body = new(one.Wide * .2f, one.Tall * one.Centimetre);
        return new(Math.Clamp(at.X, chest.X - body.X, chest.X + body.X), Math.Clamp(at.Y, chest.Y - body.Y * .16f, chest.Y + body.Y * .4f));
    }

    /// <summary>Where they stand so that what strikes reaches whom it strikes.</summary>
    private static Vector2 Reaching(Actor by, Actor one)
    {
        Vector2 tip = by.Marks.Weapon("attack") is { } weapon ? weapon.Held.Tip : by.Marks.Point("attack", "handR") ?? by.Marks.Point("attack", "chest")!.Value;
        Vector2 reach = by.From(Vector2.Zero, "windup", tip + by.Marks.ShiftOf("windup"));
        float least = Nearest * by.Centimetre, far = Math.Max(least, Math.Abs(reach.X) - Overlap * by.Centimetre);
        return new(one.Home.X - Forward(by) * far, by.Home.Y);
    }

    private static double FlightOf(Sheet.Blow way, Actor by, Actor one) => way.Flies is { } what && !Flyer.IsThere(what) ? Flyer.Slow(what) * Math.Abs(by.Home.X - one.Home.X) / BattleStage.Wide + .06 : .08;

    private static string BitsOf(string madeOf) => madeOf switch
    {
        "metal" or "loose-metal" or "hollow-metal" or "coins" => "sparks",
        "stone" or "clay" or "glass" or "ice" or "earth" => "stone chips",
        "bone" or "wood" or "rope" or "paper" => "wood chips",
        "shell" => "shards",
        "leaves" => "leaves",
        "slime" or "liquid" => "splash",
        "spirit" => "mist",
        _ => "blood",
    };

    private static float Forward(Actor one) => one.LooksLeft ? -1 : 1;
}
