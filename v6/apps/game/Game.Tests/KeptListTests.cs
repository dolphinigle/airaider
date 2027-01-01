using Misfits.Game.People;
using Misfits.Session;
using Misfits.Views;
using Xunit;

namespace Misfits.Game.Tests;

public class KeptListTests
{
    [Fact]
    public void TheDeskGivesAListBackAsItWasLeft()
    {
        PeopleListState left = new(new([PersonFilter.Thralls, PersonFilter.Hurt], new(SortKind.Skill, "crafting")) { Only = new(OnlyKind.Mark, "patient") }, IsCards: false);
        Desk desk = new();
        desk.Set("roster", KeptList.From(left));
        Assert.Equal(left, desk.Get("roster", KeptList.From(PeopleListState.AtFirst)).State);
        Assert.Equal(PeopleListState.AtFirst, desk.Get("captives", KeptList.From(PeopleListState.AtFirst)).State);
    }
}
