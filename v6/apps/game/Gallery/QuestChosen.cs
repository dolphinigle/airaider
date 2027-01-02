using System.Diagnostics;
using Godot;
using Misfits.Core;
using Misfits.Game.Board;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.Screens;
using Misfits.Game.WeekEnd;
using Misfits.Quests;
using Misfits.Views;

namespace Misfits.Game.Gallery;

/// <summary>The whole way of a week's quest, by presses alone: one is called back, another chosen, its squad picked and sent, and the week's end shows it.</summary>
internal sealed partial class KitTrial
{
    // Beside other work on the PC it takes long.
    private const double LongestSearch = 120;

    private async Task AChosenQuest()
    {
        (Control ground, OpenGame game) = await Opened(SavedIn("chosen"));
        int week = game.Week;
        game.SpeaksUp = true;
        game.Go(Goes.Quests);
        await Settle(20);
        await TheBoardExplained(game);
        game.SpeaksUp = false;
        QuestsPage page = All<QuestsPage>().Single();
        Must(Sent() is not null, "the company has somebody to call back");
        await Click(Middle(Within<WordButton>()[0]));
        Must(Sent() is null && Plan().Squad.Count > 0, "Call Back keeps them at home and the squad as it was (4789)", Plan().Squad.Count);

        page = await EndWeekSendsThem();

        await ASideQuest(game, page);

        NoticeCard other = Within<NoticeCard>().First(card => card.Id != Plan().Quest && page.GetGlobalRect().Grow(-60).HasPoint(Middle(card)));
        Id<Quest>? chosen = other.Id;
        await Click(Middle(other));
        Must(Plan().Quest == chosen && Within<SquadPage>().Count == 1, "one press on a notice opens its squad");
        Stopwatch clock = Stopwatch.StartNew();
        while (Within<WordButton>()[0].IsWorking && clock.Elapsed.TotalSeconds < LongestSearch) await Settle(1);
        GD.Print($"the best squad was found after {clock.Elapsed.TotalSeconds:0.0} s");
        await Click(Middle(Within<WordButton>()[0]));
        Must(game.Reading!.IsSquadReady(chosen!.Value) && Sent() is null, "Auto-Pick fills the squad, and sends nobody (4789)", Plan().Squad.Count);
        await AnItemInHand(page);
        await Sends(ground, page, chosen);
        for (int press = 0; press < 5 && !open.IsGroundOnTop; press++) await Key(Godot.Key.Escape);
        Must(open.IsGroundOnTop, "Escape leads from the board to the fort");

        await SkipAll(await Leaves(ground));
        for (int press = 0; press < LongestWait && !open.IsGroundOnTop; press++) await Key(Godot.Key.Escape);
        await Settle();
        Must(game.Week == week + 1, "the chosen quest is over, a week later", game.Week);
        game.Leave();
        ground.QueueFree();
        await Settle();

        // Whoever forgot to press Send can do so there. Then they are called back once more.
        async Task<QuestsPage> EndWeekSendsThem()
        {
            game.Go(Goes.EndWeek);
            await Settle(20);
            await Look("ready-but-not-sent");
            await Click(Middle(In<EndWeekPage, WordButton>().Single(button => button.FindChildren("*", owned: false).OfType<Words>().Any(one => one.Text == kit.Book.Say(Line.Of("board/send"))))));
            Must(Sent() is not null, "End week sends the squad that waits for it (4789)");
            await Look("sent-from-end-week");
            open.CloseAll();
            game.Go(Goes.Quests);
            await Settle(20);
            await Click(Middle(Within<WordButton>()[0]));
            Must(Sent() is null, "and they can be called back again");
            return All<QuestsPage>().Single();
        }

        Plan Plan() => game.Reading!.PlanNow();

        Id<Quest>? Sent() => game.Reading!.SentNow().Quest;

        // From the list onto the foremost, and from them to the next.
        async Task AnItemInHand(QuestsPage page)
        {
            await Click(Middle(Within<ItemBox>()[0]));
            ItemTile tile = Within<ItemTile>().First(one => one.Item is { IsForAll: true, CarriedBy: null } && (one.Item.Does is not null || one.Item.Buys is not null));
            SeatColumn[] seats = [.. Within<SeatColumn>().Where(seat => seat.Seat?.Who is not null).OrderBy(seat => seat.Seat!.Place)];
            await Drag(Middle(tile), Middle(seats[0]));
            Must(seats[0].IsAsked && seats[1].IsAsked, "whoever could take an item glows while it is held");
            await Hold(Middle(seats[0]), false);
            await Settle();
            Must(Plan().Squad[0].Item == tile.Item.Item && !seats[1].IsAsked, "an item dragged onto somebody is theirs", Plan().Squad[0].Item);
            Key<Misfits.Items.BattleItem>? others = Plan().Squad[1].Item;
            await Drag(Middle(seats[0].GetChildren().OfType<ItemBox>().Last()), Middle(seats[1]));
            await Hold(Middle(seats[1]), false);
            await Settle();
            Must(Plan().Squad[1].Item == tile.Item.Item && Plan().Squad[0].Item == others, "dragged on to another, they swap", Plan().Squad[1].Item);
            await Key(Godot.Key.Escape);
        }

        List<T> Within<T>() where T : Control => In<QuestsPage, T>();
    }

    /// <summary>The last of Clear, Auto-Pick, Send.</summary>
    /// <summary>The first time the board says by itself what its signs mean, and after that only when it is asked (D-1103 points 4680, 4691).</summary>
    private async Task TheBoardExplained(OpenGame game)
    {
        if (!All<BoardHelp>().Any()) return;
        await Look("the-board-explained");
        await Click(Middle(All<BoardHelp>().Single().FindChildren("*", owned: false).OfType<WordButton>().Single()));
        Must(!All<BoardHelp>().Any() && All<QuestsPage>().Any(), "Continue leads to the board");
        open.CloseAll();
        game.Go(Goes.Quests);
        await Settle(20);
        Must(!All<BoardHelp>().Any(), "the board explains itself by itself only once");
    }

    private async Task Sends(Control ground, QuestsPage page, Id<Quest>? quest)
    {
        await Click(Middle(In<QuestsPage, WordButton>()[2]));
        Must(In<QuestsPage, SquadPage>().Count == 1, "Send first lets them shout and walk out");
        await Click(Middle(page));
        Must(open.IsGroundOnTop, "a press ends it, and the fort is there again (4592)");
        PageOn(ground).GoTo(Goes.Quests);
        await Settle(40);
        Must(In<QuestsPage, NoticeCard>().Single(card => card.IsSent).Id == quest, "on the board that notice is stamped", string.Join(", ", In<QuestsPage, NoticeCard>().Select(card => $"{card.Id} {card.IsSent}")) + $"; asked {quest}");
    }
}
