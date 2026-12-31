namespace Misfits.Game.Sound;

/// <summary>Which piece of music comes where (docs/design/music.md). It only chooses; <see cref="MusicPlayer"/> plays.</summary>
public sealed class MusicPlan(IReadOnlyList<Recording> all, Random dice)
{
    private readonly Dictionary<string, Queue<Recording>> _seasons = [];
    private readonly Dictionary<string, Recording> _lastInSeason = [];
    private readonly Dictionary<string, int> _lastCue = [];

    /// <summary>The next piece at the fort: all of the season's once, in another order each time round, never one twice running.</summary>
    public Recording? NextAtHome(string season)
    {
        if (!_seasons.TryGetValue(season, out var left) || left.Count == 0)
        {
            var pieces = all.Where(r => r.Home?.Contains(season) == true).ToArray();
            dice.Shuffle(pieces);
            if (pieces.Length > 1 && pieces[0] == _lastInSeason.GetValueOrDefault(season))
                (pieces[0], pieces[^1]) = (pieces[^1], pieces[0]);
            _seasons[season] = left = new Queue<Recording>(pieces);
        }
        return left.TryDequeue(out var next) ? _lastInSeason[season] = next : null;
    }

    /// <summary>The one piece of a whole quest.</summary>
    /// <param name="place">The number of its pictures, "q001".</param>
    public Recording? OfQuest(string place) => all.FirstOrDefault(r => r.Quests?.Contains(place) == true);

    public Recording? OfRaid(string raiders) => all.FirstOrDefault(r => r.Raid?.Contains(raiders) == true) ?? all.FirstOrDefault(r => r.Raid?.Contains("anybody") == true);

    /// <summary>The cue of a win: the land's own, one after the other.</summary>
    public Recording? OfVictory(string land)
    {
        var from = all.Any(r => r.Victory?.Contains(land) == true) ? land : "anywhere";
        var cues = all.Where(r => r.Victory?.Contains(from) == true).ToList();
        if (cues.Count == 0)
            return null;
        var next = _lastCue.TryGetValue(from, out var last) ? (last + 1) % cues.Count : dice.Next(cues.Count);
        return cues[_lastCue[from] = next];
    }
}
