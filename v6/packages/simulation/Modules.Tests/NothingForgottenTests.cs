using Misfits.Testing;
using Xunit;

namespace Misfits.Modules.Tests;

public sealed class NothingForgottenTests
{
    /// <summary>A fact, condition or outcome that its module never added is only missed when a save or a row of content needs it.</summary>
    [Fact]
    public void EveryWordOfTheLanguagesIsKnown() => Assert.Empty(TestGame.Forgotten([.. GameModules.All()]));
}
