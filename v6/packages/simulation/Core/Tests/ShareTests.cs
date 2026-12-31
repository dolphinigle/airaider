using Misfits.Core;
using Xunit;
namespace Misfits.Tests;

public class ShareTests
{
    [Fact] public void A_share_is_itself() => Assert.Equal(new Share(5), new Share(5));
}
