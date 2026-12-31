namespace Misfits.Core;

/// <summary>
/// The files of content as they are, each by its path inside the content folder. A scenario's rows take the place of the base's rows with the
/// same key; the numbers of balance.json are laid over both.
/// </summary>
public sealed record ContentFiles(IReadOnlyDictionary<string, ReadOnlyMemory<byte>> Base, IReadOnlyDictionary<string, ReadOnlyMemory<byte>> Scenario)
{
    public const string Balance = "balance.json";
    public static readonly ContentFiles None = new(new Dictionary<string, ReadOnlyMemory<byte>>(), new Dictionary<string, ReadOnlyMemory<byte>>());
}
