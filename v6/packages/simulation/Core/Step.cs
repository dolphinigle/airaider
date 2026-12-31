namespace Misfits.Core;

/// <summary>The smallest whole thing that happens. Whether it throws dice is said here, so nobody finds out by looking ahead.</summary>
public sealed record Step(string Name, Action<Change> Run, bool ThrowsDice = false);
