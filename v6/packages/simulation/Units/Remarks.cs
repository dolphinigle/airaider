using Misfits.Core;

namespace Misfits.Units;

/// <summary>What somebody said at a moment. It stays as it was said, whatever becomes of who said it.</summary>
/// <param name="Line">A number that picks one of the lines they have for the moment.</param>
public sealed record Remark(Id<Unit> By, Tongue Tongue, Key<Moment> Moment, int Line)
{
    /// <summary>The other person of the moment: {B} in the line.</summary>
    public Id<Unit>? About { get; init; }
    /// <summary>The AI's words in place of the line.</summary>
    public string? Says { get; init; }
    /// <summary>How the AI's words are said. None: as everything at this moment.</summary>
    public Key<Noise>? Sounds { get; init; }
}

public static class Remarks
{
    /// <summary>Whatever number of lines there is for a moment, each comes as often.</summary>
    private const int ManyLines = 1_000_000;

    /// <summary>One of the lines they have for it.</summary>
    public static Remark Say(this Reading reading, Dice dice, Id<Unit> by, Key<Moment> moment, Id<Unit>? about = null) => new(by, reading.TongueOf(by), moment, dice.Below(ManyLines)) { About = about };
}
