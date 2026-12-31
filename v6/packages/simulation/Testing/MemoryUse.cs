namespace Misfits.Testing;

/// <summary>
/// What something costs, in the memory it takes. That is the same number on every computer, however busy it is, and it grows with the work; so a
/// test that holds it never fails because somebody else is at work. How long things take is the lag test's matter.
/// </summary>
public static class MemoryUse
{
    public static double Megabytes(Action act)
    {
        long before = GC.GetAllocatedBytesForCurrentThread();
        act();
        return (GC.GetAllocatedBytesForCurrentThread() - before) / 1e6;
    }
}
