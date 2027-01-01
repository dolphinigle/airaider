using Godot;
using Misfits.Core;
using Misfits.Game.Battle;
using Misfits.Game.Fort;
using Misfits.Game.Kit;
using Misfits.Game.People;
using Misfits.Game.Sound;
using Misfits.Quests;
using Misfits.Views;

namespace Misfits.Game.Playback;

/// <summary>A room in which one of them tries a skill at something (docs/design/sound.md, "Curios").</summary>
internal sealed partial class CheckScene : StopScene
{
    private const float Beside = 130, FarthestAlong = 1380, ShowsDown = 520;
    private const double Stroke = .6, Footfall = .3, Rolls = 1.2, Shown = .6, Opens = .2;
    private readonly CheckStop _stop;
    private readonly int _by;
    private readonly CurioPicture? _curio;
    private Loop? _waits;

    public CheckScene(PlayTools tools, CheckStop stop, Line skill) : base(tools, stop, [])
    {
        (_stop, _by) = (stop, tools.PlaceOf(stop.By));
        if (stop.Curio is { } picture) Stage.AddBehind(_curio = new(tools.Kit, picture, stop.About!.Is, stop.Prize is not null, tools.Sharpness));
        if (stop.About?.Sounds.Waits is { } waits) Time.At(0, () => _waits = tools.Heard?.Run(waits, Hearing.Beside));
        LootTile? prize = stop.Prize is { } loot ? new(tools.Kit, loot) { Stands = PrizeStands.Won } : null;
        HazardTile? danger = stop.Hazard is { } hazard ? new(tools.Kit, hazard) : null;
        CheckBand band = new(tools.Kit, tools.Show.Squad[_by], stop, skill, prize ?? (Control)danger!);
        CheckBars bars = new(tools.Kit, Stage, tools.Tally, _by, LineOf(stop));

        Actor by = Ours(_by);
        // So that hand or tool is at the thing. Whoever only talks to it keeps a step away.
        (string doing, Vector2? touches) = TouchOf(by);
        (Vector2 At, string? Burst, Color? Colour)? hit = _curio?.HitOf(stop.Skill.Name);
        float reach = touches is { } hand ? by.From(Vector2.Zero, doing, hand).X : 0, edge = _curio is { } there ? there.Left + Math.Min(there.Wide * .16f, 70) : FarthestAlong + Beside;
        // As near to the marked place as leaves most of the thing in sight.
        if (hit is { } marked && _curio is { } thing) edge = Math.Clamp(marked.At.X, edge, Math.Max(edge, thing.Left + thing.Wide * .4f));
        float to = Math.Min(FarthestAlong, touches is null ? edge - Beside : edge - reach) - by.Home.X;
        // They go to it while it is talked about (D-1103 point 4350), but not past an envoy who stands there.
        bool isFree = stop.Number > 0 || tools.Show.Envoy is null;
        ComeIn(isFree ? (_by, to) : null);
        if (!isFree) GoesTo(_by, to);
        // The bar opens as they arrive.
        At = Math.Max(At, StopsAt(by) - Opens);
        Step(band, bars);
        At = Math.Max(At + Opens / 2, StopsAt(by));
        // Where it is done, on the stage.
        Vector2 work = by.Home + new Vector2(to, 0) + (touches is { } tip ? by.From(Vector2.Zero, doing, tip) : new(Beside, -by.Tall * by.Centimetre * .55f));
        Work(by, hit?.At ?? work, hit?.Burst, hit?.Colour);
        Roll(band, bars);
        Time.At(At, () =>
        {
            band.Ends(stop.IsPassed);
            tools.Heard?.At(stop.IsPassed ? "check-passed" : "check-failed");
            by.Take(stop.IsPassed ? "celebrate" : stop.Hazard is null ? "sad" : "surprised");
            tools.Log.Tried(tools.Show.Squad[_by].Name, skill, stop.IsPassed);
            if (!stop.IsPassed) prize?.Stands = PrizeStands.Lost;
            danger?.Happens = !stop.IsPassed;
            // What is won is theirs when it has landed in the strip.
            if (!stop.IsPassed || stop.Prize is null) tools.Tally.Decides(stop.IsPassed);
            Stage.Air.Play(new(stop.IsPassed ? "magic" : "smoke", new(work - new Vector2(60, 60), new(120, 120)), BattleStage.Centimetre) { IsBlow = true, IsStruck = true });
        });
        double lands = Brings(work);
        Time.Step(At, At + Shown);
        Time.At(At + Shown, () =>
        {
            band.QueueFree();
            bars.QueueFree();
            by.Take("idle");
        });
        // What they say about it comes as the bar goes, or as the prize does, and nobody walks back: all go on from where they are.
        At = Math.Max(At + Shown, lands - .2);
        GoOn();
    }

