using Misfits.Content;
using Misfits.Core;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Board;

/// <summary>What one of the squad shouts as it is sent.</summary>
internal sealed record Shout(Id<Unit> By, SpokenLine Line)
{
    /// <summary>The lines lie on the disk, so they are looked up beside the game.</summary>
    /// <returns>None: there is no line for them, or nobody is planned.</returns>
    public static async Task<Shout?> Of(Reading reading, PeopleWords words)
    {
        if (Shouter.Of(reading, Random.Shared.Next()) is not { } who) return null;
        Moment moment = reading.Def(who.Moments[Random.Shared.Next(who.Moments.Count)]);
        Func<Seq<SpokenLine>> lines = words.LinesFor(reading, who.By, moment);
        Seq<SpokenLine> all = await Task.Run(lines);
        return all.Count == 0 ? null : new(who.By, all[Random.Shared.Next(all.Count)] is var line && moment.Clip is { } clip ? line with { Expression = clip } : line);
    }
}
