using Godot;
using Misfits.Game.Battle;
using Misfits.Game.Fort;
using Misfits.Views;

namespace Misfits.Game.Playback;

/// <summary>Inside the fort's gate, where they come home; the land is seen through it (docs/design/land-and-sky.md, "The Gate view").</summary>
/// <param name="squad">Where each of them stands, as a share of the page's width.</param>
internal abstract partial class GateScene(PlayTools tools, IEnumerable<float> squad) : Scene(tools, PlaceOf(tools), [], step: "step-dirt", Land(tools), Stands(squad))
{
    /// <summary>They are as large against the Gate as in the picture loot/quest-end.</summary>
    private const float Centimetre = 2.55f;

    protected override bool HasBars => false;

    private static StagePlace PlaceOf(PlayTools tools) => tools.PlaceOf(new SettingView(null, default, [], null) { Building = (new("gate"), tools.Fort.GateTier) });

    private static Standing Stands(IEnumerable<float> squad) => new(Centimetre, [.. squad.Select(share => share * BattleStage.Wide)]) { Floor = BattleStage.Floor };

    /// <summary>The land is laid out for a gate whose floor is where a page without a strip has it.</summary>
    private static Node2D Land(PlayTools tools)
    {
        LandPicture land = new(tools.Kit.Pictures, tools.Kit.Tables, tools.Fort.Land, tools.Fort.Season.Name, gateAt: 0);
        land.LookThroughTheGate(tools.Fort.GateTier, new(BattleStage.Wide, BattleStage.High), tools.Sharpness);
        Node2D higher = new() { Position = new(0, BattleStage.Floor - Standing.FloorOfAPage) };
        higher.AddChild(land);
        return higher;
    }
}
