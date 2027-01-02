using Misfits.Fight;

namespace Misfits.Game.Battle;

/// <summary>How much is seen where a blow lands (D-1103 point 4478): a hit, a strong one and a critical one are told apart at a glance. The one place where it is tuned; how each kind of damage looks is its row in Effects/Looks.</summary>
internal static class Impact
{
    /// <summary>All of them at once. 1: as their rows say.</summary>
    private const float All = 1.5f;
    private const float Small = 1, Medium = 1.45f, Big = 2, IfCritical = 1.5f, IfResisted = .5f, Back = .8f;

    /// <summary>What a foe that bristles gives back.</summary>
    public const float OfBristles = All * Back;

    public static float Of(Struck struck, bool isCritical) =>
        All * struck.Force switch { Force.Big => Big, Force.Medium => Medium, _ => Small } * (isCritical ? IfCritical : 1) * (struck.Match == Match.Resisted ? IfResisted : 1);

    /// <summary>How wide the place is where its bits begin and its light lies, in centimetres.</summary>
    public static float Wide(float force) => 62 * MathF.Sqrt(force);
}
