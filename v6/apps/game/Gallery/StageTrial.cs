using Godot;
using Misfits.Game.Battle;
using Misfits.Game.Kit;
using Misfits.Game.Playback;
using Misfits.Game.Playback.Checks;
using Misfits.Quests;

namespace Misfits.Game.Gallery;

/// <summary>
/// Nine small stages beside each other, for the eye: how large things and enemies are beside one of the squad. <c>--kit=stages@q001-w10-1:q001-r3_q005-r2:dragon-a+dragon-b</c>:
/// a curio in a room, or in a room the enemies who stand there. After the room may stand what somebody does at the curio, and who: <c>:work:orc-man~cooking-2</c>.
/// </summary>
internal sealed partial class StageTrial : Control
{
    private const int InARow = 3;
    private const float Share = 1f / InARow;

    public StageTrial(KitTools kit, string shown)
    {
        foreach ((int number, string one) in shown.Split('_').Index())
        {
            string[] parts = one.Split(':');
            bool isCurio = parts[0].Count(letter => letter == '-') > 1;
            string room = parts[isCurio ? 1 : 0];
            BattleStage stage = new(kit, StagePlace.OnTheWay(room), ["people/" + (isCurio && parts.Length > 3 ? parts[3].Replace('~', '/') : "westerner-man/tailoring-1")], isCurio ? [] : [.. parts[1].Split('+').Select(foe => $"enemies/{foe}")], sharpness: Share)
            {
                Scale = new(Share, Share),
                Position = new Vector2(number % InARow, number / InARow) * new Vector2(BattleStage.Wide, BattleStage.High) * Share,
            };
            AddChild(stage);
            if (!isCurio) continue;
            CurioPicture curio = new(kit, parts[0], room, CurioIs.Thing, isPrize: false, sharpness: Share);
            stage.AddAmong(curio);
            Actor by = stage[new(Fight.Side.Squad, 0)];
            CheckPlace place = CheckPlace.Of(by, curio, parts.Length > 2 ? Enum.Parse<CurioPose>(parts[2], ignoreCase: true) : CurioPose.Talk);
            by.Position = by.Position with { X = place.X };
            by.Take(place.Doing);
            // As the blow lands, not as they wind up for it.
            by.Pass(2);
        }
    }
}
