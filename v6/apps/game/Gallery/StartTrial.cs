using Misfits.Content;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Screens;
using Misfits.Game.Screens.Start;
using Misfits.Modules;
using Misfits.NewGame;
using Misfits.Session;
using Misfits.Views;

namespace Misfits.Game.Gallery;

/// <summary>What comes before a game: <c>--kit=start-title</c>, which takes after a colon a company whose save is pinned to it; <c>start-page:2</c> for a page of a new company; <c>start-story</c>.</summary>
internal static class StartTrial
{
    public static void Open(KitTools kit, OpenThings open, Toasts toasts, string view)
    {
        string[] parts = view.Split(':');
        string? which = parts.ElementAtOrDefault(1);
        switch (parts[0])
        {
            case "start-title":
                TitlePage title = new(kit, new(_ => { }, () => { }, () => { }, () => { }, () => { }));
                open.Open(title, Layer.Page);
                title.Finish();
                if (which is not null) title.Show(new("", new("", "", SaveNote.Of(SomeCompany.Of(which)), "", "", SaveKind.Now, default), null));
                break;
            case "start-story":
                OpeningBox.Open(kit, open, SomeCompany.New().OpeningStory());
                break;
            default:
                // start-page:0:made shows the page of the person one makes, with a word after it that side of its board; describe and voices the boxes over it.
                Founder founder = new(new(ContentFolder.Read(ContentHere.Folder), GameModules.All()), _ => PlayedBefore.Nothing with { HasDoneAGoal = true });
                StartPages pages = new(kit, open, toasts, founder, new(ContentHere.Folder, "en"), (_, _) => { }, () => parts.Contains("first"), () => { }, () => { });
                if (parts.ElementAtOrDefault(2) == "made") founder.Do(new TakeYourself(IsMade: true));
                open.Open(pages, Layer.Page, onEscape: pages.Back);
                pages.Go(int.Parse(which ?? "0", System.Globalization.CultureInfo.InvariantCulture));
                MakePage? makes = pages.GetChildren().OfType<MakePage>().FirstOrDefault();
                if (makes is not null && Enum.TryParse(parts.ElementAtOrDefault(3), out MakeBoard.Part part)) makes.Open(part);
                if (parts.Contains("describe")) DescribeBox.Open(pages.Tools);
                if (parts.Contains("voices")) Voices.Choose(pages.Tools);
                if (parts.Contains("picked")) pages.FindChildren("*", owned: false).OfType<DifficultyCloth>().Last().Press();
                break;
        }
    }
}