    /// <summary>From there on it is passed.</summary>
    private static float LineOf(CheckStop stop) => 1 - (float)stop.Chance.Parts / Share.Whole;

    /// <summary>The spark runs along the bar.</summary>
    private void Roll(CheckBand band, CheckBars bars)
    {
        // Dice for show: the rules have thrown theirs, and the spark only has to end on the right side of the line.
        float line = LineOf(_stop), ends = _stop.IsPassed ? Mathf.Lerp(line, 1, .15f + .8f * Random.Shared.NextSingle()) : line * (.1f + .8f * Random.Shared.NextSingle());
        // It slows down towards its end, where everybody looks.
        Time.Over(At, Rolls, share => band.Roll = bars.Roll = ends * Curves.Lands(share));
        At += Rolls;
        Time.Over(At, .6, share => band.Settles = share);
    }

    /// <summary>What comes of it: the thing changes or refuses, a prize is launched, somebody learns, is healed or hurt.</summary>
    /// <returns>When a prize is in the strip. 0: there is none.</returns>
    private double Brings(Vector2 work)
    {
        Time.At(At, Answer);
        if (_stop.IsPassed && _curio is { } changes) Time.Over(At, .4, share => changes.Done = share);
        if (!_stop.IsPassed && _curio is { } refuses) Time.Over(At, .45, share => refuses.Shakes = (1 - share) * MathF.Sin(share * 46) * 13);
        double lands = 0;
        if (_stop is { IsPassed: true, Prize: { } won })
            lands = Launched.Fly(Tools, Time, Front, won, At, _curio?.Middle ?? work, new(Math.Clamp(_curio?.Middle.X ?? work.X, 300, BattleStage.Wide - 300), ShowsDown), () =>
            {
                Tools.Tally.Decides(isWon: true);
                if (won is { Kind: LootKind.Gold, HowMuch: { } gold }) Tools.Tally.Finds(gold);
            });
        LastsUntil(lands);
        if (_stop.Xp is { } xp) Gain(_by, new(Tools.Kit, "company-numbers/experience", $"{Numbers.Change(xp)} {Tools.Kit.Book.Say(Line.Of("playback/xp"))}"), "xp-counts", At);
        foreach (int place in Places) if (_stop.HpAfter[place] - _stop.Hp[place] is var change && change != Amount.Zero)
        {
            Time.At(At, () => Tools.Tally.Has(place, _stop.HpAfter[place]));
            Gain(place, new(Tools.Kit, "company-numbers/hp", Numbers.Change(change), isBad: change < Amount.Zero), change < Amount.Zero ? "wounded" : "healed", At + .15);
        }
        return lands;
    }

    public override void _ExitTree() => _waits?.End();

    private void Step(Control band, Node2D bars)
    {
        Time.At(At, () =>
        {
            Tools.Heard?.At("check-begins");
            Tools.Heard?.Say(Tools.Show.Squad[_by].Voice?.Name, "leave-it-to-me");
            Front.AddChild(bars);
            Front.AddChild(band);
        });
        Time.Over(At, Opens, share => band.Modulate = bars.Modulate = new(1, 1, 1, share));
    }

