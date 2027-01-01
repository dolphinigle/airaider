using Misfits.Core;

namespace Misfits.Game.Fort.Page.Held;

/// <summary>What a place thinks of somebody who is held over it.</summary>
public enum Welcome
{
    /// <summary>There is no place here, or they are at home here.</summary>
    None,
    Good,
    /// <summary>Nowhere else would they add more.</summary>
    Best,
    Refused,
}

/// <summary>A piece of the note beside the one who is held.</summary>
public abstract record NotePart;
/// <param name="IsStruck">They haven't got it.</param>
public sealed record NoteIcon(string Key, bool IsStruck = false) : NotePart;
public sealed record NoteFace(string Look) : NotePart;
public sealed record NoteWords(string Says) : NotePart;
/// <summary>What is gained or lost: large, green or red.</summary>
public sealed record NoteGain(Amount Gain) : NotePart;
public sealed record NoteArrow : NotePart;

/// <summary>What is said to the one in hand, over one place.</summary>
/// <param name="Rows">The note beside them.</param>
/// <param name="Does">Sent when they are let go here. None: they go back.</param>
/// <param name="Place">Which place it is; as long as it is the same one, nothing is said anew.</param>
public sealed record PlaceSays(Welcome Welcome, Seq<Seq<NotePart>> Rows, Command? Does, object? Place)
{
    public Amount Gain { get; init; }
    /// <summary>What they work with there; they say something about it.</summary>
    public Key<Units.Skill>? Skill { get; init; }
}
