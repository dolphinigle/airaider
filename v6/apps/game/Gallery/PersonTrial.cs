using Misfits.Content;
using Misfits.Core;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.People;
using Misfits.Game.Screens;
using Misfits.Views;

namespace Misfits.Game.Gallery;

/// <summary>Somebody's own page over the Roster: "person", "person-thrall", "person-captive", "person-hurt", "person-full" with whoever has the most skills and traits, and "person-close" with who is close to them.</summary>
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
            "person-captive" => game.CaptiveList()[0],
            "person-hurt" => all.FirstOrDefault(person => person.IsHurt) ?? all[0],
            "person-full" => all.MaxBy(person => person.Skills.Count * 3 + person.Marks.Count)!,
            "person-close" => all.MaxBy(person => game.CloseTo(person.Unit).All.Count)!,
            _ => all[0],
        };
        Playing playing = new(() => game, _ => false, (_, _, _) => { }, _ => { }, _ => { });
        open.Open(new PersonPopup(kit, open, playing, new PeopleWords(ContentHere.Folder, "en"), who.Unit), Layer.Popup);
        if (view == "person-close") CloseOnesBox.Open(kit, open, game.CloseTo(who.Unit), _ => { });
    }
}
