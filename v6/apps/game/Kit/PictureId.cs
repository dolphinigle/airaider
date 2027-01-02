using Godot;

namespace Misfits.Game.Kit;

/// <summary>
/// Which picture this is, in small letters at its upper left, so that whoever plays can name the one with a fault (D-1103 point 4397). Only the large pictures
/// of people, foes and stories have one, and everybody on the stage of a quest while it stands still; in the fort a small figure is the same person as on their
/// page. For as long as the game is tested: it goes before the release.
/// </summary>
internal static class PictureId
{
    private const int Letters = 15, Edge = 4, Inside = 6;
    /// <summary>In a smaller place it would hide what it names.</summary>
    private const float Least = 180;

    /// <summary>"westerner-woman/alchemy-6" of "people/westerner-woman/alchemy-6/splash". None: nobody asks for its name.</summary>
    public static string? Of(string key) => key.Split('/') switch
    {
        ["people", var group, var who, "splash"] => $"{group}/{who}",
        ["enemies" or "events", .. var name] => string.Join('/', name),
        _ => null,
    };

    /// <summary>Over the picture, if it is large enough.</summary>
    /// <param name="fromLeft">Something lies over its corner.</param>
    public static void Write(CanvasItem on, string key, Vector2 size, float fromLeft = 0)
    {
        if (Math.Min(size.X, size.Y) >= Least && Of(key) is { } id) Put(on, id, new(fromLeft + Edge, Edge));
    }

    /// <param name="at">Its upper left.</param>
    public static void Put(CanvasItem on, string id, Vector2 at)
    {
        Font font = Type.Of(Weight.Bold);
        on.DrawRect(new(at, WideOf(id), font.GetHeight(Letters) + 2), Colours.Shade with { A = .55f });
        on.DrawString(font, at + new Vector2(Inside, 1 + font.GetAscent(Letters)), id, fontSize: Letters, modulate: Colours.OnDark);
    }

    public static float WideOf(string id) => Type.Of(Weight.Bold).GetStringSize(id, fontSize: Letters).X + 2 * Inside;
}

/// <summary>The same under somebody's feet.</summary>
internal sealed partial class IdAtFeet(string id) : Node2D
{
    private const float Below = 4;

    public override void _Draw() => PictureId.Put(this, id, new Vector2(-PictureId.WideOf(id) / 2, Below).Round());
}
