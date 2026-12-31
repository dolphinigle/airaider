using Misfits.Core;

namespace Misfits.Units;

/// <summary>Something that can be written about somebody: their life story, how they speak, what their weapon is called.</summary>
/// <param name="Longest">So many letters it may have.</param>
[Words("name")]
public sealed record OwnText(Key<OwnText> Key, int Order, int Longest) : IRow<OwnText>
{
    /// <summary>What they call their attack. The game has a name for it too, so it has to know which text this is.</summary>
    public static readonly Key<OwnText> Attack = new("attack");

    /// <summary>Nobody has it but the player's own person.</summary>
    public bool OnlyForYou { get; init; }
}
