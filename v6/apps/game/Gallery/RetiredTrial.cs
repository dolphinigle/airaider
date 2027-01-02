using System.Globalization;
using Misfits.Calendar;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Paper;
using Misfits.Game.Paper.Retired;
using Misfits.Game.People.Letters;
using Misfits.Retirement;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Gallery;

/// <summary>
/// Somebody retires or is back (the save "retired", tools/saves): <c>--kit=retired:leaves</c>, <c>retired:back</c> and <c>retired:both</c> are the week's paper,
/// <c>retired:letter</c> the sheet their letter opens, <c>retired:letter:40</c> the same scrolled down by 40 in a hundred, <c>retired:room</c> the Mail Room with
/// a hundred letters, and <c>retired:room:comes</c> with one alone, who is on their way.
/// </summary>
internal static class RetiredTrial
{
    public static void Open(KitTools kit, OpenThings open, string view)
    {
        string[] parts = view.Split(':');
        PlayedCompany played = new(kit, view == "retired:room" ? "old" : "retired");
        PaperTools tools = PaperTrial.ToolsOf(() => played.Game);
        Id<Unit> who = played.Game.Retired()[0];
        switch (parts[1])
        {
            case "letter":
                float from = float.Parse(parts.ElementAtOrDefault(2) ?? "0", CultureInfo.InvariantCulture);
                open.Open(new EpilogueSheet(kit, open, tools, who, open.CloseTop) { StartsAt = from }, Layer.Popup);
                break;
            case "room":
                if (parts.Length > 2 && !played.Does(new Rehire(who))) throw new InvalidOperationException($"{who} can't come back: {played.Game.Refuse(new Rehire(who))?.Why.Key}");
                MailRoomPage room = new(kit, open, played.Playing, tools, MailRoomPage.AtFirst, _ => { }, _ => { }, _ => { }, open.CloseTop);
                open.Open(room, Layer.Page);
                played.Shows(room);
                room.MakeNow();
                break;
            default:
                int before = parts[1] switch { "leaves" => 2, "back" => 1, _ => 0 };
                NewspaperPage page = new(kit, open, tools, open.CloseTop, played.Game.Week() - before);
                open.Open(page, Layer.Page);
                page.Show(played.Game.FortPageView(null), null);
                break;
        }
    }
}
