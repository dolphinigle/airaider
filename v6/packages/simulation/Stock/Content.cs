using Misfits.Core;

namespace Misfits.Stock;

/// <param name="Worth">Of the work somebody of level 1 does in a week.</param>
/// <param name="About">All it stands for: whoever writes or draws it reads this.</param>
[Words("name", "flavor")]
public sealed record Good(Key<Good> Key, int Tier, string About, [property: FromBalance] Share Worth) : IRow<Good>
{
    public bool IsFood { get; init; }
    public bool Spoils { get; init; }
    /// <summary>It is used until it breaks, never eaten or drunk.</summary>
    public bool WearsOut { get; init; }
}
