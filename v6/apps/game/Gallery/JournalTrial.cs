using System.Globalization;
using System.Text.Json;
using Misfits.Content;
using Misfits.Core;
using Misfits.Game.Journal;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Screens;
using Misfits.Session;
using Misfits.Views;

namespace Misfits.Game.Gallery;

/// <summary>
/// The Journal of somebody who has found two thirds of everything: <c>--kit=journal:map</c>, <c>journal:enemies</c> a chapter's contents, <c>journal:enemies:2</c> its third
/// section, <c>journal:enemies:2:1</c> that one's second page, <c>journal:enemies:new</c>, <c>journal:enemies:large</c> with the picture over the screen, <c>journal:enemies:locked</c>.
/// </summary>
internal static class JournalTrial
{
    private const double Found = .66, Looked = .97;
    private static readonly string[] Names = ["Ilse", "Bram", "Tove", "Aldric"];

    /// <returns>Whether it is laid out: its chapters are listed beside the game.</returns>
    public static Func<bool> Open(KitTools kit, OpenThings open, string view)
    {
        string[] parts = view.Split(':');
        Reading game = SomeCompany.Of("full");
        string how = parts.ElementAtOrDefault(2) ?? "";
        JournalBook book = new(game, Filled(game), new(kit, () => game, new(ContentHere.Folder, "en", Teller.Of(ContentHere.Folder, "en")), ContentHere.Folder, "en"), _ => how != "locked", _ => { }, _ => { });
        JournalChapter? chapter = parts.ElementAtOrDefault(1) is { } named && named != "map" ? Enum.Parse<JournalChapter>(named, ignoreCase: true) : null;
        int? section = int.TryParse(how, CultureInfo.InvariantCulture, out int number) ? number : null;
        JournalPage page = new(kit, book, new(chapter, section, Page: int.Parse(parts.ElementAtOrDefault(3) ?? "0", CultureInfo.InvariantCulture), IsNewest: how == "new"), open.CloseTop) { IsLargeAtOnce = how == "large" };
        open.Open(page, Layer.Page, onEscape: () => { if (!page.StepBack()) open.CloseTop(); });
        return () => page.IsLaid;
    }

    /// <summary>Always the same two thirds.</summary>
    private static Profile Filled(Reading game)
    {
        Random dice = new(7);
        DateTimeOffset day = new(2027, 1, 1, 12, 0, 0, TimeSpan.Zero);
        List<ProfileEntry> all = [];
        foreach (string name in JournalChapters.All.SelectMany(chapter => game.Journal(chapter).Entries).SelectMany(entry => entry.Names))
        {
            if (dice.NextDouble() > Found) continue;
            all.Add(new(name, "trial", 1, day.AddMinutes(dice.Next(9999))) { With = new Dictionary<string, string> { ["A"] = Names[dice.Next(2)], ["B"] = Names[2 + dice.Next(2)], [JournalWords.Who] = Names[dice.Next(4)] } });
            if (dice.NextDouble() < Looked) all.Add(new(ChapterFinds.Looked(name), "trial", 1, day));
        }
        string file = Path.Combine(Path.GetTempPath(), $"journal-trial-{Environment.ProcessId}.json");
        File.WriteAllBytes(file, JsonSerializer.SerializeToUtf8Bytes(all));
        Profile profile = Profile.Open(file);
        File.Delete(file);
        return profile;
    }
}
