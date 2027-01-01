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
}
