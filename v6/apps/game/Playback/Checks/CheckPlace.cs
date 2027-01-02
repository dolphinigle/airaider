using Godot;
using Misfits.Game.Battle;
using Misfits.Quests;

namespace Misfits.Game.Playback.Checks;

/// <summary>
/// Where somebody stands to try a skill at something. Hand or tool ends where the paint of the thing begins at that height, and the body stays clear of all of it
/// (D-1103 point 4685: they stood too close).
/// </summary>
/// <param name="Doing">In which picture they do it.</param>
/// <param name="Touches">What of them is at the thing, in that picture. None: they only talk to it.</param>
/// <param name="X">Where their feet are, on the stage.</param>
internal sealed record CheckPlace(string Doing, Vector2? Touches, float X)
{
    /// <summary>With no curio, where they go; and the last place from which they are seen whole beside what lies there.</summary>
    private const float FarthestAlong = 1380;
    /// <summary>In centimetres: between body and thing at least, and how far a hand lies over its edge, so that it touches.</summary>
    private const float Clear = 14, Over = 3;
    /// <summary>In centimetres: so far beyond the points that are marked on them their body goes.</summary>
    private const float Flesh = 9;
    /// <summary>Of their own height: so far from it whoever talks to it stays.</summary>
    private const float Talking = 1 / 3f;
    /// <summary>A blade goes in a little: of the thing's width, and at most so many centimetres.</summary>
    private const float Bites = .16f, BitesAtMost = 28;

    public static CheckPlace Of(Actor by, CurioPicture? curio, CurioPose pose)
    {
        (string doing, Vector2? touches) = TouchOf(by, pose);
        if (curio is null) return new(doing, touches, FarthestAlong);
        float centimetre = by.Centimetre, tall = by.Tall * centimetre;
        float edge = curio.EdgeBetween(BattleStage.Floor - tall, BattleStage.Floor), body = edge - FrontOf(by, doing) - (touches is null ? tall * Talking : Clear * centimetre);
        if (touches is not { } hand)
        {
            // A lantern or a staff that is held out stays clear of it too.
            float held = by.Marks.Weapon(doing) is { } weapon ? Math.Max(by.From(Vector2.Zero, doing, weapon.Held.Tip).X, by.From(Vector2.Zero, doing, weapon.Held.Grip).X) : 0;
            return new(doing, null, Math.Min(FarthestAlong, Math.Min(body, edge - held - Clear * centimetre)));
        }
        Vector2 reach = by.From(new(0, BattleStage.Floor), doing, hand);
        float over = pose == CurioPose.Attack ? Math.Min(curio.Wide * Bites, BitesAtMost * centimetre) : Over * centimetre;
        return new(doing, hand, Math.Min(FarthestAlong, Math.Min(body, curio.EdgeBetween(reach.Y - Over * centimetre, reach.Y + Over * centimetre) + over - reach.X)));
    }

    /// <summary>How far their body goes before their feet, without what their hands do.</summary>
    private static float FrontOf(Actor by, string doing) =>
        by.Marks.Poses[doing].Points.Where(point => !point.Key.StartsWith("hand", StringComparison.Ordinal)).Max(point => by.From(Vector2.Zero, doing, by.Marks.In(doing, point.Value)).X) + Flesh * by.Centimetre;

    private static (string Doing, Vector2? At) TouchOf(Actor by, CurioPose pose) => pose switch
    {
        CurioPose.Attack => ("attack", by.Marks.Weapon("attack")?.Held.Tip ?? by.Marks.Point("attack", "handR")),
        CurioPose.Work or CurioPose.Reach => ("work-b", by.Marks.Poses["work-b"].Contact is { } lands ? by.Marks.In("work-b", lands.At) : by.Marks.Point("work-b", "handR")),
        _ => ("idle", null),
    };
}
