using Misfits.Core;
using Misfits.Finds;
using Misfits.Game.Fortune;
using Misfits.Game.Fortune.Reveal;
using Misfits.Game.Fortune.Stays;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.Screens;
using Misfits.Units;
using Misfits.Views;
using Godot;

namespace Misfits.Game.Gallery;

/// <summary>People come: covers are opened in the hall, and who was under them is taken in or turned away.</summary>
internal sealed partial class KitTrial
{
    /// <summary>The company grows above its manpower limit: the question is answered with yes. Nothing is asked: nothing is done.</summary>
    private async Task GoesAbove()
    {
        if (Top<CarvedBox>() is null) return;
        await Look("above-the-manpower-limit");
        await Click(Middle(In<CarvedBox, WordButton>()[^1]));
        await Settle();
    }

    private async Task Fortune()
    {
        (Control ground, OpenGame game) = await Opened(SavedIn("fortune", of: "fortune"));
        EveryCover(game.Reading!);
        game.Go(Goes.Fortune);
        await Settle(20);
        await Uncovers(game, hasRare: true);

        int waiting = game.Reading!.WhoStaysView().All.Count;
        WordButton? stays = In<FortunePage, WordButton>().FirstOrDefault();
        Must(stays is not null && waiting > 0, "Fortune leads to those who wait", waiting);
        await Click(Middle(stays!));
        await Settle(20);
        WhoStaysPage page = Top<WhoStaysPage>()!;
        page.List.Pick(game.Reading!.WhoStaysView().All.First(one => one.IsRecruit).Who.Unit);
        await Settle();
        int ours = Mercs();
        bool isCrowded = game.Reading!.CrowdedBy(new Hire(page.List.Picked!.Who.Unit)) is not null;
        await Click(Middle(In<WhoStaysPage, WordButton>()[0]));
        await Settle();
        if (isCrowded)
        {
            Must(Mercs() == ours, "above the manpower limit Hire asks first", Mercs());
            await GoesAbove();
        }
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
    }

    /// <summary>Whatever may be promised of somebody has its picture, its size and its stuff, though it comes only once in a hundred weeks.</summary>
    private void EveryCover(Reading now)
    {
        string?[] promised = [null, .. now.Defs<Skill>().Select(skill => skill.Key.Name), .. now.Defs<Misfits.Units.People>().Select(people => people.Key.Name)];
        string[] missing = [.. (from of in promised
                                from kind in new[] { FindKind.Recruit, FindKind.Captive }
                                from isSecond in new[] { false, true }
                                from stars in Enumerable.Range(1, 5)
                                select Covers.PictureOf(new(default, kind, Star.Of(stars), new(of, isSecond), 0, [], new(SourceKind.Event, null, Line.Of("fortune/chest")))))
                               .Where(picture => !kit.Pictures.Has(picture) || !kit.Tables.Read<CoverSizes>("places/covers/set").Size.ContainsKey(picture["covers/".Length..] + ".webp"))];
        Must(missing.Length == 0, "every cover that may come is drawn", string.Join(", ", missing.Take(5)));
        Dictionary<string, CoverSounds.Stuffs> stuffs = kit.Tables.Read<Dictionary<string, CoverSounds.Stuffs>>("places/covers/stuffs");
        Must(promised.All(of => stuffs.ContainsKey(of ?? "plain")), "and is made of something one hears", string.Join(", ", promised.Where(of => !stuffs.ContainsKey(of ?? "plain"))));
    }

    /// <summary>From Fortune into the hall with what lies on top, and back.</summary>
    /// <param name="hasRare">Something is among it that gets the large screen for itself.</param>
    private async Task Uncovers(OpenGame game, bool hasRare = false)
    {
        int lie = game.Reading!.FortuneView().Finds.Count, atOnce = game.Reading!.FortuneView().AtOnce;
        await Click(Middle(In<FortunePage, OpenButton>()[0]));
        await Until(() => Top<RevealPage>() is not null);
        Must(game.Reading!.FortuneView().Finds.Count != lie && Top<RevealPage>() is not null, "Open goes to the hall, and it is settled already", game.Reading!.FortuneView().Finds.Count);
        if (In<RevealPage, OpenButton>() is [var all, ..]) await Click(Middle(all));
        RevealPage hall = Top<RevealPage>()!;
        int large = 0;
        for (; large <= atOnce && !hall.IsAtRest; large++)
        {
            await Until(() => hall.IsAtRest || hall.WaitsForAPress);
            if (!hall.WaitsForAPress) break;
            await Settle(90);
            Must(hall.WaitsForAPress, "A large screen stays until somebody presses");
            if (large % 2 == 0) await Click(hall.Size / 2);
            else await Key(Godot.Key.Space);
            await Settle(2);
            Must(!hall.WaitsForAPress, "and a press ends it");
        }
        Must(large > 0 || !hasRare, "Something rare came alone");
        await Settle();
        Must(hall.IsAtRest && hall.FindChildren("*", owned: false).OfType<EndCard>().Any(), "Open all ends with a card for each");
        await Click(Middle(In<RevealPage, SignButton>()[0]));
        await Settle(20);
        Must(Top<RevealPage>() is null, "Back leads to Fortune again");
    }
}
