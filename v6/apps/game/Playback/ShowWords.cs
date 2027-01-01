using Misfits.Content;
using Misfits.Core;
using Misfits.Quests;
using Misfits.Views;

namespace Misfits.Game.Playback;

/// <summary>Every word of a watched quest, looked up before it begins.</summary>
internal sealed class ShowWords
{
    private readonly Dictionary<Spoken, SpokenLine> _said;
    private readonly SpokenLine? _opening;

    private ShowWords(Dictionary<Spoken, SpokenLine> said, SpokenLine? opening) => (_said, _opening) = (said, opening);

    /// <summary>They lie on the disk, so it is done beside the game.</summary>
    /// <param name="before">The game as the squad left: whoever is gone since still has a name there.</param>
    public static Task<ShowWords> Of(QuestShow show, Reading before, PeopleWords people, QuestWords quests)
    {
        List<(Spoken Line, Func<SpokenLine?> Says)> asked = [.. show.Leaving.Concat(show.Stops.SelectMany(stop => stop.Before.Concat(stop.After))).Concat(show.Home.Says).Distinct().Select(line => (line, people.SaidFor(before, line.Remark)))];
        return Task.Run(() => new ShowWords(asked.Select(one => (one.Line, Says: one.Says())).Where(one => one.Says is not null).ToDictionary(one => one.Line, one => one.Says!), quests.OpeningOf(show.Quest)));
    }

    /// <summary>What the envoy tells them.</summary>
    public SpokenLine? Opening => _opening;
    /// <summary>None: there is no line for them, so nothing is said.</summary>
    public SpokenLine? this[Spoken line] => _said.GetValueOrDefault(line);
}
