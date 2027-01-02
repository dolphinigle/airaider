using Misfits.Content;
using Misfits.Core;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.People;
using Misfits.Game.Screens;
using Misfits.Views;

namespace Misfits.Game.Gallery;

/// <summary>Somebody's own page: "person", "person-thrall", "person-captive", "person-hurt", "person-full" with whoever has the most skills and traits, "person-close" with who is close to them, and "person-popup", "person-popup-captive" for the popup.</summary>
internal static class PersonTrial
{
    public static void Open(KitTools kit, OpenThings open, string view)
    {
        Reading game = SomeCompany.Of("report");
        kit.Book.Game = game;
        Seq<PersonView> all = game.Roster();
        PersonView who = view switch
        {
            "person-thrall" => all.First(person => person.Standing == Units.Standing.Thrall),
            "person-captive" or "person-popup-captive" => game.CaptiveList()[0],
            "person-hurt" => all.FirstOrDefault(person => person.IsHurt) ?? all[0],
            "person-full" => all.MaxBy(person => person.Skills.Count * 3 + person.Marks.Count)!,
            "person-close" => all.MaxBy(person => game.CloseTo(person.Unit).All.Count)!,
            _ => all[0],
        };
        Playing playing = new(() => game, _ => false, (_, _, _) => { }, _ => { }, _ => { });
        PeopleWords words = new(ContentHere.Folder, "en");
        if (view.StartsWith("person-popup", StringComparison.Ordinal))
        {
            open.Open(new PersonPopup(kit, open, playing, words, who.Unit, _ => { }), Layer.Popup);
            return;
        }
        PersonPage page = new(kit, open, playing, words, who.Unit);
        open.Open(page, Layer.Page);
        if (view == "person-close") CloseOnesBox.Open(kit, open, game.CloseTo(who.Unit), _ => { });
    }
}
