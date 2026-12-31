namespace Misfits.Core;

/// <summary>Something wrong with the content, and where: whoever mends it needn't search.</summary>
public sealed record Fault(string File, int Line, string Row, string What)
{
    public override string ToString() => $"{File}:{Line}: {(Row.Length == 0 ? "" : $"'{Row}': ")}{What}";
}

public sealed class FaultyContent(Seq<Fault> faults) : Exception(string.Join('\n', faults))
{
    public Seq<Fault> Faults => faults;
}
