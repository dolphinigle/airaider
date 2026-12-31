namespace Misfits.Game.Sound;

/// <summary>One play of a sound: which recording, how loud and how fast.</summary>
public readonly record struct Take(string File, float Volume, float Pitch);

/// <summary>Finds sounds by name and draws each play a little differently. The dice are for show and have nothing to do with the game's.</summary>
public sealed class SoundBook(IEnumerable<SoundRow> rows, Random dice)
{
    private readonly Dictionary<string, SoundRow> _rows = rows.ToDictionary(r => r.Key);
    private readonly Dictionary<string, int> _last = [];

    public IEnumerable<SoundRow> Rows => _rows.Values;

    public SoundRow? Find(string sound) => _rows.GetValueOrDefault(sound);

    public Take Draw(SoundRow row)
    {
        var take = Another(row.Key, row.Files.Count);
        return new Take(row.Files[take], Between(row.Volume), Between(row.Pitch));
    }

    /// <summary>One of so many, never the one before, if there is another.</summary>
    public int Another(string of, int count)
    {
        var last = _last.GetValueOrDefault(of, -1);
        var next = last < 0 || last >= count || count == 1 ? dice.Next(count) : (last + 1 + dice.Next(count - 1)) % count;
        return _last[of] = next;
    }

    private float Between(IReadOnlyList<int> ends) => (ends[0] + (ends[1] - ends[0]) * dice.NextSingle()) / 100;
}
