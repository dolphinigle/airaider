using Misfits.Game.Journal;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.Screens;
using Misfits.Views;

namespace Misfits.Game.Gallery;

internal sealed partial class KitTrial
{
    /// <summary>The Journal of a large company: a chapter, a section, a thing and its picture over the screen; back level by level.</summary>
    private async Task Journal()
    {
        (_, OpenGame game) = await Opened(SavedIn("journal", of: "full"));
        game.Go(Goes.Journal);
        await Settle(60);
        Must(Top<JournalPage>() is not null, "the menu opens the Journal");
        List<Bookmark> marks = In<JournalPage, Bookmark>();
        Must(marks.Count == JournalChapters.All.Count + 1, "a bookmark for the map and for every chapter", marks.Count);
        if (marks.FirstOrDefault(mark => mark.IsLocked) is { } locked)
        {
            await Click(Middle(locked));
            await Settle(20);
            Must(In<JournalPage, FoundPage>().Count == 0, "a chapter whose building doesn't stand shows nothing it holds");
        }
        await Key(Godot.Key.Escape);
        await Settle();
        Must(Top<JournalPage>() is null, "Escape closes the book");

        // Somebody who has found much.
        Func<bool> isLaid = JournalTrial.Open(kit, open, "journal:enemies");
        await Settle(90);
        Must(isLaid(), "its chapters are listed beside the game");
        await Click(Middle(In<JournalPage, SectionTile>()[0]));
        await Settle(20);
        List<JournalTile> tiles = In<JournalPage, JournalTile>();
        Must(tiles.Count > 0, "a section opens as pages of pictures", tiles.Count);
        string was = Said();
        await Click(Middle(tiles[^1]));
        await Settle(20);
        Must(Said() != was, "a picture that is pressed lies on the right page", was);
        await Click(Middle(In<JournalPage, LargeThing>()[0]));
        await Settle(10);
        Must(In<JournalPage, SeenLarge>().Count == 1, "its large picture opens over the screen");
        string first = Large();
        await Key(Godot.Key.Right);
        await Settle(10);
        Must(Large() != first, "an arrow key goes to the next picture", first);
        await Key(Godot.Key.Escape);
        await Settle(10);
        Must(In<JournalPage, SeenLarge>().Count == 0 && Top<JournalPage>() is not null, "Escape puts it back, and the book stays open");
        await Click(WayBack.Place.GetCenter());
        await Settle(20);
        Must(In<JournalPage, SectionTile>().Count > 0, "the arrow goes one level up, to the contents, as Escape does");
        await Click(Middle(In<JournalPage, SignButton>().First(button => button.Tip?.Name.Key == "journal/find")));
        await Until(() => Top<JournalPage>()!.HasListed);
        await Type("gold");
        await Settle(20);
        Must(In<JournalPage, IndexButton>().Count > 1 && In<JournalPage, JournalTile>().Count > 0, "Find finds in several chapters what begins with the letters", In<JournalPage, IndexButton>().Count);
        await Key(Godot.Key.Escape);
        await Settle(20);
        Must(In<JournalPage, SectionTile>().Count > 0, "Escape leads from Find back to where it was opened");
        await Key(Godot.Key.Escape);
        await Settle(10);
        Must(Top<JournalPage>() is null, "and from there out of the book");

        string Large() => Top<SeenLarge>()!.FindChildren("*", owned: false).OfType<PictureBox>().First().Key;
        string Said() => string.Concat(In<JournalPage, FoundPage>().SelectMany(page => page.FindChildren("*", owned: false).OfType<Words>()).Select(words => words.Text));
    }
}
