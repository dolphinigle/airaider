using Godot;
using Misfits.Game.Kit;

namespace Misfits.Game.Fort;

/// <summary>Where a large flag's cloth is, and how it flies.</summary>
/// <param name="Picture">The key of the blank woodcut cloth.</param>
/// <param name="Edges">Its upper and lower edge, from the pole to its end, in shares of the picture's height.</param>
/// <param name="High">The picture's height for its width.</param>
internal sealed record LargeCloth(string Picture, float[][] Edges, float High)
{
    /// <summary>How it is turned, how it rises towards its end, and how high it waves. All nothing: it hangs still, as it is drawn.</summary>
    public (float Turned, float Rises, float Waves) Flies { get; init; }
}

/// <summary>The company's flag large and as a woodcut: the design follows the folds of a drawn cloth, and waves with it.</summary>
internal sealed partial class LargeFlag : FlagDesign
{
    /// <summary>Round the cloth, in shares of its width: so far it rises and waves beyond its own picture.</summary>
    private const float Above = .25f, Beside = .15f, Before = .02f;

    /// <param name="wide">Of the cloth.</param>
    /// <param name="detail">How large its pictures are needed, 1 in full.</param>
    public LargeFlag(KitTools kit, LargeCloth cloth, float wide, float detail = 1) : base(kit.Pictures, cloth.Picture, "flying", "large_flag", TallOf(cloth), detail)
    {
        Vector2 quad = new(Before + 1 + Beside, Above + cloth.High + Above), corner = new(Before, Above);
        (Size, Corner, Visible) = (quad * wide, corner * wide, false);
        Look("edges", cloth.Edges.Select(edge => new Vector2(edge[0], edge[1])).ToArray());
        Look("quad", quad);
        Look("corner", corner);
        Look("high", cloth.High);
        Look("turned", cloth.Flies.Turned);
        Look("rises", cloth.Flies.Rises);
        Look("waves", cloth.Flies.Waves);
    }

    /// <summary>The cloth's upper corner at the pole, from its own.</summary>
    public Vector2 Corner { get; }

    protected override Vector2 EmblemBox => new(1, .74f);

    /// <summary>The cloth itself is less high than its picture.</summary>
    private static float TallOf(LargeCloth cloth) => cloth.High * cloth.Edges.Average(edge => edge[1] - edge[0]);
}
