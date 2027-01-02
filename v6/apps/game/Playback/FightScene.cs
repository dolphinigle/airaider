using Godot;
using Misfits.Core;
using Misfits.Fight;
using Misfits.Game.Battle;
using Misfits.Game.Kit;
using Misfits.Quests;
using Misfits.Views;
using Misfits.Game.Playback.Titles;
using Side = Misfits.Fight.Side;

namespace Misfits.Game.Playback;

/// <summary>A room in which they fight.</summary>
internal sealed partial class FightScene : StopScene
{
    private const double BarsStay = .8, Lies = .3, Vanishes = .45, Speaks = .3, Opens = .35;
    private readonly FightOnStage _fight;
    private readonly BattleRecord? _record;
    private readonly double _begins;
    private readonly Treasure? _treasure;
    private readonly Misfits.Fight.Bout _bout;

    /// <param name="won">The last foe of the quest has fallen.</param>
    public FightScene(PlayTools tools, FightStop stop, Action won) : base(tools, stop, [.. stop.Foes.Select(foe => $"enemies/{foe.Drawn.Name}")])
    {
        _bout = stop.Bout;
        // Behind the last of them their treasure is seen from the beginning.
        if (tools.Show.Stops.SkipWhile(one => one != stop).Skip(1).FirstOrDefault() is TreasureStop guarded) Stage.AddAmong(_treasure = new(tools.Kit, Treasure.StarsOf(guarded)));
        ComeIn();
        FightSounds? sounds = tools.Heard is { } heard ? new(heard, Stage, Sounding(tools, stop)) : null;
        FoeView? boss = stop.Foes.FirstOrDefault(foe => foe.Rank == Rank.Boss);
        BossName? called = boss is null ? null : new(tools.Words.NameOf(boss, tools.Kit.Book) ?? tools.Kit.Book.Say(tools.Show.Foes), _bout.Kind.Name);
        if (boss is not null) Appears(new(tools.Kit, boss, called!, Stage.Heads, tools.Show.Foes, tools.Show.Mods), () => sounds?.Open());
        At = Title.Play(tools, Time, Front, At, "combat-start", tools.Kit.Book.Say(Line.Of("playback/combat-start")));
        (_record, _begins) = (stop.Record, At);
        if (boss is null) Time.At(_begins, () => sounds?.Open());
        FightCast cast = new([.. tools.Show.Squad.Select((goer, place) => new HeroLook(tools.Squad[place], goer.Name, tools.Kit.Book.Say(goer.MoveName), RarityRim.Light(Math.Clamp((goer.Star.Halves + 1) / 2, 1, 5))))], called);
        _fight = new(tools.Kit, Stage, stop.Record, [.. stop.Foes.Select(foe => foe.Struck)], Time, At, sounds, cast, tools.Sharpness) { HasBars = false };
        Time.At(_begins, () => _fight.HasBars = true);
        // Once it is over they talk, and the strip below says how everybody is.
        Time.At(_fight.Ends + BarsStay, () => _fight.HasBars = false);
        _fight.Shows += shown =>
        {
            tools.Tally.Take(shown, _fight.Vitals);
            tools.Log.Take(stop, shown);
            if (shown is { Part: ShownPart.Lands, Blow: ModBroken { IsGone: true } broken } && tools.Show.Mods.FirstOrDefault(mod => mod.Mod == broken.Mod) is { } gone) Breaks(new(tools.Kit, gone));
        };
        At = _fight.Ends;
        if (stop is { IsLast: true, Record.Outcome: Outcome.Won }) Time.At(At, won);
        if (stop.Record.IsWon) Won(stop);
        GoOn();
    }

    public override EnemyPageView? EnemyAt(Vector2 place) => Stage.OneAt(Side.Foes, place) is { } foe ? Tools.Kit.Book.Game?.EnemyPage(_bout.Foes[foe], _bout.Kind, _bout.Level, _bout.Mods) : null;

