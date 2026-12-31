using Godot;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Fort;

/// <summary>
/// What is heard in the fort from where the camera is (docs/design/sound.md, "The fort"): nothing of the rooms while the whole fort shows, and the nearer
/// one is, the louder; only what is on the screen, and what is nearest to its middle first. It only reckons; <see cref="FortSounds"/> plays.
/// </summary>
internal static class Hearing
{
    public const int MostPeople = 4, MostThings = 4;
    // How large a unit is on the page: from the distance at which one sees a person's face up to where a room fills the screen.
    private const float Silent = .3f, Full = 1;
    /// <summary>What is at the edge of the screen is so much of what is in its middle.</summary>
    private const float AtTheEdge = .4f;
    private const float Soft = .3f, Usual = .65f, Loud = 1.15f;
    public const float Beside = Soft;

    /// <param name="scale">How many points of the page a unit of the fort has.</param>
    public static float Nearness(float scale) => Mathf.Clamp((scale - Silent) / (Full - Silent), 0, 1);

    /// <returns>0: it isn't on the screen.</returns>
    public static float Strength(Rect2 seen, Vector2 at)
    {
        if (!seen.HasPoint(at)) return 0;
        Vector2 off = (at - seen.GetCenter()) / (seen.Size / 2);
        return Mathf.Lerp(1, AtTheEdge, Math.Min(1, Math.Max(Math.Abs(off.X), Math.Abs(off.Y))));
    }

    public static float Of(Loudness loud) => loud switch { Loudness.Soft => Soft, Loudness.Loud => Loud, _ => Usual };

    /// <summary>Whether the sound of a work comes with this change of picture.</summary>
    /// <param name="plays">As the sound table says it.</param>
    public static bool ComesWith(string? plays, string pose) => plays switch
    {
        "on each blow" => pose == "work-b",
        "back and forth" => pose is "work" or "work-b",
        _ => false,
    };

    /// <summary>What isn't tied to a blow runs as long as somebody is at it.</summary>
    public static bool RunsOn(string? plays) => plays is "as long as they do it" or "all the while" or "once";

    /// <summary>The sky is nowhere on the screen: the camera is under the ground, or all it sees is built.</summary>
    public static bool IsUnderARoof(Rect2 seen, Outline outline)
    {
        if (seen.Position.Y >= 0) return true;
        int first = (int)MathF.Floor(seen.Position.X / FortLayout.Column), last = (int)MathF.Floor(seen.End.X / FortLayout.Column), top = (int)MathF.Floor(-seen.Position.Y / FortLayout.Storey);
        return Enumerable.Range(first, last - first + 1).All(column => outline.HasWalls(column, top));
    }

    /// <summary>Who is heard: those at their work, or having a good time.</summary>
    public static bool IsHeard(Doing doing) => doing is Doing.Works or Doing.Relaxes;
}
