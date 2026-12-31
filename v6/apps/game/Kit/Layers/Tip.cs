using Misfits.Core;

namespace Misfits.Game.Kit.Layers;

/// <summary>One part of a sum, or one reason: "Cooking +12", "Nobody works here".</summary>
public sealed record TipRow(Line Says, Amount? HowMuch = null);

/// <summary>What stands under the pointer: a name, perhaps a sentence, and where a number comes from or why something can't be done.</summary>
public sealed record Tip(Line Name, Line? Says = null)
{
    public Seq<TipRow> Rows { get; init; } = [];
}
