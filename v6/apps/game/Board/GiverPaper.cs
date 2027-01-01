using Misfits.Quests;
using Misfits.Views;

namespace Misfits.Game.Board;

/// <summary>The paper of whoever asks for a quest (quest-ui/notice-…), and where there is room on it. All in shares of its width and height, measured on the pictures.</summary>
/// <param name="Name">How far down the middle of the strip is that the giver's name stands on.</param>
/// <param name="From">Under the strip: here the rest begins.</param>
/// <param name="Side">So wide is its border.</param>
/// <param name="To">The rest ends here.</param>
internal sealed record GiverPaper(string Picture, float Name, float From, float Side, float To)
{
    private static readonly Dictionary<string, GiverPaper> All = new GiverPaper[]
    {
        new("company", .080f, .125f, .040f, .965f),
        new("threat", .096f, .150f, .070f, .945f),
        new("raid", .079f, .130f, .075f, .950f),
        new("catfolk-bazaar", .100f, .130f, .070f, .920f),
        new("dragon-throne", .081f, .120f, .055f, .955f),
        // Flowers in the corners of its foot: what there is to win may cover them.
        new("eastern-empire", .074f, .125f, .050f, .950f),
        new("elven-woods", .078f, .125f, .060f, .955f) { IsPale = true },
        new("northern-jarldom", .113f, .170f, .090f, .940f),
        new("orc-horde", .103f, .160f, .090f, .965f),
        new("southern-isles", .093f, .140f, .060f, .930f),
        new("western-kingdom", .076f, .125f, .045f, .960f),
        new("wolfkin-tribes", .125f, .185f, .080f, .955f) { IsPale = true },
    }.ToDictionary(paper => paper.Picture);

    public static IEnumerable<string> Givers => All.Keys;
    /// <summary>The name's strip is light: dark ink on it.</summary>
    public bool IsPale { get; private init; }
    public string Piece => "notice-" + Picture;

    public static GiverPaper Of(QuestNotice notice) => All[notice switch
    {
        { Origin: Origin.AtHome } => "raid",
        { Origin: Origin.Outside } => "threat",
        { Client: { } client } => client.Faction.Name,
        _ => "company",
    }];
}
