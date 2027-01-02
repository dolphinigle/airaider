using Misfits.Core;
using Misfits.Quests;
using Misfits.Trade;

namespace Misfits.Content;

/// <summary>What is written of a curio, or of who stands there instead.</summary>
/// <param name="Does">What the one who tries it does, in the order of its skills.</param>
/// <param name="After">What is seen when it is over.</param>
public sealed record CurioWords(string Name, Seq<string> Does, string After);

/// <summary>The words of the places that are too many to hold open: rooms, curios, what the notices say, how an envoy sends us off. Each is taken from the disk when it is asked for.</summary>
public sealed class QuestWords(string contentFolder, string language)
{
    internal const string Places = "quests/places", Notices = "quests/notices", Openings = "quests/openings", Askers = "quests/askers";
    /// <summary>Whoever asks and is of no faction.</summary>
    internal const string People = "people";

    private readonly BigWords _words = new(contentFolder, language);
    private readonly BigWords _about = new(contentFolder, BigWords.About);

    public string? RoomName(Key<Place> place, string room) => _words.Find<Written>($"{Places}/{place}", room)?.Name;

    /// <param name="curio">The curio's key, or that of the other one who may stand there.</param>
    public CurioWords? OfCurio(Key<Place> place, string curio) => _words.Find<Written>($"{Places}/{place}", curio) is { Does: { } does, After: { } after } said ? new(said.Name, does.ToSeq(), after) : null;

    /// <summary>What a room or a curio looks like, for the AI.</summary>
    public string? About(Key<Place> place, string roomOrCurio) => _about.Find<string>($"{Places}/{place}", roomOrCurio);

    /// <summary>What a notice for this place can say.</summary>
    /// <param name="from">The faction's country. None: ordinary people ask.</param>
    public Seq<string> NoticesOf(Key<Place> place, Key<Country>? from) => (_words.Find<string[]>($"{Notices}/{place}", NameOf(from)) ?? []).ToSeq();

    /// <summary>What hangs on the board for this quest. None: nobody has written one.</summary>
    public string? NoticeOf(Quest quest) => NoticesOf(quest.Place, quest.Client) is { Count: > 0 } notices ? notices[quest.Telling % notices.Count] : null;

    /// <summary>What the envoy says as we set out: one for each notice of the faction, in the same order.</summary>
    public Seq<SpokenLine> OpeningsOf(Key<Place> place, Key<Country> from) =>
        (_words.Find<string[][]>($"{Openings}/{place}", from.Name) ?? []).Select(line => new SpokenLine(line[0], new(line[1]))).ToSeq();

    /// <summary>What the envoy of this quest says: it goes with the notice that hangs there. None: ordinary people ask, and nobody comes to see us off.</summary>
    public SpokenLine? OpeningOf(Quest quest) => quest.Client is { } client && OpeningsOf(quest.Place, client) is { Count: > 0 } openings ? openings[quest.Telling % openings.Count] : null;

    /// <summary>Who may have written it: "A tired innkeeper".</summary>
    public Seq<string> AskersOf(Key<Country>? from) => (_words.Find<string[]>(Askers, NameOf(from)) ?? []).ToSeq();

    /// <summary>Who asks for this side quest: one of ours around here, or of the faction whose it is.</summary>
    public string? AskerOf(Reading reading, SideQuest quest) => AskersOf(quest.Deal is { } deal ? reading.Def(deal.Faction).Country : null) is { Count: > 0 } askers ? askers[quest.Telling % askers.Count] : null;

    internal static string NameOf(Key<Country>? from) => from?.Name ?? People;

    /// <summary>A room has only a name.</summary>
    internal sealed record Written(string Name, string[]? Does = null, string? After = null);
}
