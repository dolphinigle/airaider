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
