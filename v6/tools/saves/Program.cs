using Misfits.Calendar;
using Misfits.Content;
using Misfits.Core;
using Misfits.Modules;
using Misfits.Session;
using Misfits.TestCompany;
using Misfits.Testing;

// Saves <folder> [name]: a company as big as the rules allow, the same forty years old, and the same with a squad about to leave, twice: for greenskins in a fort, and with battle items for the crypt of the concept pictures. They are opened by the game's own rules once, so a save that no longer
// opens is found here and not in the lag test.
if (args is not [var folder, ..])
{
    Console.Error.WriteLine("Which folder for the saves?");
    return 1;
}
Rules rules = new(TestGame.Content, GameModules.All());
SessionPlace place = new(folder, Path.Combine(folder, "reports"), "test", ContentFolder.Fingerprint(TestGame.Content), WeekOf: reading => reading.Week());
foreach ((string name, Func<TestGame> make) in new (string, Func<TestGame>)[] { ("full", FullFort.New), ("old", FullFort.VeryOld), ("quest", () => FullFort.LeavingFor(new("the-captured-fort"), new("melee"), new("ranged"), new("magic"))),
    ("crypt", () => FullFort.Packed(FullFort.Knowing(FullFort.LeavingFor(new("the-crypt"), new("melee"), new("ranged"), new("spirit"))))) })
{
    if (args is [_, var only] && only != name) continue;
    // Only what an earlier run of this wrote.
    string before = Path.Combine(folder, name);
    if (Directory.Exists(before)) Directory.Delete(before, recursive: true);
    using GameSession game = new(rules, rules.Load(make().Saved()), name, new(), Profile.Open(Path.Combine(folder, "profile.json")), place);
}
foreach (string save in Directory.GetFiles(folder, "*.save", SearchOption.AllDirectories)) Console.WriteLine(save);
return 0;
