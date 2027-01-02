using Misfits.Game.Effects;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;

namespace Misfits.Game.Fortune.Reveal;

/// <summary>The hall where covers are opened, by the company's Prestige: its candles burn, the moon falls in.</summary>
internal sealed partial class Hall : PictureBox
{
    private const float Centimetre = 2.45f;
    private readonly IReadOnlyList<Marks.Mark> _marks;
    private readonly EffectPlayer _moves = new();

    public Hall(KitTools kit, int tier) : base(kit, $"foyers/t{tier}", fills: true)
    {
        _marks = Marks.Of(kit.Tables, "places/foyers/effects", $"t{tier}");
        AddChild(_moves);
    }

    protected override void Placed()
    {
        _moves.Clear();
        foreach (Effect one in Marks.On(Shown!, Lies, Centimetre, _marks, isWorking: false)) _moves.Play(one);
    }
}
