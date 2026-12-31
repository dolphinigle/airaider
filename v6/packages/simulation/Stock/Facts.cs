using Misfits.Core;

namespace Misfits.Stock;

public sealed record Spoiled(Seq<Price> What) : Fact;

/// <summary>Work or needs used the last of it.</summary>
public sealed record RanOut(Key<Good> Good) : Fact;

public sealed record FellInDebt : Fact;
