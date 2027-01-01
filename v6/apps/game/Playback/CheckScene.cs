using System.Diagnostics;
using Godot;
using Misfits.Core;
using Misfits.Game.Battle;
using Misfits.Game.Fort;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.Sound;
using Misfits.Quests;
using Misfits.Views;

namespace Misfits.Game.Playback;

/// <summary>A room in which one of them tries a skill at something (docs/design/sound.md, "Curios").</summary>
internal sealed partial class CheckScene : StopScene
{
    private const float Beside = 130, FarthestAlong = 1180;
    private const double Goes = .7, Stroke = .6, Rolls = 1.9, Answers = .2, Shown = 1.5, Comes = .25;
    private readonly CheckStop _stop;
    private readonly int _by;
    private readonly CurioPicture? _curio;
    private Loop? _waits;

    public CheckScene(PlayTools tools, CheckStop stop, Line skill) : base(tools, stop, [])
    {
        (_stop, _by) = (stop, tools.PlaceOf(stop.By));
        if (stop.Curio is { } picture) Stage.AddBehind(_curio = new(tools.Kit, picture, stop.About!.Is, stop.Prize is not null, tools.Sharpness));
        if (stop.About?.Sounds.Waits is { } waits) Time.At(0, () => _waits = tools.Heard?.Run(waits, Hearing.Beside));
        CheckBand band = new(tools.Kit, tools.Show.Squad[_by], stop, skill);
        LootCard? prize = stop.Prize is { } loot ? new(tools.Kit, loot, LootCard.Small) : null;
        Control stake = prize ?? (Control)new HazardCard(tools.Kit, stop.Hazard!.Value);
        Step(band, stake);

        Actor by = Ours(_by);
        float to = Math.Min(FarthestAlong, (_curio?.Left ?? FarthestAlong) - Beside) - by.Home.X;
        WalkOne(by, 0, to, Goes, At);
        Steps(At, Goes);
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
            prize?.IsLost = !stop.IsPassed;
        });
        Time.At(At + Answers, Answer);
        if (stop.IsPassed && _curio is { } changes) Time.Over(At + Answers, .4, share => changes.Done = share);
        At += Answers;
        if (stop.Xp is { } xp) Gain(_by, new(tools.Kit, "company-numbers/experience", $"{Numbers.Change(xp)} {tools.Kit.Book.Say(Line.Of("playback/xp"))}"), "xp-counts");
        foreach (int place in Places) if (stop.HpAfter[place] - stop.Hp[place] is var change && change != Amount.Zero)
            Gain(place, new(tools.Kit, "company-numbers/hp", Numbers.Change(change), isBad: change < Amount.Zero), change < Amount.Zero ? "wounded" : "healed");
        Time.Step(At, At + Shown);
        At += Shown;
        Time.At(At, () =>
        {
            band.QueueFree();
            stake.QueueFree();
            by.Take("idle");
        });
        WalkOne(by, to, 0, Goes, At);
        At += Goes;
        GoOn();
    }

    public override void _ExitTree() => _waits?.End();

    private void Step(Control band, Control stake)
    {
        Time.At(At, () =>
        {
            Tools.Heard?.At("check-begins");
            Tools.Heard?.Say(Tools.Show.Squad[_by].Voice?.Name, "leave-it-to-me");
            Front.AddChild(band);
            Front.AddChild(stake);
            stake.Position = new(band.Position.X + band.Size.X + 26, band.Position.Y - 10);
        });
        Time.Over(At, Comes, share => (band.Modulate, stake.Modulate) = (new(1, 1, 1, share), new(1, 1, 1, share)));
    }

    /// <summary>What they do there, stroke by stroke, and what is heard of it.</summary>
    private void Work(Actor by)
    {
        (string first, string then) = _stop.How.Pose switch
        {
            CurioPose.Attack => ("windup", "attack"),
            CurioPose.Talk => ("talk", "talk"),
            CurioPose.Angry => ("angry", "angry"),
            CurioPose.Walk => ("walk", "walk-b"),
            _ => ("work", "work-b"),
        };
        string? sound = _stop.How.Work;
        bool runsOn = sound is not null && Hearing.RunsOn(Tools.Heard?.About(sound)?.Plays);
        float loud = Hearing.Of(_stop.How.Loud);
        int number = 0;
        for (double gone = 0; gone < Rolls; gone += Stroke / 2, number++)
        {
            string pose = number % 2 == 0 ? first : then;
            bool isStroke = number % 2 == 1;
            Time.At(At + gone, () =>
            {
                if (by.Pose != pose) by.Take(pose, like: pose == "attack" ? "windup" : null);
                if (sound is not null && !runsOn && isStroke) Tools.Heard?.Play(sound, loud);
                if (isStroke && _stop.How.Pose == CurioPose.Attack) Tools.Heard?.Play($"struck/{_stop.About?.Sounds.Struck ?? "wood"}", loud);
            });
        }
        if (!runsOn) return;
        Loop? heard = null;
        Time.At(At, () => heard = Tools.Heard?.Run(sound!, loud));
        Time.At(At + Rolls, () => heard?.End());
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

    /// <summary>What happens to them, or doesn't.</summary>
    private sealed partial class HazardCard : Control
    {
        public HazardCard(KitTools kit, Holds hazard)
        {
            (Size, MouseFilter) = (LootCard.Small, MouseFilterEnum.Ignore);
            (string sign, Line says) = LooksOf(hazard);
            AddChild(new Icon(kit, "quest-and-route/" + sign, null) { CustomMinimumSize = Vector2.Zero, Position = new(36, 18), Size = new(78, 78) });
            AddChild(new Words(kit, says, TextSize.Small, Weight.Bold) { Ink = Colours.OnDark, Align = HorizontalAlignment.Center, Wraps = true, Position = new(8, 102), Size = new(Size.X - 16, 78) });
        }

        public override void _Draw()
        {
            StyleBoxFlat plate = new() { BgColor = Colours.Shade, BorderColor = Colours.OutOnDark, AntiAliasing = true };
            plate.SetBorderWidthAll(3);
            plate.SetCornerRadiusAll(14);
            DrawStyleBox(plate, new(Vector2.Zero, Size));
        }

        private static (string Sign, Line Says) LooksOf(Holds hazard) => hazard switch
        {
            Holds.Healing => ("heals", Line.Of("playback/hazard/healing")),
            Holds.Strength => ("item-that-helps-here", Line.Of("playback/hazard/strength")),
            Holds.Gate => ("opens-the-way", Line.Of("playback/hazard/gate")),
            Holds.Wound => ("injury-chance", Line.Of("playback/hazard/wound")),
            Holds.Hurt => ("wounds", Line.Of("playback/hazard/hurt")),
            Holds.Weakness => ("wounds", Line.Of("playback/hazard/weakness")),
            _ => throw new UnreachableException($"Nobody says what {hazard} looks like."),
        };
    }
}
