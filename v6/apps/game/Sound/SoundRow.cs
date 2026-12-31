using System.Text.Json;
using Misfits.Media;

namespace Misfits.Game.Sound;

/// <summary>A sound of content/sound/sounds.json. Volume and pitch are the least and the most, in hundredths: each play draws its own.</summary>
/// <param name="Files">Its recordings, by their keys; no one is heard twice running.</param>
/// <param name="Loop">Runs on without a gap.</param>
/// <param name="Tune">Music of its own: only one at a time, and the music steps back.</param>
/// <param name="Plays">How something that sounds by itself or at work comes back: "on each blow", "now and then".</param>
public sealed record SoundRow(string Key, IReadOnlyList<string> Files, string Bus, IReadOnlyList<int> Volume, IReadOnlyList<int> Pitch, bool Loop,
    bool Tune, IReadOnlyList<string> Licences, string? Plays = null);

/// <summary>A piece of music of content/sound/recordings.json, where it plays, and what the credits say of it.</summary>
/// <param name="Start">Where it begins, in thousandths of a second.</param>
/// <param name="Home">The seasons in which it plays at the fort.</param>
/// <param name="Victory">The lands whose quests it ends; "anywhere" for lands that have none.</param>
/// <param name="Raid">The raiders it belongs to; "anybody" for those who have none.</param>
/// <param name="Quests">The places it plays at, by their pictures' number.</param>
public sealed record Recording(string Key, string Title, string Artist, int Start, string Licence, string LicenceAt, string Source, string Credit,
    IReadOnlyList<string>? Home = null, IReadOnlyList<string>? Victory = null, IReadOnlyList<string>? Raid = null, IReadOnlyList<string>? Quests = null);

/// <summary>What sounds in a room of the fort by itself.</summary>
/// <param name="Key">Its picture, "farm-t2-below".</param>
public sealed record RoomSounds(string Key, IReadOnlyList<string> Heard);

/// <summary>What one hears around the fort.</summary>
/// <param name="Key">The land and the season, "forest/winter".</param>
public sealed record LandSounds(string Key, IReadOnlyList<string> Air, IReadOnlyList<string> Life, IReadOnlyList<string> Far);

/// <summary>Reads the tables, which lie in the packs beside the sounds.</summary>
public static class SoundTables
{
    private static readonly JsonSerializerOptions Form = new(JsonSerializerDefaults.Web) { RespectNullableAnnotations = true };

    public static IReadOnlyList<SoundRow> Sounds(IMediaSource files) => Read<SoundRow>(files, "tables/sounds");

    public static IReadOnlyList<Recording> Recordings(IMediaSource files) => Read<Recording>(files, "tables/recordings");

    public static IReadOnlyList<RoomSounds> Rooms(IMediaSource files) => Read<RoomSounds>(files, "tables/fort-rooms");

    public static IReadOnlyList<LandSounds> Lands(IMediaSource files) => Read<LandSounds>(files, "tables/lands");

    private static List<T> Read<T>(IMediaSource files, string key) =>
        files.Find(key) is { } file ? JsonSerializer.Deserialize<List<T>>(file.Read(), Form)! : [];
}
