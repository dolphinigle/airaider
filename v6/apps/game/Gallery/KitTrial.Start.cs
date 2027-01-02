using Godot;
using Misfits.Game.Fortune;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.Screens;
using Misfits.Game.Screens.Start;
using Misfits.NewGame;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Gallery;

/// <summary>A company is chosen page by page, from the title to the fort.</summary>
internal sealed partial class KitTrial
{
    private async Task Start()
    {
        (Control ground, OpenGame game) = await Opened(EmptyFolder("misfits-kit-start"));
        Founder founder = await NewCompany();
        await Key(Godot.Key.Escape);
        await Settle();
        Must(open.IsGroundOnTop && All<TitlePage>().Count == 1, "Escape on the first page leads back to the title");

        founder = await NewCompany();
        await Onwards();
        FullName rolled = Name();
        await Click(Middle(All<PaintedPlate>()[^1]));
        await Settle();
        Must(Name() != rolled, "the die brings somebody else");
        await Making();

        SettlingView home = View().Home;
        All<HomeMap>()[0].GrabFocus();
        await Key(Godot.Key.Right);
        if (View().Home.Place == home.Place) await Key(Godot.Key.Left);
        Must(View().Home.Place != home.Place, "an arrow key goes to the next place on the map");
        await Onwards();

        // By the keys the whole name is picked, so that one writes over it.
        All<Field>()[0].Line.GrabFocus();
        await Settle();
        await Type("The Trial Run");
        FlagView flag = View().Flag;
        await Click(Middle(All<PaintedDie>()[0]));
        await Settle();
        Must(View().Company == "The Trial Run" && View().Flag != flag, "the company has the name that was written, and the die another flag", View().Company);
        await Onwards();
        await Onwards();
        Must(game.Reading is { } begun && begun.CompanyName() == "The Trial Run" && !open.IsGroundOnTop, "Begin opens the fort, and its story lies over it");
        await Click(Middle(Deeds()[^1]));
        Must(open.IsGroundOnTop && game.Week == 1, "the gate opens on the first week", game.Week);
        game.Leave();
        ground.QueueFree();
        await Settle();

        NewCompanyView View() => founder.Reading.NewCompanyView();
        FullName Name() => founder.Reading.Unit(founder.Reading.You()).Name;

        async Task Making()
        {
            await Click(Middle(Deeds()[^1]));
            await Settle();
            Must(founder.Reading.IsSelfMade(), "a person can be made from scratch");
            int points = founder.Reading.PointsLeft();
            All<Shop>()[0].Open(Shop.Part.Character);
            await Settle();
            await Click(Middle(All<ShopTile>()[0]));
            await Settle();
            Must(founder.Reading.PointsLeft() != points, "a trait costs points", founder.Reading.PointsLeft());
            await Click(Middle(All<ShopTile>()[0]));
            await Settle();
            Must(founder.Reading.PointsLeft() == points, "pressed again it gives them back", founder.Reading.PointsLeft());
            await Onwards();
        }
    }

    /// <summary>Everything is filled in from the beginning, so a few presses are enough.</summary>
    private async Task BeginsACompany()
    {
        await NewCompany();
        int pages = All<StartPages>()[0].Count;
        for (int page = 0; page < pages; page++) await Onwards();
        await Click(Middle(Deeds()[^1]));
        await Settle();
    }

    private async Task<Founder> NewCompany()
    {
        await Until(() => All<TitlePage>().Count == 1);
        await Click(Middle(All<PaintedPlate>()[1]));
        await Settle();
        return All<StartPages>()[0].Tools.Founder;
    }

    /// <summary>To the next page, by its largest button.</summary>
    private async Task Onwards()
    {
        Pressable next = All<OpenButton>().Cast<Pressable>().Concat(Deeds().OrderByDescending(one => one.Size.Y)).First();
        await Click(Middle(next));
        await Settle(10);
    }

    private static string EmptyFolder(string name)
    {
        string folder = Path.Combine(Path.GetTempPath(), name);
        if (Directory.Exists(folder)) Directory.Delete(folder, recursive: true);
        return folder;
    }
}
