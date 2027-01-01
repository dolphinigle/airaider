namespace Misfits.Game.Playback;

/// <summary>Which picture goes with how a line is said.</summary>
internal static class Faces
{
    /// <param name="expression">One of the noises of content/units/noises.json. None: nobody has said how.</param>
    public static string Of(string? expression) => expression switch
    {
        "angry" or "annoyed" or "attacking" => "angry",
        // Their clothes are torn in it, as by a blow: it is for a shock, and not for whoever only wonders.
        "scared" => "surprised",
        // Joy of any kind (unit-art.md).
        "laughing" or "pleased" or "thankful" => "celebrate",
        "sad" or "sighing" => "sad",
        _ => "talk",
    };

    /// <summary>The one of the four faces beside somebody's painting that goes with it: neutral, happy, angry, shocked.</summary>
    /// <returns>The picture's key.</returns>
    public static string Painted(string look, string? expression) => $"people/{look}/face-" + expression switch
    {
        "pleased" or "laughing" or "thankful" or "hello" or "agreeing" => 2,
        _ => Of(expression) switch { "angry" => 3, "surprised" => 4, _ => 1 },
    };
}