    /// <summary>In which picture they do it, and what of it touches the thing. None: nothing does.</summary>
    private (string Pose, Vector2? At) TouchOf(Actor by) => _stop.How.Pose switch
    {
        CurioPose.Attack => ("attack", by.Marks.Weapon("attack")?.Held.Tip ?? by.Marks.Point("attack", "handR")),
        CurioPose.Work => ("work-b", by.Marks.Poses["work-b"].Contact is { } lands ? by.Marks.In("work-b", lands.At) : by.Marks.Point("work-b", "handR")),
        _ => ("idle", null),
    };

    /// <summary>What they do there, stroke by stroke, and what is heard of it.</summary>
    /// <param name="at">Where it is done.</param>
    /// <param name="burst">What comes off it there at each stroke. None: nothing does.</param>
    private void Work(Actor by, Vector2 at, string? burst, Color? colour)
    {
        string? sound = _stop.How.Work;
        bool runsOn = sound is not null && Hearing.RunsOn(Tools.Heard?.About(sound)?.Plays);
        float loud = Hearing.Of(_stop.How.Loud);
        switch (_stop.How.Pose)
        {
            case CurioPose.Attack:
                for (double gone = 0; gone + Stroke <= Rolls; gone += Stroke)
                {
                    Time.At(At + gone, () => by.Take("windup"));
                    Time.At(At + gone + Stroke / 2, () => by.Take("attack"));
                }
                break;
            case CurioPose.Talk or CurioPose.Angry:
                Time.At(At, () =>
                {
                    by.Take(_stop.How.Pose == CurioPose.Talk ? "talk" : "angry");
                    by.IsSpeaking = true;
                });
                for (double gone = Stroke / 2; gone < Rolls; gone += Stroke) Time.At(At + gone, Stroked);
                break;
            case CurioPose.Walk:
                Time.Over(At, Rolls, share => by.Walk((float)(share * Rolls / Footfall)));
                break;
            default:
                Time.At(At, () =>
                {
                    by.Pace = (float)(Strokes.Blow / Stroke);
                    by.Take("work");
                });
                break;
        }
        // A stroke is heard when it is seen.
        Time.At(At, () => by.Changed += IsSeen);
        Time.At(At + Rolls, () =>
        {
            by.Changed -= IsSeen;
            by.IsSpeaking = false;
        });
        if (!runsOn) return;
        Loop? heard = null;
        Time.At(At, () => heard = Tools.Heard?.Run(sound!, loud));
        Time.At(At + Rolls, () => heard?.End());

        void IsSeen(string pose)
        {
            if (pose is "work-b" or "walk-b" or "attack") Stroked();
            if (pose == "attack") Tools.Heard?.Play($"struck/{_stop.About?.Sounds.Struck ?? "wood"}", loud);
        }

        void Stroked()
        {
            if (sound is not null && !runsOn) Tools.Heard?.Play(sound, loud);
            if (burst is null) return;
            Vector2 size = new(90, 70);
            Stage.Air.Play(new(burst, new(at - size / 2, size), BattleStage.Centimetre) { IsStruck = true, IsBlow = true, Colour = colour });
        }
    }

    /// <summary>What the curio says to it: a sound of its own, an animal's cry, a grunt (D-1103 point 4123).</summary>
    private void Answer()
    {
        _waits?.End();
        if (_stop.IsPassed) Tools.Heard?.Play(_stop.How.Done, Hearing.Of(Units.Loudness.Normal));
        if (_stop.About is not { } about) return;
        if (!_stop.IsPassed) Tools.Heard?.Play(about.Sounds.Cry, Hearing.Of(Units.Loudness.Normal));
        else if (about.Sounds.After is { } after) _waits = Tools.Heard?.Run(after, Hearing.Beside);
        if (about.Voice is not { } voice) return;
        string how = !_stop.IsPassed || _stop.Prize?.Kind == LootKind.Captive ? "grumble" : _stop.Hazard is null ? "glad" : "calmed";
        Tools.Heard?.Say($"curio-{voice.Manner.ToString().ToLowerInvariant()}-{(voice.Gender == Units.Gender.Man ? "him" : "her")}", how, cutsIn: true);
    }
}
