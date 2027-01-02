using System.Reflection;
using Misfits.Calendar;
using Misfits.Cli;
using Misfits.Content;
using Misfits.Core;
using Misfits.Modules;
using Misfits.NewGame;
using Misfits.Session;
using Misfits.Week;

// The game as text: Cli <content folder> <folder for saves>. A line in, a page out; "quit" or the end of the input leaves.
// Cli <content folder> --again <error report> plays an error again: 1 if it still comes, 0 if it is mended.
if (args is [var with, "--again", var report]) return Again(ErrorReport.Read(report), new(ContentFolder.Read(with), GameModules.All()));
if (args is not [var content, var home])
{
    Console.Error.WriteLine("Which content folder, and which folder for the saves?");
    return 1;
}

ContentFiles files = ContentFolder.Read(content);
Rules rules = new(files, GameModules.All());
string build = Assembly.GetExecutingAssembly().GetCustomAttribute<AssemblyInformationalVersionAttribute>()?.InformationalVersion ?? "";
SessionPlace place = new(Path.Combine(home, "saves"), Path.Combine(home, "reports"), build, ContentFolder.Fingerprint(files), reading => new(reading.CompanyName(), reading.Week()));
Profile profile = Profile.Open(Path.Combine(home, "profile.json"));
GameState start = rules.Start(BitConverter.ToUInt64(Guid.NewGuid().ToByteArray()));
using TextGame game = new(new(rules, new(Texts.Read(content, "en")), GamePages.All(), typeof(EndWeek), profile, place), new(rules, start, new(), profile, place));
Console.WriteLine("Fort Misfits, as text. Type help.");
while (Console.ReadLine() is { } line && line != "quit") Console.WriteLine(game.Do(line) + "\n");
return 0;

static int Again(ErrorReport report, Rules rules)
{
    Console.WriteLine($"{report.About.Game.Company}, week {report.About.Game.Week}, build {report.About.Build}\nIt said then:\n{report.Error}\n\nThe commands: {report.Commands}\n");
    try { report.PlayAgain(rules); }
    catch (Exception fault)
    {
        Console.WriteLine($"It comes again:\n{fault}");
        return 1;
    }
    Console.WriteLine("It plays through to the last command: mended, or it came from what was shown.");
    return 0;
}
