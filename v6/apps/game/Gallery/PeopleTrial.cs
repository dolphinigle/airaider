using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Gallery;

/// <summary>The lists of people as they stand on a page, with a company of the rules in them: <c>--kit=people-cards</c>, <c>people-rows</c>, <c>people-captives</c>.</summary>
internal static class PeopleTrial
{
    private const int Bar = 48, Edge = 24;

    public static Control Of(KitTools kit, string view)
    {
        Reading game = kit.Book.Game ?? SomeCompany.Of("full");
        kit.Book.Game = game;
        bool isCaptives = view == "people-captives";
        ColorRect page = new() { Color = Colours.Paper };
        PersonSheet sheet = new(kit, _ => { }) { AnchorLeft = 1, AnchorRight = 1, AnchorBottom = 1, OffsetLeft = -PersonSheet.Wide, OffsetTop = Bar };
        PeopleListState state = PeopleListState.AtFirst with { IsCards = view != "people-rows", By = isCaptives ? new([], new(SortKind.Newest)) : view == "people-rows" ? new([], new(SortKind.Skill, "crafting")) : PickedBy.Everybody };
        PeopleList list = null!;
        list = new(kit, isCaptives ? Picking.OfCaptives : Picking.OfCompany, state, _ => ShowPicked()) { AnchorRight = 1, AnchorBottom = 1, OffsetLeft = Edge, OffsetTop = Bar + 6, OffsetRight = -PersonSheet.Wide - Edge };
        page.AddChild(list);
        page.AddChild(sheet);
        list.Show(isCaptives ? game.CaptiveList() : game.Roster());
        ShowPicked();
        // Somebody who isn't to be had, large: where the stamp is.
        if (view == "people-away" && game.Roster().FirstOrDefault(person => person.Stamp is not null) is { } away) sheet.Show(away, state.By.Sort, isPicked: false);
        return page;

        void ShowPicked()
        {
            if (list.Picked is { } picked) sheet.Show(picked, list.State.By.Sort, isPicked: false);
        }
    }
}
