namespace Misfits.Core;

/// <summary>A text by its key, with what goes into it. The sentence itself stands in content, so it can be translated.</summary>
public sealed record Line(string Key, Seq<Slot> With)
{
    public static Line Of(string key, params ReadOnlySpan<(string Slot, Said Said)> with)
    {
        Slot[] slots = new Slot[with.Length];
        for (int i = 0; i < with.Length; i++) slots[i] = new(with[i].Slot, with[i].Said);
        return new(key, Seq.Of<Slot>(slots));
    }
}

/// <summary>What stands at {name} in a text.</summary>
public sealed record Slot(string Name, Said Said);

/// <summary>Something said inside a text. A module adds its own kinds: Units a person, by whatever they are called when the text is read.</summary>
public abstract record Said
{
    public static implicit operator Said(string text) => new Word(text);
    public static implicit operator Said(Amount amount) => new Number(amount);
    public static implicit operator Said(Share share) => new Percentage(share);
    public static implicit operator Said(Line line) => new Phrase(line);
}

/// <summary>As it is, in every language: a name the player typed.</summary>
public sealed record Word(string Text) : Said;
public sealed record Number(Amount Amount) : Said;
public sealed record Percentage(Share Share) : Said;
/// <summary>Another text: the name of a good, of a building.</summary>
public sealed record Phrase(Line Line) : Said;
