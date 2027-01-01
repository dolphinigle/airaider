using Godot;
using Misfits.Game.Battle;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;

namespace Misfits.Game.Playback;

/// <summary>Dread Fog: faces drift through the room behind everybody, come and go (picture midquest-15).</summary>
internal sealed partial class DreadFog : Node2D
{
    /// <summary>Where each bank begins, how large it is, how fast it goes, and when it is thickest.</summary>
    private static readonly (float At, float Down, float Wide, float Speed, float Phase, bool IsTurned)[] Banks = [(1080, -60, 760, -16, 0, false), (240, 40, 620, 12, 2.1f, true), (1560, 130, 520, -9, 4.2f, true)];
    private const float Thick = .42f, Comes = .55f, Far = 900;
    private readonly Ornament[] _banks;
    private float _age;

    public DreadFog(KitTools kit)
    {
        _banks = [.. Banks.Select(bank => new Ornament(kit, "fog-faces") { Size = new(bank.Wide, bank.Wide * 740 / 561), PivotOffset = new(bank.Wide / 2, 0), Scale = new(bank.IsTurned ? -1 : 1, 1) })];
        foreach (Ornament bank in _banks) AddChild(bank);
    }

    public override void _Process(double delta)
    {
        _age += (float)delta;
        foreach ((Ornament shown, var bank) in _banks.Zip(Banks))
        {
            shown.Position = new(Mathf.PosMod(bank.At + _age * bank.Speed + Far, BattleStage.Wide + Far) - Far, bank.Down + MathF.Sin(_age * .4f + bank.Phase) * 22);
            shown.Modulate = new(1, 1, 1, Thick * (.45f + .55f * MathF.Sin(_age * Comes + bank.Phase)));
        }
    }
}
