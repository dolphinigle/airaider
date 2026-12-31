using System.Text.RegularExpressions;

namespace Misfits.Media;

/// <summary>What a picture, sound or data file is called everywhere: <c>set/name</c>, in small letters, digits and dashes.</summary>
public static partial class Keys
{
    /// <summary>In front of a picture's key: the same picture, a quarter as wide and high.</summary>
    public const string Small = "small/";

    public static bool IsKey(string text) => Form().IsMatch(text);

    public static string SetOf(string key) => key[..key.IndexOf('/')];

    [GeneratedRegex("^[a-z0-9-]+(/[a-z0-9-]+)+$")]
    private static partial Regex Form();
}
