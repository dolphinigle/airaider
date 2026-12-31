using Godot;
using Misfits.Game.Fort;

namespace Misfits.Game.People;

/// <summary>What a shader needs to know of a pose to let it breathe (breath.gdshaderinc).</summary>
internal static class Breathing
{
    private const float Tallest = 185, Slowest = 4.2f, Quickest = 3.2f;
    private static readonly StringName Neck = "neck", Chest = "chest", Waist = "waist", Ground = "ground", Unit = "unit", Seconds = "seconds", Phase = "phase", Helds = "helds", Held = "held", Grip = "grip";

    /// <param name="number">Theirs. No two breathe in step.</param>
    public static void Dress(ShaderMaterial material, Pose pose, long number)
    {
        Frame frame = pose.Frame;
        float own = ShareOf(number);
        material.SetShaderParameter(Neck, frame.Neck);
        material.SetShaderParameter(Chest, frame.Chest);
        material.SetShaderParameter(Waist, frame.Waist);
        material.SetShaderParameter(Ground, pose.Feet.Y * pose.Box.Size.Y);
        material.SetShaderParameter(Unit, Tallest * pose.PerCentimetre);
        material.SetShaderParameter(Seconds, Mathf.Lerp(Quickest, Slowest, own));
        material.SetShaderParameter(Phase, own);
        material.SetShaderParameter(Helds, Math.Min(2, frame.Held.Count));
        material.SetShaderParameter(Held, Two(thing => new Vector4(thing.From.X, thing.From.Y, thing.To.X, thing.To.Y)));
        material.SetShaderParameter(Grip, Two(thing => new Vector3(thing.Grip.X, thing.Grip.Y, thing.Stands ? 1 : 0)));

        Godot.Collections.Array Two<[MustBeVariant] T>(Func<HeldThing, T> of) where T : struct
        {
            Godot.Collections.Array two = [];
            for (int i = 0; i < 2; i++) two.Add(Variant.From(i < frame.Held.Count ? of(frame.Held[i]) : default));
            return two;
        }
    }

    /// <summary>A number between 0 and 1 that jumps about from one person to the next.</summary>
    public static float ShareOf(long number) => number * .618034f % 1;
}
