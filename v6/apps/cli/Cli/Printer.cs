using System.Collections;
using System.Globalization;
using System.Reflection;
using System.Text;
using Misfits.Content;
using Misfits.Core;

namespace Misfits.Cli;

/// <summary>
/// The one printer for every view: it walks through the value, a line a field, a table for a list of rows. So a new field of a view is printed
/// without new code. The choices it meets become numbered buttons.
/// </summary>
internal sealed class Printer(Reading reading, Teller teller, bool isExact = false)
{
    private const string Gap = "  ";
    private readonly List<Choice> _buttons = [];

    /// <summary>In the order in which they were printed; the first is number 1.</summary>
    public IReadOnlyList<Choice> Buttons => _buttons;

    public IReadOnlyList<string> Lines(string title, object? view)
    {
        List<string> lines = [$"== {title} =="];
        if (view is null) lines.Add("It is gone.");
        else if (IsBlock(view)) lines.AddRange(Fields(view));
        else lines.AddRange(Field("", view));
        lines.AddRange(_buttons.Select((button, at) => Button(at + 1, button)));
        return lines;
    }

    /// <summary>Exactly what can be typed to send it.</summary>
    public string Typed(Command command) => string.Join(' ', [command.GetType().Name, .. PropertiesOf(command).Select(part => InQuotes(Short(part.GetValue(command)), part.GetValue(command)))]);

    public string Told(Fact fact) => PropertiesOf(fact).Length == 0 ? Plain(fact.GetType().Name) : $"{Plain(fact.GetType().Name)}: {Short(fact)}";

    /// <summary>HowMuch is "How much".</summary>
    public static string Plain(string name)
    {
        StringBuilder plain = new();
        foreach (char letter in name.Split('`')[0])
        {
            if (char.IsUpper(letter) && plain.Length > 0) plain.Append(' ').Append(char.ToLowerInvariant(letter));
            else plain.Append(plain.Length == 0 ? char.ToUpperInvariant(letter) : letter);
        }
        return plain.ToString();
    }

    private string Button(int number, Choice button)
    {
        string cost = Short(button.Cost), says = $"[{number}] {Typed(button.Command)}";
        if (cost.Length > 0) says += $" ({cost})";
        return button.Refused is { } no ? $"{says} - not now: {teller.Tell(reading, no.Why)}" : says;
    }

    private IEnumerable<string> Fields(object value) => PropertiesOf(value).SelectMany(field => Field(Plain(field.Name), field.GetValue(value)));

    private IEnumerable<string> Field(string name, object? value)
    {
        string start = name.Length == 0 ? "" : $"{name}: ";
        switch (value)
        {
            case null: return [];
            case Choice choice:
                _buttons.Add(choice);
                return [];
            case IEnumerable<Choice> choices:
                _buttons.AddRange(choices);
                return [];
            case IDictionary table:
                return [$"{start}{(table.Count == 0 ? "none" : "")}".TrimEnd(), .. table.Keys.Cast<object>().Select(key => $"{Gap}{Short(key)}: {Short(table[key])}")];
            case IEnumerable list and not string:
                object[] rows = [.. list.Cast<object>()];
                if (rows.Length == 0) return [$"{start}none"];
                return rows.All(IsBlock) ? [start.TrimEnd(), .. Table(rows).Select(line => Gap + line)] : [start + string.Join(", ", rows.Select(Short))];
            default:
                return IsBlock(value) ? [start.TrimEnd(), .. Fields(value).Select(line => Gap + line)] : [start + Short(value)];
        }
    }

