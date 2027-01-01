namespace Misfits.Game.Playback;

/// <summary>Which picture goes with how a line is said.</summary>
internal static class Faces
{
    /// <param name="expression">One of the noises of content/units/noises.json. None: nobody has said how.</param>
    public static string Of(string? expression) => expression switch
    {
        "angry" or "annoyed" or "refusing" or "attacking" => "angry",
        "surprised" or "scared" => "surprised",
        "sad" or "sighing" or "worried" => "sad",
        _ => "talk",
    };
}
