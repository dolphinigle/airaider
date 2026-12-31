namespace Misfits.Core;

/// <summary>A number of the game, kept in whole parts: an amount or a share.</summary>
public interface IWhole<TSelf> where TSelf : struct
{
    long Parts { get; }
    static abstract TSelf FromParts(long parts);
}