    private IEnumerable<string> Table(object[] rows)
    {
        if (rows.Any(row => row.GetType() != rows[0].GetType())) return rows.Select(row => $"{Plain(row.GetType().Name)}: {Short(row)}");
        PropertyInfo[] columns = PropertiesOf(rows[0]);
        string[][] cells = [[.. columns.Select(column => Plain(column.Name))], .. rows.Select(row => columns.Select(column => Short(column.GetValue(row))).ToArray())];
        int[] shown = [.. Enumerable.Range(0, columns.Length).Where(column => cells.Skip(1).Any(row => row[column].Length > 0))];
        int[] widths = [.. shown.Select(column => cells.Max(row => row[column].Length))];
        return cells.Select(row => string.Join(Gap, shown.Select((column, at) => row[column].PadRight(widths[at]))).TrimEnd());
    }

    /// <summary>In one piece, for a cell, a fact or a word of a command.</summary>
    public string Short(object? value) => value switch
    {
        null => "",
        string text => text,
        bool isSo => isSo ? "yes" : "no",
        Amount amount when isExact => amount.ToString(),
        Share share when isExact => share.ToString(),
        Amount amount => teller.Says(reading, amount),
        Share share => teller.Says(reading, share),
        Line line => teller.Tell(reading, line),
        Said said => teller.Says(reading, said),
        Refusal refusal => teller.Tell(reading, refusal.Why),
        Cost cost => string.Join(", ", [.. cost.Pays.Select(price => Short(price)), .. cost.Holds.Select(price => $"keeps {Short(price)}")]),
        Price price => $"{Short(price.HowMuch)} {price.What}",
        IId id => NameOf(id),
        IKey key => teller.Tell(reading, Line.Of($"{reading.Rules.All.ContentOf(key.Of).Path}/{key.Name}/name")),
        Choice choice => Numbered([choice]),
        IEnumerable<Choice> choices => Numbered(choices),
        Command command => Typed(command),
        IFormattable number when value.GetType().IsPrimitive => number.ToString("#,0", CultureInfo.InvariantCulture),
        IDictionary table => string.Join(", ", table.Keys.Cast<object>().Select(key => $"{Short(key)} {Short(table[key])}")),
        IEnumerable list => string.Join(", ", list.Cast<object>().Select(Short)),
        _ when IsBlock(value) => InOneLine(value),
        _ => value.ToString()!,
    };

    private string InOneLine(object value)
    {
        PropertyInfo[] fields = PropertiesOf(value);
        return fields is [var only] ? Short(only.GetValue(value)) : string.Join(", ", fields.Select(field => (field.Name, Says: Short(field.GetValue(value)))).Where(field => field.Says.Length > 0).Select(field => $"{Plain(field.Name).ToLowerInvariant()} {field.Says}"));
    }

    private string Numbered(IEnumerable<Choice> choices) => string.Join(' ', choices.Select(choice =>
    {
        _buttons.Add(choice);
        return $"[{_buttons.Count}]";
    }));

    /// <summary>With its number where two have the same name.</summary>
    private string NameOf(IId id)
    {
        Called called = reading.Rules.All.CalledOf(id.Of);
        string name = Name(id);
        return called.All(reading).Any(other => other.Number != id.Number && Name(other) == name) ? $"{name}#{id.Number}" : name;

        string Name(IId one) => teller.Says(reading, called.Name(reading, one));
    }

    private static string InQuotes(string word, object? value) => value switch
    {
        null => "-",
        IFormattable when value.GetType().IsPrimitive => word.Replace(",", ""),
        _ => word.Contains(' ') || word.Length == 0 ? $"\"{word}\"" : word,
    };

    /// <summary>Something with fields of its own, as a view or a row of it.</summary>
    private static bool IsBlock(object value) => value is not (string or Amount or Share or Line or Said or Refusal or Cost or Price or Holding or IId or IKey or IRole or Choice or Command or IEnumerable)
        && !value.GetType().IsPrimitive && !value.GetType().IsEnum;

    private static PropertyInfo[] PropertiesOf(object value) => [.. value.GetType().GetProperties(BindingFlags.Public | BindingFlags.Instance).Where(field => field.GetIndexParameters().Length == 0)];
}
