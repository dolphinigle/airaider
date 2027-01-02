using Misfits.Content;
using Misfits.Core;
using Misfits.Modules;
using Misfits.NewGame;
using Misfits.Calendar;
using Misfits.Player;
using Misfits.Session;

// Player <content folder> <folder for saves and the report> [companies] [years] [first seed] [a save to begin from]: whole games, each company with other dice.
if (args is not [var content, var folder, ..])
{
    Console.Error.WriteLine("Which content folder, and which folder for the saves and the report?");
    return 2;
}
string? from = args.ElementAtOrDefault(5);
int companies = Number(2, 3), years = Number(3, 4), seed = Number(4, 1);
ContentFiles files = ContentFolder.Read(content);
Rules rules = new(files, GameModules.All());
Reached reached = new();
List<string> faults = [];
for (int number = 0; number < companies; number++)
{
    string home = Path.Combine(folder, $"company-{seed + number}");
    // Only what an earlier run of this wrote.
    if (Directory.Exists(home)) Directory.Delete(home, recursive: true);
    Directory.CreateDirectory(home);
    SessionPlace place = new(Path.Combine(home, "saves"), Path.Combine(home, "reports"), "player", ContentFolder.Fingerprint(files), reading => new(reading.CompanyName(), reading.Week()));
    using LongGame game = new(rules, place, Profile.Open(Path.Combine(home, "profile.json")), seed + number, reached, from is null ? null : StateIn(from, place));
    if (game.Play(years) is { } fault) faults.Add($"company {seed + number}: {fault}");
}
string report = Path.Combine(folder, "never-met.txt");
File.WriteAllLines(report, reached.NeverMet(rules.Read(rules.Start(0))));
Console.WriteLine("The commands that took longest:");
foreach (string one in reached.Slowest(5)) Console.WriteLine(one);
Console.WriteLine($"What was never met: {report}");
foreach (string fault in faults) Console.WriteLine("FAULT " + fault);
return faults.Count == 0 ? 0 : 1;

GameState StateIn(string save, SessionPlace place)
{
    using GameSession saved = GameSession.Open(rules, save, Profile.Open(Path.Combine(folder, "profile-of-the-save.json")), place);
    return saved.Reading.State;
}

int Number(int at, int otherwise) => args.Length > at ? int.Parse(args[at], System.Globalization.CultureInfo.InvariantCulture) : otherwise;
