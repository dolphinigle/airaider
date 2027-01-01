using Godot;
using Misfits.Game.Battle;
using Misfits.Game.Fort;
using Misfits.Views;

namespace Misfits.Game.Playback;

/// <summary>Before the fort's gate, where they leave and where they come home; the land is behind it.</summary>
internal abstract partial class GateScene(PlayTools tools) : Scene(tools, PlaceOf(tools), [], step: "step-dirt", Land(tools))
{
    private const float FloorDown = BattleStage.Floor / BattleStage.High - .5f;

    private static StagePlace PlaceOf(PlayTools tools) => tools.PlaceOf(new SettingView(null, default, [], null) { Building = (new("gate"), tools.Fort.GateTier) });

    private static LandPicture Land(PlayTools tools)
    {
        Vector2 page = new(BattleStage.Wide, BattleStage.High);
        LandPicture land = new(tools.Kit.Pictures, tools.Kit.Tables, tools.Fort, middle: 0);
        land.Look(new FortCamera(new(0, -FloorDown * page.Y / FortCamera.Nearest), FortCamera.Nearest), page, tools.Sharpness);
        return land;
    }
}