    /// <summary>The fallen are gone after a moment, what they were worth flies to those who stand, and nothing waits for either.</summary>
    private void Won(FightStop stop)
    {
        Actor[] fallen = [.. stop.Foes.Select((_, foe) => Stage[new(Side.Foes, foe)])];
        Time.Over(At + Lies, Vanishes, share => { foreach (Actor one in fallen) one.Modulate = new(1, 1, 1, 1 - Curves.Leaves(share)); });
        int[] standing = [.. Places.Where(CanMove)];
        if (standing.Length == 0) return;
        Motes motes = Front.Later(new Motes([.. fallen.Select(one => one.Home - new Vector2(0, 60))], [.. standing.Select(place => Ours(place).Home - new Vector2(0, 220))]));
        double begins = At;
        Time.At(begins, () => Front.AddChild(motes));
        Time.Over(begins, Motes.All, share => motes.Now = share * Motes.All);
        Time.At(begins + Motes.First, () => Tools.Heard?.At("xp-counts"));
        Time.At(begins + Motes.All, motes.QueueFree);
        StayUntil(begins + Motes.All);
        if (stop.Gold > Amount.Zero)
        {
            Time.At(begins + Speaks, () => Tools.Tally.Finds(stop.Gold));
            Gain(standing[0], new(Tools.Kit, "company-numbers/gold", Numbers.Change(stop.Gold)), "gold-few", begins + Speaks);
        }
        At += Speaks;
    }

    protected override void Finds(TreasureStop treasure)
    {
        At = Math.Max(At, _fight.Ends + Opens);
        Time.At(At, () => ComesTo(treasure.Number));
        foreach (Spoken line in treasure.Before.AsEnumerable()) Say(line);
        At = _treasure!.Opens(Tools, Time, Front, treasure, At) - .1;
        foreach (Spoken line in treasure.After.AsEnumerable()) Say(line);
    }

    private void Breaks(BrokenMod mod)
    {
        Front.AddChild(mod);
        Time.Over(Time.Now, 1.8, share =>
        {
            mod.Goes = share;
            if (share >= 1) mod.QueueFree();
        });
    }

    /// <summary>The boss is shown alone for as long as it takes to read what he can do.</summary>
    private void Appears(BossAppears boss, Action sounds)
    {
        const double Long = 5.2, Comes = .3, Goes = .2;
        double begins = At;
        boss.In = 0;
        Front.AddChild(boss);
        Time.At(begins, () =>
        {
            sounds();
            Stage.Veil.Look = VeilLook.Night;
            Stage.Veiled([]);
        });
        Time.Over(begins, Comes, share => Stage.Veil.In = boss.In = share);
        Time.Over(begins, Long, share => boss.TimeLeft = 1 - share);
        Time.Step(begins, begins + Long);
        Time.Over(begins + Long, Goes, share =>
        {
            Stage.Veil.In = 1 - share;
            boss.Goes(share);
            if (share < 1) return;
            // His bar stays where it came in with him.
            _fight.HasBossBar = true;
            boss.QueueFree();
        });
        At = begins + Long + Goes;
    }

    public override bool IsFighting => Time.Now >= _begins && Time.Now < _fight.Ends;

    /// <summary>Only the blows are slower: what comes before and after them keeps its pace (D-1103 points 4350, 4597).</summary>
    public override double Rate => IsFighting ? _fight.Rate : 1;

    public override void Pass(double seconds)
    {
        base.Pass(seconds);
        _fight.Pass(seconds);
    }

    public override bool SkipFight()
    {
        if (Time.Now >= _fight.Ends) return false;
        Tools.Heard?.IsSkipping = true;
        Pass(_fight.Ends - Time.Now);
        Tools.Heard?.IsSkipping = false;
        return true;
    }

    // Whoever is struck down stays down until they go on. What they say before is laid down before there is a fight.
    protected override bool CanMove(int place) => _record?.Squad[place].IsDown != true;

    private static Dictionary<Who, FighterHeard> Sounding(PlayTools tools, FightStop stop) =>
        tools.Show.Squad.AsEnumerable().Index().Select(goer => (new Who(Side.Squad, goer.Index), new FighterHeard(goer.Item.Attack) { Voice = goer.Item.Voice?.Name }))
            .Concat(stop.Foes.AsEnumerable().Index().Select(foe => (new Who(Side.Foes, foe.Index), new FighterHeard(foe.Item.Attack) { Struck = foe.Item.Struck, Under = foe.Item.Under, Cry = foe.Item.Cry, IsBoss = foe.Item.Rank == Rank.Boss })))
            .ToDictionary(one => one.Item1, one => one.Item2);
}
