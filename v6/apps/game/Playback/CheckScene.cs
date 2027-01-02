using Godot;
using Misfits.Core;
using Misfits.Game.Battle;
using Misfits.Game.Fort;
using Misfits.Game.Kit;
using Misfits.Game.Playback.Checks;
using Misfits.Game.Sound;
using Misfits.Quests;
using Misfits.Views;

namespace Misfits.Game.Playback;

/// <summary>
/// A room in which one of them tries a skill at something: three blows drive a spark along a burning bar (D-1103 point 4354; the moving mock, E-0794; when what
/// happens: <see cref="CheckBeats"/>).
/// </summary>
internal sealed partial class CheckScene : StopScene
{
    private const float Beside = 130, FarthestAlong = 1380, ShowsDown = 520, Nearer = .05f;
    private readonly CheckStop _stop;
    private readonly int _by;
    private readonly CurioPicture? _curio;
    private readonly CheckPieces _pieces;
    private readonly CheckHeard? _heard;
    private Loop? _waits;

    public CheckScene(PlayTools tools, CheckStop stop, Line skill) : base(tools, stop, [])
    {
        (_stop, _by, _pieces, _heard) = (stop, tools.PlaceOf(stop.By), new(tools.Kit.Pictures, tools.Sharpness), tools.Heard is { } heard ? new(heard, stop) : null);
        if (stop.Curio is { } picture) Stage.AddBehind(_curio = new(tools.Kit, picture, stop.Where.Picture, stop.About!.Is, stop.Prize is not null, tools.Sharpness));
        if (stop.About?.Sounds.Waits is { } waits) Time.At(0, () => _waits = tools.Heard?.Run(waits, Hearing.Beside));
        LootTile? prize = stop.Prize is { } loot ? new(tools.Kit, loot) { Stands = PrizeStands.Won } : null;
        HazardTile? danger = stop.Hazard is { } hazard ? new(tools.Kit, hazard) : null;
        float line = 1 - (float)stop.Chance.Parts / Share.Whole;
        // Dice for show: the rules have thrown theirs, and the spark only has to end on the right side of the line.
        float ends = stop.IsPassed ? Mathf.Lerp(line, 1, .25f + .7f * Random.Shared.NextSingle()) : line * (.6f + .35f * Random.Shared.NextSingle());
        CheckBand band = new(tools.Kit, tools.Show.Squad[_by], stop, skill, prize ?? (Control)danger!, ends, _pieces);
        CheckBars bars = new(tools.Kit, Stage, tools.Tally, _by, line);

        Actor by = Ours(_by);
        // So that hand or tool is at the thing. Whoever only talks to it keeps a step away.
        (string doing, Vector2? touches) = TouchOf(by);
        (Vector2 At, string? Burst, Color? Colour)? hit = _curio?.HitOf(stop.Skill.Name);
        float reach = touches is { } hand ? by.From(Vector2.Zero, doing, hand).X : 0, edge = _curio is { } there ? there.Left + Math.Min(there.Wide * .16f, 70) : FarthestAlong + Beside;
        // As near to the marked place as leaves most of the thing in sight.
        if (hit is { } marked && _curio is { LiesAcross: false } thing) edge = Math.Clamp(marked.At.X, edge, Math.Max(edge, thing.Left + thing.Wide * .4f));
        float to = Math.Min(FarthestAlong, touches is null ? edge - Beside : edge - reach) - by.Home.X;
        // They go to it while it is talked about (D-1103 point 4350), but not past an envoy who stands there.
        bool isFree = stop.Number > 0 || tools.Show.Envoy is null;
        ComeIn(isFree ? (_by, to) : null);
        if (!isFree) GoesTo(_by, to);
        double begins = At = Math.Max(At, StopsAt(by));
        // Where it is done, on the stage.
        Vector2 stands = by.Home + new Vector2(to, 0), work = hit?.At ?? stands + (touches is { } tip ? by.From(Vector2.Zero, doing, tip) : new(Beside, -by.Tall * by.Centimetre * .55f));
        Time.At(begins, () => tools.Heard?.Say(tools.Show.Squad[_by].Voice?.Name, "leave-it-to-me"));
        CheckActing.Lay(Time, begins, by, stop.How.Pose);
        _heard?.Lay(Time, begins);
        Shows(begins, band, bars, by, stands, work);
        foreach (double blow in CheckBeats.Hits) Time.At(begins + blow, () => Bites(work, hit?.Burst, hit?.Colour));
        Time.At(begins + CheckBeats.Last + CheckBeats.Says, () =>
        {
            tools.Log.Tried(tools.Show.Squad[_by].Name, skill, stop.IsPassed);
            if (!stop.IsPassed) prize?.Stands = PrizeStands.Lost;
            danger?.Happens = !stop.IsPassed;
            // What is won is theirs when it has landed in the strip.
            if (!stop.IsPassed || stop.Prize is null) tools.Tally.Decides(stop.IsPassed);
        });
        At = begins + CheckBeats.Last;
        Time.At(At, Answer);
        if (_curio is { } curio) Time.Over(At, stop.IsPassed ? .12 : .45, share => { if (stop.IsPassed) curio.Done = share; else curio.Shakes = (1 - share) * MathF.Sin(share * 46) * 13; });
        Time.At(At + .5, () => by.Take(stop.IsPassed ? "celebrate" : stop.Hazard is null ? "sad" : "surprised"));
        Brings(At + CheckBeats.Says, work);
        At = begins + CheckBeats.Leaves;
        Time.Step(begins + CheckBeats.Last + CheckBeats.Says, At);
        Time.At(At, () => by.Take("idle"));
        LastsUntil(begins + CheckBeats.All);
        // What they say about it comes as the band goes. Nobody walks back: all go on from where they are.
        GoOn();
    }

