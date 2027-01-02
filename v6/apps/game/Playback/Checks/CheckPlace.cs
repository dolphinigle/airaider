using Godot;
using Misfits.Game.Battle;
using Misfits.Quests;

namespace Misfits.Game.Playback.Checks;

/// <summary>
/// Where somebody stands to try a skill at something. Only a blow touches it: the weapon goes in a little. At work, as they reach for it, talk, shoot or cast,
/// nothing of them lies on it, hand and tool included (D-1103 points 4685, 4738, 4756).
/// </summary>
/// <param name="Doing">In which picture they do it.</param>
/// <param name="Work">Where it happens, on the stage: under the weapon, or at the painted edge of the thing before them.</param>
/// <param name="X">Where their feet are, on the stage.</param>
internal sealed record CheckPlace(string Doing, Vector2 Work, float X)
{
    /// <summary>With no curio, where they go; and the last place from which they are seen whole beside what lies there.</summary>
    private const float FarthestAlong = 1380;
    /// <summary>In centimetres, between the thing and all that is painted of them: at work, and for what is shot or cast, which has to be seen flying.</summary>
    private const float Clear = 20, Flies = 70;
    /// <summary>Of their own height: so far from it the body of whoever talks to it stays, and how high they look.</summary>
    private const float Talking = 1 / 3f, Looking = .6f;
    /// <summary>A weapon goes in a little: of the thing's width, and at most so many centimetres. And how much of its edge is looked at, above the tip and below.</summary>
    private const float Bites = .16f, BitesAtMost = 28, Around = 6;

    private static readonly string[] Afterwards = ["celebrate", "sad", "surprised"], Limbs = ["handR", "handL", "footR", "footL", "head", "mouth", "crown"];

    public static CheckPlace Of(Actor by, CurioPicture? curio, CurioPose pose)
    {
        float centimetre = by.Centimetre, tall = by.Tall * centimetre;
        string[] poses = PosesOf(pose);
        string doing = poses[^1];
        bool isBlow = pose == CurioPose.Attack && by.Marks.Attack is not { IsFromAfar: true };
        Vector2 floor = new(0, BattleStage.Floor), tip = isBlow ? StrikesWith(by) : by.From(floor, doing, by.Marks.Point(doing, "handR") ?? by.Marks.Point(doing, "chest") ?? Vector2.Zero);
        if (curio is null) return new(doing, tip + new Vector2(FarthestAlong, 0), FarthestAlong);

        if (isBlow)
        {
            float into = Math.Min(curio.Wide * Bites, BitesAtMost * centimetre), reaches = curio.EdgeBetween(tip.Y - Around * centimetre, tip.Y + Around * centimetre) + into - tip.X;
            // Something of it may stick out lower down: there their body stops, and the weapon is over that.
            float x = Math.Min(reaches, curio.EdgeBetween(BattleStage.Floor - tall, BattleStage.Floor) - BodyOf(by, doing));
            return new(doing, tip + new Vector2(x, 0), x);
        }
        float edge = curio.EdgeBetween(BattleStage.Floor - tall, BattleStage.Floor), painted = poses.Max(by.AheadIn) + (pose == CurioPose.Attack ? Flies : Clear) * centimetre;
        float body = pose is CurioPose.Talk or CurioPose.Angry ? poses.Max(one => BodyOf(by, one)) + tall * Talking : 0;
        // And what they do when it is over doesn't reach it either.
        float stands = Math.Min(FarthestAlong, edge - Math.Max(Math.Max(painted, body), Afterwards.Max(by.AheadIn)));
        // Beside the widest things there is no room for so much: they come nearer before they stand outside the picture.
        if (stands + by.Leftmost < 0) stands = Math.Min(-by.Leftmost, edge - poses.Concat(Afterwards).Max(by.AheadIn));
        float high = BattleStage.Floor - tall * Looking;
        return new(doing, new(curio.EdgeBetween(high - Around * centimetre, high + Around * centimetre), high), stands);
    }

    /// <summary>Seen from their feet: the end of the weapon. Some hold one and kick or bite all the same, or the swing ends behind them: then what of them is farthest ahead.</summary>
    internal static Vector2 StrikesWith(Actor by)
    {
        Vector2 floor = new(0, BattleStage.Floor);
        return Limbs.Select(limb => by.Marks.Point("attack", limb)).OfType<Vector2>().Select(at => by.From(floor, "attack", at)).Append(Reach.Striking(by, floor)).MaxBy(at => at.X);
    }

    /// <summary>How far their body goes before their feet, without hands and what is in them; in a blow without foot and head too, since they may be what strikes.</summary>
    internal static float BodyOf(Actor by, string doing) =>
        by.Marks.Poses[doing].Points.Where(point => !(doing == "attack" ? Limbs : Limbs[..2]).Contains(point.Key)).Max(point => by.From(Vector2.Zero, doing, by.Marks.In(doing, point.Value)).X);

    /// <summary>All they are seen in as they stand there; the last is the one in which it happens (<see cref="CheckActing"/>).</summary>
    private static string[] PosesOf(CurioPose pose) => pose switch
    {
        CurioPose.Attack => ["idle", "windup", "attack"],
        CurioPose.Work or CurioPose.Reach => ["idle", "work", "work-b"],
        CurioPose.Walk => ["idle", "walk-b", "walk"],
        CurioPose.Angry => ["idle", "angry"],
        _ => ["idle", "talk"],
    };
}
