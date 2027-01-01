using Misfits.Content;
using Misfits.Core;
using Misfits.Modules;

// The check of all content before each build: Check <the folder v6>. It prints file, line, row and fault, and fails when there is one.
string v6 = Path.GetFullPath(args is [var folder] ? folder : ".");
string content = Path.Combine(v6, "content");
Seq<Fault> faults = Look();
foreach (Fault fault in faults) Console.WriteLine(fault);
Console.WriteLine(faults.Count == 0 ? "The content is whole." : $"{faults.Count} faults.");
return faults.Count == 0 ? 0 : 1;

Seq<Fault> Look()
{
    try
    {
        ContentFiles files = ContentFolder.Read(content);
        Seq<Fault> rows = ContentCheck.Of(files, GameModules.All());
        if (rows.Count > 0) return rows;
        Rules rules = new(files, GameModules.All());
        return [.. TextCheck.Of(rules, Texts.Read(content, "en"), Code()), .. PeopleWordsCheck.Of(rules, content, "en"), .. EnemyWordsCheck.Of(rules, content, "en"), .. QuestWordsCheck.Of(rules, content, "en"), .. RetirementWordsCheck.Of(rules, content, "en"), .. EnvoyWordsCheck.Of(rules, content, "en"), .. EpithetWordsCheck.Of(rules, content, "en"), .. EventWordsCheck.Of(rules, content, "en"), .. ContentCheck.LostKeys(rules, Lock())];
    }
    catch (FaultyContent faulty) { return faulty.Faults; }
}

IEnumerable<(string File, string Text)> Code() =>
    from place in new[] { "packages", "apps" }
    from file in Directory.EnumerateFiles(Path.Combine(v6, place), "*.cs", SearchOption.AllDirectories).Order(StringComparer.Ordinal)
    where !file.Contains(".Tests", StringComparison.Ordinal) && !file.Contains($"{Path.DirectorySeparatorChar}Test", StringComparison.Ordinal) && !file.Contains(".godot", StringComparison.Ordinal)
    select (Path.GetRelativePath(v6, file), File.ReadAllText(file));

// Every key that stood in a released build: a save may hold it.
string[] Lock() => Path.Combine(content, "keys.lock") is var file && File.Exists(file) ? File.ReadAllLines(file) : [];
