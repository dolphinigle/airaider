using Misfits.Core;

namespace Misfits.Asks;

public enum FieldSort
{
    Text, Texts, Name, Names, OneOf, SomeOf, Nearest, AsItIs,
    /// <summary>Only whoever asks knows what is good.</summary>
    Other,
}

/// <summary>What a field checks, as data: the server is told it, so that it asks for the right thing and knows an answer from rubbish (v6-ai.md, part 2).</summary>
public sealed record FieldForm(string Name, FieldSort Sort)
{
    /// <summary>Letters of one text.</summary>
    public int? Longest { get; init; }
    public int? Shortest { get; init; }
    public int? Words { get; init; }
    public bool HasNoDigits { get; init; }
    public int? Least { get; init; }
    public int? Most { get; init; }
    /// <summary>What can be picked.</summary>
    public Seq<string> Of { get; init; } = [];
    public Seq<string> Speakers { get; init; } = [];
}
