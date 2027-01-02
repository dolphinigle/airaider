using System.Text.Json;
using Misfits.Session;

namespace Misfits.Game.Gallery;

/// <summary>A folder of made-up saves for the Kit's own page: only their first lines, which are all that a list reads.</summary>
internal static class SomeSaves
{
    public static Saves Written()
    {
        string folder = Path.Combine(Path.GetTempPath(), "misfits-kit-saves");
        if (Directory.Exists(folder)) Directory.Delete(folder, recursive: true);
        Directory.CreateDirectory(folder);
        DateTimeOffset now = DateTimeOffset.Now;
        (string Company, string Title, int Week, SaveKind Kind, TimeSpan Ago)[] all =
        [
            ("The Iron Larks", "The Iron Larks", 14, SaveKind.Now, TimeSpan.FromMinutes(4)), ("The Iron Larks", "The Iron Larks", 13, SaveKind.WeekStart, TimeSpan.FromMinutes(40)),
            ("The Iron Larks", "Before the dragon", 12, SaveKind.Own, TimeSpan.FromDays(1)), ("The Iron Larks", "The Iron Larks", 9, SaveKind.Own, TimeSpan.FromDays(12)),
            ("The Salt Crows", "The Salt Crows", 57, SaveKind.Own, TimeSpan.FromDays(400)), ("The Salt Crows", "A name that is as long as a name may be", 31, SaveKind.Own, TimeSpan.FromDays(401)),
        ];
        for (int at = 0; at < all.Length; at++)
            File.WriteAllText(Path.Combine(folder, $"{at}.save"), JsonSerializer.Serialize(new AboutSave("0.6.2", "", new(all[at].Company, all[at].Week), all[at].Company, all[at].Title, all[at].Kind, now - all[at].Ago)) + "\n");
        File.WriteAllText(Path.Combine(folder, "broken.save"), "no save\n");
        return new(folder);
    }
}
