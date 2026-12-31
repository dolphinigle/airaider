using Misfits.Core;
using Misfits.Fort;
using Misfits.Stock;
using Misfits.Units;

namespace Misfits.Work;

/// <summary>Whatever they did before, they do this from now on.</summary>
public sealed record GiveJob(Id<Unit> Unit, Seat Seat) : Command
{
    /// <summary>Whoever has the seat now. They take the other's old one, if they can.</summary>
    public Id<Unit>? InPlaceOf { get; init; }
}

public sealed record TakeOffJob(Id<Unit> Unit) : Command;

/// <param name="Tile">Counted from 0.</param>
/// <param name="Recipe">None: it stays empty.</param>
public sealed record Paint(Key<BuildingKind> Building, int Tile, Key<Recipe>? Recipe) : Command;

public sealed record SetAuto(Key<BuildingKind> Building, bool IsAuto) : Command;

/// <param name="Until">None: without an end.</param>
public sealed record MakeUntil(Key<BuildingKind> Building, Key<Good> Good, Amount? Until) : Command;

/// <summary>Whether its building may paint this by itself.</summary>
public sealed record AutoMay(Key<Recipe> Recipe, bool May) : Command;

public sealed record LowerLimit(Key<BuildingKind> Building, Key<Good> Good, Amount AtLeast) : Command;

public sealed record Prioritize(Key<BuildingKind> Building, Key<Good> Good, int Priority) : Command;
