using Godot;
using Misfits.Core;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Game.Paper;
using Misfits.Game.Paper.Retired;
using Misfits.Game.People.Letters;
using Misfits.Game.Screens;
using Misfits.Retirement;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Gallery;

/// <summary>The Mail Room: a letter is opened, somebody is called back and let stay, and contact is cut.</summary>
internal sealed partial class KitTrial
{
    private async Task MailRoom()
    {
        (Control ground, OpenGame game) = await Opened(SavedIn("old", of: "old"));
        game.Go(Goes.MailRoom);
        await Until(() => Top<MailRoomPage>() is { IsWhole: true });
        await Settle(60);
        MailRoomPage page = Top<MailRoomPage>()!;
        int all = page.View!.Letters.Count, made = In<MailRoomPage, LetterCard>().Count;
        Must(all > 50 && made < 20, "only the letters in sight are there", made);

        LetterCard second = In<MailRoomPage, LetterCard>().Where(card => card.Visible && card.Person?.Unit == page.View.Letters[1].Who.Unit).Single();
        Id<Unit> who = second.Person!.Unit;
        await Click(Middle(second));
        await Settle(30);
        Must(page.List.Picked?.Unit == who, "a press opens a letter at the right");

        // With no bed free nobody can come.
        if (page.View.Letters[1].WhyNot is null)
        {
            await Click(Middle(In<OpenedLetter, WordButton>()[0]));
            await Settle(20);
            await GoesAbove();
            Must(page.View.Comes?.Who.Unit == who, "Rehire calls them back");
            await Click(Middle(In<OpenedLetter, WordButton>()[0]));
            await Settle(20);
            Must(page.View.Comes is null, "and Take back lets them stay");
        }

        await Click(Middle(In<OpenedLetter, WordButton>()[1]));
        await Until(() => Top<EpilogueSheet>() is { IsThere: true });
        await Settle(20);
        Must(Top<EpilogueSheet>() is not null, "Memories opens the whole sheet of them");
        await Key(Godot.Key.Escape);
        await Settle(20);
        Must(Top<MailRoomPage>() == page, "and Escape leads back to the letters");

        await Click(Middle(In<OpenedLetter, WordButton>()[^1]));
        await Settle(20);
        Must(page.View.Letters.Count == all, "to cut contact it asks first");
        await Key(Godot.Key.Escape);
        await Settle(20);
        Must(Top<MailRoomPage>() == page && page.View.Letters.Count == all, "Escape is the harmless answer");
        open.CloseAll();
        game.Leave();
        ground.QueueFree();
        await Settle();
    }

    /// <summary>One comes back while another retires, all as a player does it: the letter, their own page, End the week, the report, the paper and the envelope in it.</summary>
    private async Task SomebodyComesBack()
    {
        (Control ground, OpenGame game) = await Opened(SavedIn("retired", of: "retired"));
        game.Go(Goes.MailRoom);
        await Until(() => Top<MailRoomPage>() is { IsWhole: true });
        await Settle(40);
        Id<Unit> back = Top<MailRoomPage>()!.View!.Letters[0].Who.Unit;
        await Click(Middle(ButtonOf("mail-room/rehire")));
        await Settle(20);
        await GoesAbove();
        Must(Top<MailRoomPage>()!.View!.Comes?.Who.Unit == back, "Rehire calls them back");
        await Key(Godot.Key.Escape);
        await Settle(20);

        Id<Unit> leaves = game.Reading!.Mercs().First(merc => game.Reading!.Refuse(new Retire(merc)) is null);
        game.OpenPerson(leaves);
        await Settle(40);
        await Click(Middle(All<PersonPopup>().Single().GetChildren().OfType<WordButton>().Single()));
        await Settle(40);
        // On their own page it is a round button that says its name under the pointer; what can't be taken back is asked first.
        await Click(Middle(All<SignButton>().Last(button => button.Tip?.Name.Key == "people/retire")));
        await Settle(20);
        await Click(Middle(ButtonOf("people/retire")));
        await Settle(20);
        Must(game.Reading!.WhoRetires() == leaves, "Retire on their own page lets them go with the week");
        await ToTheFort();

        int week = game.Week;
        await EndsTheWeek((WoodenBoard)ground.FindChildren("*", owned: false).First(node => node is WoodenBoard));
        await Until(() => game.Week > week);
        Must(game.Week == week + 1, "the week ends", game.Week);
        await Until(() => !open.IsGroundOnTop);
        Must(!Says(game.Reading!, back), "nobody is greeted while the report lies there");
        await ToTheEnvelope();
        await Look("one-retires-and-one-is-back");
        await Click(Middle(Top<Envelope>()!));
        await Until(() => Top<EpilogueSheet>() is { IsThere: true });
        Must(Top<EpilogueSheet>() is not null, "a press on it opens all of it");
        await ToTheFort();
        await Settle(10);
        Must(Says(game.Reading!, back), "and back at the fort it says who is there again");
        Must(game.Reading!.Unit(back).Standing == Standing.Merc && game.Reading!.Retired().SequenceEqual([leaves]), "one is a merc again, and the other retired");

        game.Go(Goes.MailRoom);
        await Until(() => Top<MailRoomPage>() is { IsWhole: true });
        await Settle(40);
        await Click(Middle(ButtonOf("mail-room/cut")));
        await Settle(20);
        await Click(Middle(ButtonOf("mail-room/cut")));
        await Settle(20);
        Must(game.Reading!.Retired().Count == 0 && Top<MailRoomPage>()!.View!.Letters.Count == 0, "to cut contact, pressed twice, takes the letter away");
        await Look("no-letters");
        open.CloseAll();
        game.Leave();
        ground.QueueFree();
        await Settle();

        IEnumerable<WordButton> Buttons() => open.FindChildren("*", owned: false).OfType<WordButton>().Where(button => button.IsVisibleInTree());

        WordButton ButtonOf(string words) => Buttons().Last(button => button.FindChildren("*", owned: false).OfType<Words>().Any(one => one.Text == kit.Book.Say(Line.Of(words))));

        bool Says(Reading reading, Id<Unit> who) => ground.FindChildren("*", owned: false).OfType<Words>().Any(one => one.Text == kit.Book.Say(Line.Of("mail-room/back-again", ("who", new Somebody(who)))));
    }

    /// <summary>From the report on to the paper, until the letter lies in it.</summary>
    private async Task ToTheEnvelope()
    {
        // Escape leads on, as the report's board does.
        for (int press = 0; press < 6 && Top<NewspaperPage>() is null; press++)
        {
            await Key(Godot.Key.Escape);
            await Settle(40);
        }
        Must(Top<NewspaperPage>() is not null, "after the report comes the paper");
        await Until(() => Top<Envelope>() is not null);
        await Settle(20);
        Must(Top<Envelope>() is not null, "the paper has the letter of whoever left");
    }
}
