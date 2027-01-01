using System.Collections;
using System.Reflection;
using System.Text.Json;

namespace Misfits.Core;

/// <summary>Reads all content, and looks whether every row points at something that exists and passes what its module asks of it.</summary>
public static class ContentCheck
{
    internal static List<Fault> Load(Registry all, ContentFiles files, JsonSerializerOptions form)
    {
        List<Fault> faults = [];
        Balance balance = new(files, faults);
        foreach (ContentKind kind in all.AllContent) kind.Load(files, balance, form, faults);
        // A row that couldn't be read never took its numbers: they are not to blame.
        if (faults.Count == 0) faults.AddRange(balance.NotWanted(all.AllContent));
        return faults;
    }

    /// <summary>Everything that is wrong with this content, or nothing.</summary>
    public static Seq<Fault> Of(ContentFiles files, params IEnumerable<Module> modules)
    {
        Rules rules;
        try { rules = new(files, modules); }
        catch (FaultyContent faulty) { return faulty.Faults; }
        Seq<Fault> spare = new Balance(files, []).OfNoKind(rules.All.AllContent).ToSeq();
        if (spare.Count > 0) return spare;
        Reading reading = rules.Read(rules.Start(0));
        // A module's own checks follow keys to other rows, so first every key must lead somewhere.
        Seq<Fault> dead = InEveryRow(rules, value => DeadKeys(rules.All, value));
        return dead.Count > 0 ? dead : InEveryRow(rules, value => rules.All.ChecksOf(value.GetType()).SelectMany(check => check(reading, value)));
    }

    /// <summary>Keys of released builds ("fort/buildings/kitchen") that are gone: a save may still hold them.</summary>
    public static IEnumerable<Fault> LostKeys(Rules rules, IEnumerable<string> released) => released
        .Where(key => key.Length > 0 && !rules.All.AllContent.Any(kind => key.StartsWith(kind.Path + "/", StringComparison.Ordinal) && kind.Has(key[(kind.Path.Length + 1)..])))
        .Select(key => new Fault("keys.lock", 0, key, "This key stood in a released build and is gone."));

    /// <summary>What a loaded state points at and content no longer has.</summary>
    internal static IEnumerable<string> DeadKeysIn(Rules rules, GameState state) =>
        rules.Parts.SelectMany(part => Look(state.Get(part), part.Name, value => DeadKeys(rules.All, value)));

    private static Seq<Fault> InEveryRow(Rules rules, Func<object, IEnumerable<string>> look) => (
        from kind in rules.All.AllContent
        from row in kind.All
        from what in Look(row.Row, "", look)
        select new Fault(row.Source.File, row.Source.Line, row.Key, what)).ToSeq();

    /// <summary>Goes through a row with everything in it. "At" is the way there: when[0].trait.</summary>
    private static IEnumerable<string> Look(object value, string at, Func<object, IEnumerable<string>> look)
    {
        foreach (string fault in look(value)) yield return at.Length == 0 ? fault : $"{at}: {fault}";
        foreach ((string way, object inside) in Inside(value))
            foreach (string fault in Look(inside, at.Length == 0 || way[0] == '[' ? at + way : $"{at}.{way}", look)) yield return fault;
    }

    private static IEnumerable<string> DeadKeys(Registry all, object value) => value switch
    {
        IKey key => DeadKey(all, key.Of, key.Name),
        BonusRow bonus => OfBonus(all, bonus),
        _ => [],
    };

    private static IEnumerable<string> DeadKey(Registry all, Type def, string key) => all.ContentOf(def) is var kind && kind.Has(key) ? [] : [$"there is no {kind.Path}/{key}."];

    private static IEnumerable<string> OfBonus(Registry all, BonusRow bonus)
    {
        if (all.StatNamed(bonus.Stat) is not { } stat) return [$"there is no number called '{bonus.Stat}'."];
        if (bonus.Of is not { } of) return [];
        if (stat.OfWhat is not { } what) return [$"'{bonus.Stat}' is one number, so it has no \"of\"."];
        return DeadKey(all, what, of);
    }

    private static IEnumerable<(string Way, object Value)> Inside(object value)
    {
        Type type = value.GetType();
        if (type.IsPrimitive || type.IsEnum || value is string or Type or IKey or IRole or IEnumerable<string>) return [];
        if (value is IDictionary table) return table.Keys.Cast<object>().SelectMany(key => new[] { ($"[{key}]", key), ($"[{key}]", table[key]!) });
        if (value is IEnumerable list) return list.Cast<object>().Select((one, number) => ($"[{number}]", one));
        return from field in type.GetProperties(BindingFlags.Public | BindingFlags.Instance)
               where field.GetIndexParameters().Length == 0 && field.GetValue(value) is not null
               select (JsonNamingPolicy.CamelCase.ConvertName(field.Name), field.GetValue(value)!);
    }
}
