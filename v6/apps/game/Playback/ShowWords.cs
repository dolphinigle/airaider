using Misfits.Content;
using Misfits.Core;
using Misfits.Game.Board;
using Misfits.Quests;
using Misfits.Views;

namespace Misfits.Game.Playback;

/// <summary>Every word of a watched quest, looked up before it begins.</summary>
internal sealed class ShowWords
{
    private readonly Dictionary<Spoken, SpokenLine> _said;
    private readonly SpokenLine? _opening;
    private readonly Dictionary<FoeView, (string Name, Line? Word)> _foes;

    private ShowWords(Seq<Spoken> begins, Dictionary<Spoken, SpokenLine> said, SpokenLine? opening, Dictionary<FoeView, (string Name, Line? Word)> foes) => (Begins, _said, _opening, _foes) = (begins, said, opening, foes);

    /// <summary>They lie on the disk, so it is done beside the game.</summary>
    /// <param name="before">The game as the squad left: whoever is gone since still has a name there.</param>
    /// <param name="shout">What was heard as they were sent. It isn't said again. None: nothing was.</param>
    public static Task<ShowWords> Of(QuestShow show, Reading before, PeopleWords people, QuestWords quests, EnemyWords enemies, Shout? shout = null)
    {
        List<(Spoken Line, Func<SpokenLine?> Says)> asked = [.. show.Answers.Concat(show.Stops.SelectMany(stop => stop.Before.Concat(stop.After))).Concat(show.Home.Says).Distinct().Select(line => (line, people.SaidFor(before, line.Remark)))];
        Seq<Spoken> begins = show.Begins(shout?.By);
        foreach (Spoken line in begins.AsEnumerable())
        {
            Func<SpokenLine?> says = people.SaidFor(before, line.Remark), next = people.SaidFor(before, line.Remark with { Line = line.Remark.Line + 1 });
            asked.Add((line, () => says() is { } words && words.Says != shout?.Line.Says ? words : next()));
        }
        return Task.Run(() => new ShowWords(begins, asked.Select(one => (one.Line, Says: one.Says())).Where(one => one.Says is not null).ToDictionary(one => one.Line, one => one.Says!), quests.OpeningOf(show.Quest),
            show.Stops.OfType<FightStop>().SelectMany(stop => stop.Foes).Distinct().Select(foe => (foe, Name: enemies.NameOf(before, foe.Drawn, foe.Naming))).Where(one => one.Name is not null)
                .ToDictionary(one => one.foe, one => (one.Name!.Value.Name, one.Name.Value.Word is { } word ? before.NameOf(word) : (Line?)null))));
    }

    /// <summary>What a foe is called: a name of its own, or a first half and a word. None: nobody has written one.</summary>
    public string? NameOf(FoeView foe, Kit.Phrasebook book) => !_foes.TryGetValue(foe, out (string Name, Line? Word) called) ? null : called.Word is { } word ? $"{called.Name} {book.Say(word)}" : called.Name;

    /// <summary>What the envoy tells them.</summary>
    public SpokenLine? Opening => _opening;
    /// <summary>What they say about the quest before the first room.</summary>
    public Seq<Spoken> Begins { get; }
    /// <summary>None: there is no line for them, so nothing is said.</summary>
    public SpokenLine? this[Spoken line] => _said.GetValueOrDefault(line);
}
