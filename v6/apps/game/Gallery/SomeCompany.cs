using Misfits.Calendar;
using Misfits.Content;
using Misfits.Core;
using Misfits.Game.Screens;
using Misfits.Modules;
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
        return rules.Read(rules.Apply(start, new BeginCompany()).State);
    }

    /// <param name="name">"full", "old" for one that is forty years old, or "quest" with a squad about to leave.</param>
    public static Reading Of(string name) => Opened(name).Game;

    /// <summary>The same, and what happens when its week is ended.</summary>
    public static (Reading After, Seq<Fact> Facts) AfterTheWeek(string name)
    {
        (Rules rules, Reading game) = Opened(name);
        Result ended = rules.Apply(game, new EndWeek());
        return ended.Refused is { } no ? throw new InvalidOperationException($"The week of \"{name}\" doesn't end: {no}") : (game, ended.Facts);
    }

    private static (Rules Rules, Reading Game) Opened(string name)
    {
        string folder = Path.GetFullPath(Path.Combine(ContentHere.Folder, "..", ".build", "saves"));
        ContentFiles files = ContentFolder.Read(ContentHere.Folder);
        SessionPlace place = new(folder, Path.Combine(folder, "reports"), "", ContentFolder.Fingerprint(files), WeekOf: reading => reading.Week());
        string save = Directory.GetFiles(Path.Combine(folder, name), "*.save").FirstOrDefault() ?? throw new FileNotFoundException("Run tools/saves first (tools/kit.sh and tools/lag.sh do).");
        // It isn't closed: closing would save it.
        Rules rules = new(files, GameModules.All());
        return (rules, GameSession.Open(rules, save, Profile.Open(Path.Combine(folder, "profile.json")), place).Reading);
    }
}
