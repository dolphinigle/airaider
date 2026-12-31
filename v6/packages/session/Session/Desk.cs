using System.Text.Json;

namespace Misfits.Session;

/// <summary>
/// The screens' own choices that a save keeps: the last tab and sorting of a page, the opened rows of the goods bar. It lies beside the game's
/// state, and no rule reads it.
/// </summary>
public sealed class Desk
{
    private readonly SortedDictionary<string, JsonElement> _choices;

    public Desk() : this([]) { }

    internal Desk(SortedDictionary<string, JsonElement> choices) => _choices = choices;

    internal SortedDictionary<string, JsonElement> Choices => _choices;

    /// <summary>A choice that can no longer be read (the page has changed since) is as good as none.</summary>
    public T Get<T>(string what, T otherwise)
    {
        if (!_choices.TryGetValue(what, out JsonElement choice)) return otherwise;
        try { return choice.Deserialize<T>() ?? otherwise; }
        catch (JsonException) { return otherwise; }
    }

    public void Set<T>(string what, T choice) => _choices[what] = JsonSerializer.SerializeToElement(choice);
}
