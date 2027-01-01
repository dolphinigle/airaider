using Misfits.Core;

namespace Misfits.Records;

internal static class RecordState
{
    /// <summary>By the week in which it is told. It is never shortened but by what nobody can reach any more.</summary>
    public static readonly TablePen<int, Chapter> History = new("history", 1);
    public static readonly Pen<Firsts> Firsts = new("first-of-the-company", 1, new([], []));
}
