using Godot;

namespace Misfits.Game.Fort;

/// <summary>One pose on somebody's sheet.</summary>
/// <param name="Box">Where on the finished sheet, in its own points.</param>
/// <param name="Feet">What of the box stands on the ground, as shares of it.</param>
/// <param name="PerCentimetre">How many points a centimetre of this person has.</param>
public sealed record Pose(string Key, Rect2 Box, Vector2 Feet, float PerCentimetre)
{
    /// <summary>How large it is when a centimetre is this long.</summary>
    public Vector2 SizeAt(float centimetre) => Box.Size * centimetre / PerCentimetre;
}

/// <summary>Finds a pose by whose it is.</summary>
public sealed class Figures(Tables tables)
{
    private sealed record Sheet(float PxPerCm, Dictionary<string, Marks> Poses);
    private sealed record Marks(float[] Box, float Low);

    public Pose Of(PersonView person)
    {
        Sheet sheet = tables.Read<Sheet>($"marks/people/{person.Look}");
        Marks marks = sheet.Poses[person.Pose];
        return new($"figures/people/{person.Look}", new(marks.Box[0], marks.Box[1], marks.Box[2] - marks.Box[0], marks.Box[3] - marks.Box[1]), new(.5f, marks.Low), sheet.PxPerCm);
    }
}
