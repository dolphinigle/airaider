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

    private static Standing Stands(IEnumerable<float> squad) => new(Centimetre, [.. squad.Select(share => share * BattleStage.Wide)]);

    private static LandPicture Land(PlayTools tools)
    {
        LandPicture land = new(tools.Kit.Pictures, tools.Kit.Tables, tools.Fort, middle: 0);
        land.LookThroughTheGate(tools.Fort.GateTier, new(BattleStage.Wide, BattleStage.High), tools.Sharpness);
        return land;
    }
}
