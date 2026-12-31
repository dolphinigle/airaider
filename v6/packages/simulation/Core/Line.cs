namespace Misfits.Core;

/// <summary>A text by its key, with what goes into it. The sentence itself stands in content.</summary>
public sealed record Line(string Key, Seq<string> With)
{
    public static Line Of(string key, params ReadOnlySpan<string> with) => new(key, Seq.Of(with));
}