    /// <summary>Light, bits, band and the eye that looks on: all of it follows from the moment alone.</summary>
    /// <param name="stands">Where whoever tries it stands.</param>
    /// <param name="work">Where it is done.</param>
    private void Shows(double begins, CheckBand band, CheckBars bars, Actor by, Vector2 stands, Vector2 work)
    {
        Rect2 thing = _curio is { } there ? new(there.Left + there.Wide * .15f, there.Middle.Y - there.High * .35f, there.Wide * .7f, there.High * .7f) : new(work - new Vector2(60, 60), new(120, 120));
        // Somebody in it: nothing splinters, and it is shaken but little.
        bool isSomebody = _stop.About is { Is: CurioIs.Person } or { Voice: not null };
        float hard = Math.Min(isSomebody ? .3f : 1, _heard?.Shakes ?? .6f);
        (Vector2 Hilt, Vector2 Tip)? blade = by.Marks.Weapon("windup") is { } weapon && _stop.How.Pose == CurioPose.Attack ? (by.From(stands, "windup", weapon.Held.Grip), by.From(stands, "windup", weapon.Held.Tip)) : null;
        bool isWood = !isSomebody && _stop.About?.Sounds.Struck == "wood" && _stop.How.Pose is CurioPose.Attack or CurioPose.Work && hard >= .8f;
        Vector2 hand = by.From(stands, "idle", by.Marks.Point("idle", "handR") ?? Vector2.Zero), between = new((stands.X + thing.GetCenter().X) / 2, BattleStage.Floor - 240);
        CheckGlow glow = new(work, thing.GetCenter(), between, blade ?? (hand, hand), hard, _stop.IsPassed, _pieces.Bursts);
        CheckBits bits = new(CheckShowers.InTheRoom(work, thing, _stop.Skill.Name is "melee" or "survival" ? blade : null, hard, isWood, _stop.IsPassed), _pieces.Chips);
        ColorRect flash = new() { Size = new(BattleStage.Wide, BattleStage.High), Color = new("#fff6d8"), Modulate = Colors.Transparent, MouseFilter = MouseFilterEnum.Ignore };
        foreach (Node one in new Node[] { glow, bits, flash, bars, band }) Front.Later(one);
        Time.At(begins, () =>
        {
            Stage.AddOver(glow);
            Stage.AddOver(bits);
            foreach (CanvasItem one in new CanvasItem[] { flash, bars, band }) Front.AddChild(one);
        });
        Time.Over(begins, CheckBeats.All, share =>
        {
            double now = share * CheckBeats.All;
            (glow.Now, bits.Now, band.Now, bars.Roll) = (now, now, now, band.Roll);
            bars.Modulate = new(1, 1, 1, Math.Min(CheckBeats.Share(now, 0, .2), 1 - CheckBeats.Share(now, CheckBeats.Leaves, CheckBeats.Lifts)));
            if (_stop.IsPassed) flash.Modulate = new(1, 1, 1, now > CheckBeats.Last + .05 ? .85f * (1 - CheckBeats.Share(now, CheckBeats.Last + .05, .25)) : 0);
            Looks(now, between, hard);
            if (share < 1) return;
            foreach (Node one in new Node[] { glow, bits, flash, bars, band }) one.QueueFree();
        });
    }

