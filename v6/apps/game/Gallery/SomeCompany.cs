using Misfits.Calendar;
using Misfits.Content;
using Misfits.Core;
using Misfits.Game.Screens;
using Misfits.Modules;
using Misfits.Session;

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

    /// <param name="name">"full", or "old" for one that is forty years old.</param>
    public static Reading Of(string name)
    {
        string folder = Path.GetFullPath(Path.Combine(ContentHere.Folder, "..", ".build", "saves"));
        ContentFiles files = ContentFolder.Read(ContentHere.Folder);
        SessionPlace place = new(folder, Path.Combine(folder, "reports"), "", ContentFolder.Fingerprint(files), WeekOf: reading => reading.Week());
        string save = Directory.GetFiles(Path.Combine(folder, name), "*.save").FirstOrDefault() ?? throw new FileNotFoundException("Run tools/saves first (tools/kit.sh and tools/lag.sh do).");
        // It isn't closed: closing would save it.
        return GameSession.Open(new(files, GameModules.All()), save, Profile.Open(Path.Combine(folder, "profile.json")), place).Reading;
    }
}
