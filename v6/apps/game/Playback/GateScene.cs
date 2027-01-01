using Misfits.Game.Battle;
using Misfits.Game.Fort;
using Misfits.Views;

namespace Misfits.Game.Playback;

/// <summary>Inside the fort's gate, where they leave and where they come home; the land is seen through it (docs/design/land-and-sky.md, "The Gate view").</summary>
/// <param name="squad">Where each of them stands, as a share of the page's width.</param>
/// <param name="near">How near one looks as it begins.</param>
internal abstract partial class GateScene(PlayTools tools, IEnumerable<float> squad, float near = 1) : Scene(tools, PlaceOf(tools), [], step: "step-dirt", Land(tools, near), Stands(squad, near), near)
{
    /// <summary>They are as large against the Gate as in the picture loot/quest-end.</summary>
    private const float Centimetre = 2.55f;

    protected override bool HasBars => false;

    private static StagePlace PlaceOf(PlayTools tools) => tools.PlaceOf(new SettingView(null, default, [], null) { Building = (new("gate"), tools.Fort.GateTier) });

    private static Standing Stands(IEnumerable<float> squad, float near) => new(Centimetre, [.. squad.Select(share => (.5f + (share - .5f) / near) * BattleStage.Wide)]);

    private static LandPicture Land(PlayTools tools, float near)
    {
        LandPicture land = new(tools.Kit.Pictures, tools.Kit.Tables, tools.Fort, middle: 0);
        land.LookThroughTheGate(tools.Fort.GateTier, new(BattleStage.Wide, BattleStage.High), tools.Sharpness * near);
        return land;
    }
}
