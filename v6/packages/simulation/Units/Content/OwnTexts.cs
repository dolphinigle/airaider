using Misfits.Core;

namespace Misfits.Units;

/// <summary>What a text belongs to. Those of a look, the faces and the poses are what somebody is drawn from.</summary>
public enum TextPart { Life, Fight, Speech, Wishes, Look, Face, Pose }

/// <summary>One of the three figures that are heard.</summary>
public enum Figure { Attack, Work, Leisure }

/// <summary>Something that can be written about somebody: their life story, how they speak, what their weapon is called.</summary>
/// <param name="Longest">So many letters it may have.</param>
[Words("name")]
public sealed record OwnText(Key<OwnText> Key, int Order, TextPart Part, int Longest) : IRow<OwnText>
{
    /// <summary>What they call their attack. The game has a name for it too, so it has to know which text this is.</summary>
    public static readonly Key<OwnText> Attack = new("attack");

    /// <summary>A few words of their life, in place of the story that was dealt to them.</summary>
    public static readonly Key<OwnText> About = new("about");

    /// <summary>So many letters the AI may write. None: it is the player's alone.</summary>
    public int? FromAi { get; init; }
    /// <summary>Whoever is drawn can be without it: not everybody has a tail.</summary>
    public bool MayBeEmpty { get; init; }
    /// <summary>The figure that is drawn from this pose, where it is one that is heard.</summary>
    public Figure? Heard { get; init; }
    internal bool IsToDrawFrom => Part is TextPart.Look or TextPart.Face or TextPart.Pose;
    public bool OnlyForFighters { get; init; }
    /// <summary>Nobody has it but the player's own person.</summary>
    public bool OnlyForYou { get; init; }
}
