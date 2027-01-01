namespace Misfits.Game.Effects;

/// <summary>What the player wants to see of them: an option.</summary>
public enum EffectAmount { Full, Half, Off }

/// <summary>How much may be on the screen at once (docs/design/v6-media.md part 6).</summary>
public static class EffectLimits
{
    private const int MostBits = 2_000;

    public static EffectAmount Amount { get; set; } = EffectAmount.Full;
    public static int Most => Of(MostBits);

    /// <summary>Half of each number too, but never none.</summary>
    public static int Of(int many) => Amount switch { EffectAmount.Full => many, EffectAmount.Half => many / 2 + many % 2, _ => 0 };
}
