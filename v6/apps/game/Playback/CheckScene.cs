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
    private const float Beside = 130, FarthestAlong = 1180;
    private const double Goes = .7, Stroke = .95, Footfall = .44, Rolls = 1.9, Answers = .2, Shown = 1.5, Comes = .25;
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
        Step(band);

        Actor by = Ours(_by);
        float to = Math.Min(FarthestAlong, (_curio?.Left ?? FarthestAlong) - Beside) - by.Home.X;
        WalkOne(by, 0, to, Goes, At);
        Steps(At, Goes, to);
        At += Goes;
        Work(by);
        // Dice for show: the rules have thrown theirs, and the spark only has to end on the right side of the line.
        float line = 1 - (float)stop.Chance.Parts / Share.Whole, ends = stop.IsPassed ? Mathf.Lerp(line, 1, .15f + .8f * Random.Shared.NextSingle()) : line * (.1f + .8f * Random.Shared.NextSingle());
        Time.Over(At, Rolls, share => band.Roll = ends * (1 - MathF.Pow(1 - share, 2)));
        At += Rolls;
        Time.At(At, () =>
        {
            band.Ends(stop.IsPassed);
            tools.Heard?.At(stop.IsPassed ? "check-passed" : "check-failed");
            by.Take(stop.IsPassed ? "celebrate" : stop.Hazard is null ? "sad" : "surprised");
            tools.Log.Tried(tools.Show.Squad[_by].Name, skill, stop.IsPassed);
            if (!stop.IsPassed) prize?.Stands = PrizeStands.Lost;
            danger?.Happens = !stop.IsPassed;
            tools.Tally.Decides(stop.IsPassed);
            if (stop is { IsPassed: true, Prize: { Kind: LootKind.Gold, HowMuch: { } gold } }) tools.Tally.Finds(gold);
        });
        Time.At(At + Answers, Answer);
        if (stop.IsPassed && _curio is { } changes) Time.Over(At + Answers, .4, share => changes.Done = share);
        At += Answers;
        if (stop.Xp is { } xp) Gain(_by, new(tools.Kit, "company-numbers/experience", $"{Numbers.Change(xp)} {tools.Kit.Book.Say(Line.Of("playback/xp"))}"), "xp-counts");
        foreach (int place in Places) if (stop.HpAfter[place] - stop.Hp[place] is var change && change != Amount.Zero)
        {
            Time.At(At, () => tools.Tally.Has(place, stop.HpAfter[place]));
            Gain(place, new(tools.Kit, "company-numbers/hp", Numbers.Change(change), isBad: change < Amount.Zero), change < Amount.Zero ? "wounded" : "healed");
        }
        Time.Step(At, At + Shown);
        At += Shown;
        Time.At(At, () =>
        {
            band.QueueFree();
            by.Take("idle");
        });
        WalkOne(by, to, 0, Goes, At);
        At += Goes;
        GoOn();
    }

    public override void _ExitTree() => _waits?.End();

    private void Step(Control band)
    {
        Time.At(At, () =>
        {
            Tools.Heard?.At("check-begins");
            Tools.Heard?.Say(Tools.Show.Squad[_by].Voice?.Name, "leave-it-to-me");
            Front.AddChild(band);
        });
        Time.Over(At, Comes, share => band.Modulate = new(1, 1, 1, share));
    }

    /// <summary>What they do there, stroke by stroke, and what is heard of it.</summary>
    private void Work(Actor by)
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
