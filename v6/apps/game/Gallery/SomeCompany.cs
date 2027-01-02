using Misfits.Content;
using Misfits.Core;
using Misfits.Game.Screens;
using Misfits.Game.Screens.Start;
using Misfits.Modules;
using Misfits.NewGame;
using Misfits.Session;
using Misfits.Week;

namespace Misfits.Game.Gallery;

/// <summary>A company of the rules to be looked at: the biggest there can be, written by tools/saves. Nobody in it is made up for the screen.</summary>
internal static class SomeCompany
{
    /// <summary>One on its first day.</summary>
    public static Reading New()
    {
        Rules rules = new(ContentFolder.Read(ContentHere.Folder), GameModules.All());
        Reading start = rules.Read(rules.Start(seed: 7));
        Reading chosen = rules.Read(rules.Apply(start, new NewCompany(PlayedBefore.Nothing)).State);
        return rules.Read(rules.Apply(chosen, new Begin()).State);
    }

    /// <param name="name">"full", "old" for one that is forty years old, or "quest" with a squad about to leave.</param>
    public static Reading Of(string name) => Opened(name).Game;

    /// <summary>The same, and what happens when its week is ended.</summary>
    public static (Reading After, Seq<Fact> Facts) AfterTheWeek(string name)
    {
        (Rules rules, Reading game) = Opened(name);
        return (game, Ended(rules, game, name).Facts);
    }

    /// <summary>Its game as the week ends, and the game and all that happened once it is over.</summary>
    public static (Reading Before, Reading After, Seq<Fact> Facts) Week(string name)
    {
        (Rules rules, Reading game) = Opened(name);
        Result ended = Ended(rules, game, name);
        return (game, rules.Read(ended.State), ended.Facts);
    }

    private static Result Ended(Rules rules, Reading game, string name) =>
        rules.Apply(game, new EndWeek()) is var ended && ended.Refused is { } no ? throw new InvalidOperationException($"The week of \"{name}\" doesn't end: {no}") : ended;

    /// <summary>Where tools/saves wrote it.</summary>
    public static string SaveOf(string name) => Directory.GetFiles(Path.Combine(Written, name), "*.save", SearchOption.AllDirectories).FirstOrDefault() ?? throw new FileNotFoundException("Run tools/saves first (tools/kit.sh, tools/lag.sh and tools/try.sh do).");

    private static string Written => Path.GetFullPath(Path.Combine(ContentHere.Folder, "..", ".build", "saves"));

    /// <summary>In a session of its own, for what has to be asked beside the game. It isn't closed: closing would save it.</summary>
    public static GameSession SessionOf(string name) => OpenedWith(name).Session;

    /// <summary>With the rules to go on with it.</summary>
    public static (Rules Rules, Reading Game) ToPlay(string name) => Opened(name);

    private static (Rules Rules, Reading Game) Opened(string name) => OpenedWith(name) switch { var (rules, session) => (rules, session.Reading) };

    private static (Rules Rules, GameSession Session) OpenedWith(string name)
    {
        string folder = Written;
        ContentFiles files = ContentFolder.Read(ContentHere.Folder);
        SessionPlace place = new(folder, Path.Combine(folder, "reports"), "", ContentFolder.Fingerprint(files), SaveNote.Of);
        Rules rules = new(files, GameModules.All());
        return (rules, GameSession.Open(rules, SaveOf(name), Profile.Open(Path.Combine(folder, "profile.json")), place));
    }
}
