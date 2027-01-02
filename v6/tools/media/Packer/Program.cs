using System.Globalization;
using Misfits.Media;
using Misfits.Packer;

// v6/tools/media/README.md says how these are used.
const string Usage = """
    packer pack  <sets.json> <folder of packs> [--only <list> [--all-said]] [--grown <set>,<set>]
    packer check <sets.json> <folder of packs>
    packer list  <sets.json> [<set>]
    """;

if (args.Length < 2)
{
    Console.Error.WriteLine(Usage);
    return 2;
}
const long Spare = 20_000_000_000; // what stays free on this disk, for everybody who works on it
var table = SetTable.Read(args[1]);
return args[0] switch
{
    "pack" => PackAll(args[2]),
    "check" => Check(args[2]),
    "list" => List(args.ElementAtOrDefault(2)),
    _ => 2,
};

int PackAll(string folder)
{
    const string LeftOut = "- ";
    List<string>? lines = Option("--only") is { } list ? [.. File.ReadAllLines(list).Where(line => line.Length > 0 && line[0] != '#')] : null;
    var all = table.Sets.SelectMany(set => table.List(set).Select(file => new Wanted(file, set.Group))).ToList();
    // Whoever adds a set says whether a build has it; otherwise its pictures are missing at the designer's and nobody notices.
    string[] unsaid = lines is null || !args.Contains("--all-said") ? [] : [.. all.Select(w => w.File.Key)
        .Where(key => !lines.Exists(line => key.StartsWith(line.StartsWith(LeftOut, StringComparison.Ordinal) ? line[LeftOut.Length..] : line, StringComparison.Ordinal)))
        .Select(key => key[..(key.LastIndexOf('/') + 1)]).Distinct().Order(StringComparer.Ordinal)];
    if (unsaid.Length > 0)
    {
        Console.Error.WriteLine($"Nothing says whether these go into a build; add a line for each, with \"{LeftOut}\" before what stays out: {string.Join(", ", unsaid.Take(10))}");
        return 1;
    }
    var wanted = all.Where(w => lines is null || lines.Exists(start => w.File.Key.StartsWith(start, StringComparison.Ordinal))).ToList();
    var packer = new Packer(folder, Quarter.Of);
    var before = packer.Sizes();
    if (Grown(wanted, before) is { Count: > 0 } grown)
    {
        Console.Error.WriteLine($"Grown by more than a tenth: {string.Join(", ", grown)}. If that is meant: --grown {string.Join(',', grown)}");
        return 1;
    }
    if (new DriveInfo(Directory.CreateDirectory(folder).FullName).AvailableFreeSpace - packer.Growth(wanted) is var left && left < Spare)
    {
        Console.Error.WriteLine($"The packs would leave {left / 1_000_000_000} GB free on this disk; {Spare / 1_000_000_000} GB have to stay.");
        return 1;
    }
    var added = packer.Bring(wanted);
    foreach (var (set, (files, bytes)) in packer.Sizes())
        Console.WriteLine(string.Create(CultureInfo.InvariantCulture, $"{set,-14}{files,8}{bytes / 1e6,10:0.0} MB"));
    Console.WriteLine(string.Create(CultureInfo.InvariantCulture, $"{added} files added, {packer.Sizes().Values.Sum(s => s.Bytes) / 1e9:0.00} GB in all"));
    return 0;
}

// A set that grows much is mostly a mistake (originals in the folder, a lower compression), and the player downloads it.
List<string> Grown(List<Wanted> wanted, SortedDictionary<string, (int Files, long Bytes)> before)
{
    var allowed = Option("--grown")?.Split(',') ?? [];
    return [.. wanted.GroupBy(w => Keys.SetOf(w.File.Key))
        .Where(set => before.TryGetValue(set.Key, out var was) && set.Sum(w => new FileInfo(w.File.Path).Length) > was.Bytes * 11 / 10)
        .Select(set => set.Key).Except(allowed)];
}

int Check(string folder)
{
    var loose = new LooseFiles(table);
    var wrong = 0;
    foreach (var pack in Pack.All(folder))
    {
        using var data = File.OpenRead(pack.Data);
        foreach (var (key, entry) in pack.Entries.OrderBy(e => e.Value.Place))
        {
            data.Position = entry.Place;
            var bytes = new byte[entry.Length];
            data.ReadExactly(bytes);
            var whole = Entry.SumOf(bytes) == entry.Sum;
            if (whole && (key.StartsWith(Keys.Small, StringComparison.Ordinal) || loose.Find(key)?.Read().AsSpan().SequenceEqual(bytes) == true))
                continue;
            wrong++;
            Console.Error.WriteLine($"{pack.Name}: {key} {(whole ? "is another file than its source" : "is broken")}");
        }
    }
    Console.WriteLine(wrong == 0 ? "Every packed file is the same as its source." : $"{wrong} files are wrong.");
    return wrong == 0 ? 0 : 1;
}

int List(string? only)
{
    foreach (var set in table.Sets.Where(set => only is null || set.Set == only))
    {
        var files = table.List(set);
        if (only is not null)
            foreach (var file in files)
                Console.WriteLine($"{file.Key} {file.Path}");
        Console.WriteLine($"{set.Set}: {files.Count} files");
    }
    return 0;
}

string? Option(string name) => Array.IndexOf(args, name) is >= 0 and var at ? args.ElementAtOrDefault(at + 1) : null;
