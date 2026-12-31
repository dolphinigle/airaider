namespace Misfits.Core;

/// <summary>A row of content: a good, a building, an event. Its type is the form of its file.</summary>
public interface IRow<TSelf> where TSelf : class
{
    Key<TSelf> Key { get; }
}

/// <summary>A number the balance tool makes. It stands in balance.json under the row's key, never in the row.</summary>
[AttributeUsage(AttributeTargets.Property)]
public sealed class FromBalanceAttribute : Attribute;

/// <summary>The words every row of this type must have in each language: its name, its short text.</summary>
[AttributeUsage(AttributeTargets.Class)]
public sealed class WordsAttribute(params string[] fields) : Attribute
{
    public string[] Fields => fields;
    /// <summary>Those it can do without: a word of its own for a woman, where a language has one.</summary>
    public string[] MayHave { get; init; } = [];
}

/// <summary>A row whose words are not the same as its neighbours': a name for each tier it can reach.</summary>
public interface IWorded
{
    IEnumerable<string> Words { get; }
}
