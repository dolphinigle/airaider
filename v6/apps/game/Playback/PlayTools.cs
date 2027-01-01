using Misfits.Core;
using Misfits.Game.Battle;
using Misfits.Game.Fort;
using Misfits.Game.Kit;
using Misfits.Game.Sound;
using Misfits.Views;

namespace Misfits.Game.Playback;

/// <summary>What every scene of a watched quest needs.</summary>
/// <param name="Fort">As it was when they left: its gate, its land, its rooms.</param>
/// <param name="Heard">None: it is played without a sound.</param>
/// <param name="Sharpness">How many points of the player's screen one of the stage has.</param>
internal sealed record PlayTools(KitTools Kit, QuestShow Show, FortView Fort, ShowWords Words, Figures Figures, Heard? Heard, float Sharpness)
{
    public IReadOnlyList<string> Squad { get; } = [.. Show.Squad.Select(goer => $"people/{Figures.DrawnAs(goer.Look.Name)}")];

    /// <summary>In the order of the squad.</summary>
    public int PlaceOf(Id<Units.Unit> unit) => Show.Squad.AsEnumerable().Index().First(goer => goer.Item.Unit == unit).Index;

    public StagePlace PlaceOf(SettingView where)
    {
        if (where.Building is not (var kind, var tier)) return StagePlace.OnTheWay(where.Picture!);
        RoomPicture room = new RoomPictures(Kit.Tables).Of(kind, tier, isBelow: false, Fort.Season);
        return new(room.Key, "places/fort/effects", room.Name);
    }
}
