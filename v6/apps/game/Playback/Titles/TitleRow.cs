using System.Text.Json.Serialization;

namespace Misfits.Game.Playback.Titles;

/// <summary>
/// One great title of a watched quest as a row of data (titles.json): paper figures, how they move, and the words on a strip (accepted: D-1103 point 4342,
/// E-0791). Lengths are those of a page 1600 wide, times are seconds from its beginning. A new title is a new row and no code.
/// </summary>
/// <param name="Steps">So many pictures a second the figures have: paper on a stick.</param>
/// <param name="Lasts">None: it stays.</param>
/// <param name="Fades">From then on all of it fades as one sheet.</param>
/// <param name="Deals">What is drawn by lot each time: who parties, which treasures.</param>
internal sealed record TitleRow(Strip Strip, Piece[] Pieces, float Steps = 12, float? Lasts = null, float? Fades = null, Cue[]? Sounds = null, Dictionary<string, Deal>? Deals = null, Throw[]? Throws = null, Blow? Blow = null);

/// <summary>The paper strip with the words opens from its middle.</summary>
internal sealed record Strip(float Y, float Wide, float At = .05f, Move? Dips = null);

internal sealed record Cue(string Sound, float At, float Loud = 1, float Pitch = 1);

/// <param name="Take">So many of them, no two of one group.</param>
internal sealed record Deal(int Take, Lot[] Of);

/// <param name="Throws">What comes out of it.</param>
internal sealed record Lot(string Picture, string? Group = null, string[]? Throws = null);

/// <summary>Where two meet: who is shaken by it jolts, and it dies away.</summary>
internal sealed record Blow(float At, float Lasts, float X, float Y);

[JsonConverter(typeof(JsonStringEnumConverter<What>))]
internal enum What { X, Y, Turn, Size, High, Clear }

[JsonConverter(typeof(JsonStringEnumConverter<How>))]
internal enum How { Even, Out, Back, Gallop, Pulse }

/// <summary>From then on, for so long, it changes by so much, and stays so. A pulse comes back.</summary>
internal sealed record Move(What What, float By, float At, float Lasts, How How = How.Out, bool IsStepped = false);

[JsonConverter(typeof(JsonStringEnumConverter<Beat>))]
internal enum Beat { Swings, Hops, Nods }

/// <summary>To and fro all the while: it swings to both sides, hops up and lands, or nods to one side and rests.</summary>
internal sealed record Wave(What What, float By, float Speed, float Phase = 0, Beat Beat = Beat.Swings, float? From = null, float? Until = null);

/// <summary>How much of the blow somebody gets, and which way.</summary>
internal sealed record Shaken(float X, float Y, float Turn, float Size);

/// <summary>A figure.</summary>
/// <param name="Picture">"moon-1", or "party:0": the first that was drawn by lot.</param>
/// <param name="X">Of its middle.</param>
/// <param name="Y">Of its middle, or of its foot.</param>
/// <param name="Wide">None: as it was drawn, but no larger than it may be.</param>
/// <param name="Pivot">Round this point of itself it turns, 0 to 1. None: round its middle.</param>
/// <param name="Or">It beats its wings: the other picture, and how often a second they change.</param>
internal sealed record Piece(string Picture, float X, float Y, float? Wide = null, float[]? Most = null, float Scale = 1, bool IsOnFoot = false, float[]? Pivot = null, bool IsTurnedRound = false,
    float From = 0, float? Until = null, string? Or = null, float Flaps = 0, float Flap = 0, bool IsBefore = false, Shaken? Shaken = null, Dictionary<What, float>? Starts = null, Move[]? Moves = null, Wave[]? Waves = null);

/// <summary>Small things that fly up out of something, one after the other, and fall.</summary>
/// <param name="Pictures">In turn. Or "hoard:0": what the first that was drawn by lot throws.</param>
/// <param name="Out">How far to the side the first goes, and each after it more than the one before; to the left and right in turn, unless all go one way.</param>
internal sealed record Throw(string[] Pictures, float X, float Y, float First, float Each, int Many, float Lasts, float Wide, float Out, float More, float Up, float Falls, float Turns, bool IsOneWay = false);
