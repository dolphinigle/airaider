using Misfits.Game.Fortune;
using Misfits.Game.Fortune.Reveal;
using Misfits.Game.Fortune.Stays;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.Screens;
using Misfits.Units;
using Misfits.Views;
using Godot;

namespace Misfits.Game.Gallery;

/// <summary>People come: covers are opened in the hall, and who was under them is taken in or turned away.</summary>
internal sealed partial class KitTrial
{
    private async Task Fortune()
    {
        const double LongerThanAll = 600;
        (Control ground, OpenGame game) = await Opened(SavedIn("fortune", of: "fortune"));
        game.Go(Goes.Fortune);
        await Settle(20);
        int lie = game.Reading!.FortuneView().Finds.Count, atOnce = game.Reading!.FortuneView().AtOnce;
        await Click(Middle(In<FortunePage, OpenButton>()[0]));
        await Until(() => Top<RevealPage>() is not null);
        Must(game.Reading!.FortuneView().Finds.Count != lie && Top<RevealPage>() is not null, "Open goes to the hall, and it is settled already", game.Reading!.FortuneView().Finds.Count);
        await Click(Middle(In<RevealPage, OpenButton>()[0]));
        RevealPage hall = Top<RevealPage>()!;
        for (int part = 0; part < atOnce && !hall.IsAtRest; part++) hall.Skip(LongerThanAll);
        await Settle();
        Must(hall.IsAtRest && hall.FindChildren("*", owned: false).OfType<EndCard>().Any(), "Open all ends with a card for each");
        await Click(Middle(In<RevealPage, SignButton>()[0]));
        await Settle(20);
        Must(Top<RevealPage>() is null, "Back leads to Fortune again");

        int waiting = game.Reading!.WhoStaysView().All.Count;
        WordButton? stays = In<FortunePage, WordButton>().FirstOrDefault();
        Must(stays is not null && waiting > 0, "Fortune leads to those who wait", waiting);
        await Click(Middle(stays!));
        await Settle(20);
        WhoStaysPage page = Top<WhoStaysPage>()!;
        page.List.Pick(game.Reading!.WhoStaysView().All.First(one => one.IsRecruit).Who.Unit);
        await Settle();
        int ours = Mercs();
        await Click(Middle(In<WhoStaysPage, WordButton>()[0]));
        await Settle();
        Must(Mercs() == ours + 1 && game.Reading!.WhoStaysView().All.Count == waiting - 1, "Hire makes them one of us at once", Mercs());
        NewcomerView? next = page.List.Picked;
        Must(next is not null, "the next one stands there");
        await Click(Middle(In<WhoStaysPage, WordButton>()[^1]));
        await Settle();
        Must(page.List.Picked is { IsLeaving: true } && In<WhoStaysPage, WordButton>().Count == 1, "whoever is turned away stays on the page, and only Undo is left");
        await Click(Middle(In<WhoStaysPage, WordButton>()[0]));
        await Settle();
        Must(page.List.Picked is { IsLeaving: false }, "Undo lets them wait again");
        open.CloseAll();
        game.Leave();
        ground.QueueFree();
        await Settle();

        int Mercs() => game.Reading!.Roster().Count(one => one.Standing == Standing.Merc);
        TPage? Top<TPage>() where TPage : Node => open.FindChildren("*", owned: false).OfType<TPage>().LastOrDefault();
        List<TPart> In<TPage, TPart>() where TPage : Node where TPart : Control => [.. Top<TPage>()!.FindChildren("*", owned: false).OfType<TPart>().Where(part => part.IsVisibleInTree() && !part.IsQueuedForDeletion())];
    }
}