    /// <summary>One comes a little nearer, and each blow shakes the picture, the last one most.</summary>
    private void Looks(double now, Vector2 about, float hard)
    {
        float large = 1 + Nearer * (Curves.Lands(CheckBeats.Share(now, .1, .9)) - Curves.Lands(CheckBeats.Share(now, CheckBeats.Leaves - .05, CheckBeats.All - CheckBeats.Leaves + .05)));
        Vector2 shaken = Vector2.Zero;
        int hit = Array.FindLastIndex(CheckBeats.Hits, one => now >= one);
        if (hit >= 0)
        {
            float since = (float)(now - CheckBeats.Hits[hit]), far = (hit switch { 0 => 9, 1 => 14, _ => _stop.IsPassed ? 30 : 16 }) * CheckShowers.Larger * hard * MathF.Exp(-since * (hit == 2 ? 6 : 11));
            shaken = new(MathF.Sin(since * 95) * far, MathF.Cos(since * 83) * far * .6f);
            large += (hit switch { 0 => .012f, 1 => .02f, _ => .045f }) * hard * MathF.Exp(-since * 8);
        }
        Stage.Look(now >= CheckBeats.All ? 1 : large, about, now >= CheckBeats.All ? Vector2.Zero : shaken);
    }

    /// <summary>What comes off the thing itself, as it is marked on its picture.</summary>
    private void Bites(Vector2 at, string? burst, Color? colour)
    {
        if (burst is null) return;
        Vector2 size = new(90, 70);
        Stage.Air.Play(new(burst, new(at - size / 2, size), BattleStage.Centimetre) { IsStruck = true, IsBlow = true, Colour = colour });
    }

    /// <summary>A prize is launched, somebody learns, is healed or hurt.</summary>
    private void Brings(double at, Vector2 work)
    {
        if (_stop is { IsPassed: true, Prize: { } won })
            LastsUntil(Launched.Fly(Tools, Time, Front, won, at, _curio?.Middle ?? work, new(Math.Clamp(_curio?.Middle.X ?? work.X, 300, BattleStage.Wide - 300), ShowsDown), () =>
            {
                Tools.Tally.Decides(isWon: true);
                if (won is { Kind: LootKind.Gold, HowMuch: { } gold }) Tools.Tally.Finds(gold);
            }));
        if (_stop.Xp is { } xp) Gain(_by, new(Tools.Kit, "company-numbers/experience", $"{Numbers.Change(xp)} {Tools.Kit.Book.Say(Line.Of("playback/xp"))}"), "xp-counts", at + .5);
        foreach (int place in Places) if (_stop.HpAfter[place] - _stop.Hp[place] is var change && change != Amount.Zero)
        {
            Time.At(at + .3, () => Tools.Tally.Has(place, _stop.HpAfter[place]));
            Gain(place, new(Tools.Kit, "company-numbers/hp", Numbers.Change(change), isBad: change < Amount.Zero), change < Amount.Zero ? "wounded" : "healed", at + .3);
        }
    }

    public override void _ExitTree()
    {
        _waits?.End();
        _heard?.Dispose();
        _pieces.Dispose();
    }

    /// <summary>In which picture they do it, and what of it touches the thing. None: nothing does.</summary>
    private (string Pose, Vector2? At) TouchOf(Actor by) => _stop.How.Pose switch
    {
        CurioPose.Attack => ("attack", by.Marks.Weapon("attack")?.Held.Tip ?? by.Marks.Point("attack", "handR")),
        CurioPose.Work => ("work-b", by.Marks.Poses["work-b"].Contact is { } lands ? by.Marks.In("work-b", lands.At) : by.Marks.Point("work-b", "handR")),
        _ => ("idle", null),
    };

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
