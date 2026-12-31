namespace Misfits.Core;

/// <summary>One system of the game. It says here, once, everything it adds.</summary>
public abstract class Module
{
    public abstract void Add(Registry to);
}
