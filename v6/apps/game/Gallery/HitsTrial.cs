using Godot;
using Misfits.Core;
using Misfits.Fight;
using Misfits.Game.Battle;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Quests;
using Misfits.Units;

namespace Misfits.Game.Gallery;

/// <summary>What is seen where a blow lands, for the eye (D-1103 point 4478): one kind after the other, each as a hit, a strong one and a critical one. <c>--kit=hits</c>. The blows are made up; who strikes whom is not the point.</summary>
internal sealed partial class HitsTrial(KitTools kit) : Control
{
    private const double Each = 5.2 / Director.Goes, Before = .5;
    private static readonly (string Says, string Sheet, string Damage)[] Kinds =
    [
        ("Blade", "westerner-man/two-handed-graceful-1", "physical"),
        ("Blunt", "westerner-man/two-handed-heavy-1", "physical"),
        ("Arrow", "westerner-man/bow-1", "physical"),
        ("Fire", "elf-man/fire-4", "fire"),
        ("Frost", "westerner-man/frost-4", "frost"),
        ("Lightning", "easterner-man/magic-unorthodox-4", "lightning"),
        ("Dark", "easterner-man/dark-3", "dark"),
        ("Holy", "westerner-man/spirit-unorthodox-2", "spirit"),
    ];

    private readonly Bout _bout = SomeCompany.AfterTheWeek("quest").Facts.OfType<FightEnded>().First().Bout;
    private (BattleStage Stage, Timeline Time, FightOnStage Fight)? _shown;
    private double _now;
    private int _at = -1;

    public override void _Process(double delta)
    {
        _now += delta;
        int at = Math.Min((int)(_now / Each), Kinds.Length - 1);
        if (at != _at) Show(Kinds[_at = at]);
        if (_shown is not { } shown) return;
        double on = delta * shown.Fight.Rate;
        shown.Time.Pass(on);
        shown.Stage.Pass(on);
        shown.Fight.Pass(on);
    }

    private void Show((string Says, string Sheet, string Damage) kind)
    {
        foreach (Node old in GetChildren()) old.QueueFree();
        Foe foe = _bout.Foes[0];
        BattleStage stage = new(kit, StagePlace.OnTheWay("q030-r10"), [$"people/{kind.Sheet}"], [$"enemies/{foe.Drawn!.Value.Name}"], sharpness: 1);
        Timeline time = new();
        _shown = (stage, time, new(kit, stage, Record(foe, kind.Damage), ["flesh"], time, Before));
        AddChild(stage);
        AddChild(new Words(kind.Says, TextSize.Key, Weight.Heavy) { Ink = Colours.OnDark, Position = new(60, 40), Size = new(800, 80) });
    }

    private BattleRecord Record(Foe foe, string damage)
    {
        Who by = new(Fight.Side.Squad, 0), who = new(Fight.Side.Foes, 0);
        Amount all = Amount.Of(1000), left = all;
        List<Blow> blows = [new Began(default, _bout with { Squad = [_bout.Squad[0]], Foes = [foe] }, [new(by, all, all), new(who, all, all)])];
        foreach ((Force force, int takes, bool isCritical) in new[] { (Force.Small, 60, false), (Force.Big, 240, false), (Force.Big, 420, true) })
        {
            Amount before = left;
            left -= Amount.Of(takes);
            blows.Add(new Acted(default, by, _bout.Squad[0].Move, new Key<DamageKind>(damage), isCritical, [new(who, Amount.Of(takes), before, left, Match.Usual, Amount.Zero, IsKill: false, force)], []));
        }
        return new(Outcome.Won, default, [.. blows], []);
    }
}
