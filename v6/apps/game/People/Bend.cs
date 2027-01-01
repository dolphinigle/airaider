using Godot;
using Misfits.Core;
using Misfits.Game.Fort;

namespace Misfits.Game.People;

/// <summary>What part of somebody moves as one piece (bend.gdshaderinc).</summary>
internal enum PartKind { Head, Arm, Tool, Leg, Stands }

/// <param name="Lies">From end to end, in the drawing's own points.</param>
/// <param name="Goes">Where it goes, as the shader reads it for this kind.</param>
internal sealed record BodyPart(PartKind Kind, Vector4 Lies, Vector4 Goes);

/// <summary>
/// How one drawing bends towards another, so that a movement is more than two pictures that change places (D-1103 point 2123: the target for animations).
/// After experiments/E-0634, where it was accepted.
/// </summary>
/// <param name="Trunk">The waist, and how far it goes.</param>
/// <param name="Turns">Of the trunk and of the head, in radians.</param>
/// <param name="Most">How far it may bend: in a great movement no hand is dragged far from where it was drawn, and the pictures change sooner.</param>
internal sealed record Bend(Seq<BodyPart> Parts, Vector4 Trunk, Vector2 Turns, float Most)
{
    public const int MostParts = 8;
    // The maths was made with somebody of 185 cm being so many points high.
    private const float Tallest = 185, Drawn = 430;
    private const float Usual = .66f, FarthestDrag = 84, SameFoot = 45;

    /// <summary>How many points of this drawing are one of the maths'.</summary>
    public static float Knot(Pose pose) => Tallest * pose.PerCentimetre / Drawn;

    /// <param name="off">Where the other drawing's box lies, seen from this one's, when both stand in the same place.</param>
    public static Bend Towards(Pose from, Pose to, Vector2 off)
    {
        Limbs here = from.Limbs, there = to.Limbs;
        List<BodyPart> parts = [new(PartKind.Head, Ends(here.Neck, here.Crown), default)];
        bool isCrossed = HandOn(here) is { } mine && HandOn(there) is { } theirs && mine != theirs;
        float farthest = 1;
        foreach (int side in new[] { 0, 1 })
        {
            if (here.Arms[side] is not { } arm || there.Arms[isCrossed ? 1 - side : side] is not { } other) continue;
            Vector2 hand = other.Hand + off;
            farthest = Math.Max(farthest, hand.DistanceTo(arm.Hand) / Knot(from));
            parts.Add(new(PartKind.Arm, Ends(arm.Shoulder, arm.Hand), new(hand.X, hand.Y, 0, 0)));
        }
        foreach ((int number, HeldThing thing) in here.Held.AsEnumerable().Index())
        {
            if (thing.Stands) parts.Add(new(PartKind.Stands, Ends(thing.From, thing.To), default));
            else
            {
                HeldThing? same = there.Held.ElementAtOrDefault(number) ?? there.Held.FirstOrDefault();
                float turn = same is null or { Stands: true } ? 0 : Turn(thing.To - thing.From, same.To - same.From);
                parts.Add(Tool(parts, thing, turn));
            }
        }
        // The left foot of one picture is the left foot of the other, whichever leg it was drawn for.
        Vector2[] feet = [.. there.Feet.OfType<Vector2>().OrderBy(foot => foot.X)], own = [.. here.Feet.OfType<Vector2>().OrderBy(foot => foot.X)];
        foreach ((int number, Vector2 foot) in own.Index())
            if (own.Length == feet.Length) parts.Add(Leg(here, from, foot, feet[number].X + off.X, isFree: false));
        return new(parts.Take(MostParts).ToSeq(), new(here.Waist.X, here.Waist.Y, there.Waist.X + off.X - here.Waist.X, there.Waist.Y + off.Y - here.Waist.Y),
            new(Turn(here.Neck - here.Waist, there.Neck - there.Waist), Turn(here.Crown - here.Neck, there.Crown - there.Neck)), Math.Min(Usual, FarthestDrag / farthest));
    }

    /// <summary>A step: the legs close, and the arms fall to the side.</summary>
    /// <param name="isFrontFree">The foot in front is in the air, or the one behind.</param>
    public static Bend Closing(Pose step, bool isFrontFree)
    {
        Limbs limbs = step.Limbs;
        List<BodyPart> parts = [new(PartKind.Head, Ends(limbs.Neck, limbs.Crown), default)];
        foreach (Arm arm in limbs.Arms.OfType<Arm>())
        {
            bool holds = limbs.Held.Any(thing => thing.Grip.DistanceTo(arm.Hand) < SameFoot * Knot(step));
            Vector2 hangs = arm.Shoulder + (arm.Hand - arm.Shoulder).Rotated(Turn(arm.Hand - arm.Shoulder, Vector2.Down) * (holds ? .22f : .5f));
            parts.Add(new(PartKind.Arm, Ends(arm.Shoulder, arm.Hand), new(hangs.X, hangs.Y, 0, 0)));
        }
        parts.AddRange(limbs.Held.Where(thing => !thing.Stands).Select(thing => Tool(parts, thing, 0)).ToList());
        Vector2[] feet = [.. limbs.Feet.OfType<Vector2>().OrderBy(foot => foot.X)];
        if (feet.Length == 2)
            foreach ((int number, Vector2 foot) in feet.Index()) parts.Add(Leg(limbs, step, foot, (feet[0].X + feet[1].X) / 2, isFree: number == 1 == isFrontFree));
        return new(parts.Take(MostParts).ToSeq(), new(limbs.Waist.X, limbs.Waist.Y, 0, 0), Vector2.Zero, 1);
    }

    private static BodyPart Leg(Limbs limbs, Pose pose, Vector2 foot, float goesTo, bool isFree) =>
        new(PartKind.Leg, Ends(limbs.Waist + new Vector2(0, 12 * Knot(pose)), foot), new(goesTo, foot.Y, isFree ? 1 : 0, 0));

    /// <summary>It goes with the hand that is nearest to where it is held.</summary>
    private static BodyPart Tool(List<BodyPart> parts, HeldThing thing, float turn)
    {
        int hand = parts.Index().Where(part => part.Item.Kind == PartKind.Arm).OrderBy(part => new Vector2(part.Item.Lies.Z, part.Item.Lies.W).DistanceTo(thing.Grip)).Select(part => part.Index).DefaultIfEmpty(-1).First();
        return new(PartKind.Tool, Ends(thing.From, thing.To), new(turn, hand, thing.Grip.X, thing.Grip.Y));
    }

    private static int? HandOn(Limbs limbs) => limbs.Held.FirstOrDefault(thing => !thing.Stands) is { } thing && limbs.Arms is [{ } left, { } right]
        ? thing.Grip.DistanceTo(left.Hand) <= thing.Grip.DistanceTo(right.Hand) ? 0 : 1 : null;

    private static Vector4 Ends(Vector2 from, Vector2 to) => new(from.X, from.Y, to.X, to.Y);
    private static float Turn(Vector2 from, Vector2 to) => from.AngleTo(to);
}
