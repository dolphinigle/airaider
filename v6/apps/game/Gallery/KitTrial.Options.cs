using Godot;
using Misfits.Core;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.Screens;
using Misfits.Game.Screens.Options;
using Misfits.NewGame;

namespace Misfits.Game.Gallery;

/// <summary>Options: what holds for the app is there again at the next start, what is asked of a game goes into the game.</summary>
internal sealed partial class KitTrial
{
    private async Task Options()
    {
        string folder = SavedIn("options", of: "young"), file = Path.Combine(folder, "options.json");
        (Control ground, OpenGame game) = await Opened(folder);
        game.Go(Views.Goes.Menu);
        await Settle();
        await Press(Line.Of("menu/options"));
        await Settle();
        LevelSlider music = All<LevelSlider>().ElementAt(1);
        music.GrabFocus();
        await Key(Godot.Key.Left);
        Must(new KeptOptions(file).Now.Music == new AppOptions().Music - 5, "the music gets quieter, and stays so", new KeptOptions(file).Now.Music);

        GameDifficulty hard = game.Reading!.GameDifficulty();
        await Press(Line.Of("options/lower"));
        await Settle();
        await Press(Line.Of("options/lower-does"));
        await Settle();
        Must(game.Reading!.GameDifficulty().Order == hard.Order + 1, "the game gets easier by one step", game.Reading!.GameDifficulty().Key);
        await Look("options");

        await Press(Line.Of("options/people"), sets: true);
        await Settle();
        Must(All<Stepper>().Any(), "who comes from now on can be set");
        await Look("people");
        open.CloseTop();
        await Settle();
        await Press(Line.Of("options/credits"), sets: true);
        await Settle();
        await Press(Line.Of("options/licence"));
        await Settle();
        Must(All<LongSheet>().Last().Whole > 1000, "a licence can be read whole", All<LongSheet>().Last().Whole);
        await Look("licence");
        open.CloseAll();
        await Settle();
        game.Leave();
        ground.QueueFree();
        await Settle();
    }

    /// <summary>The button with these words, or the one that stands beside them.</summary>
    private async Task Press(Line says, bool sets = false)
    {
        string words = kit.Book.Say(says);
        WordButton button = sets ? All<Words>().Last(one => one.Text == words).GetParent().FindChildren("*", owned: false).OfType<WordButton>().First()
            : All<WordButton>().Last(one => one.FindChildren("*", owned: false).OfType<Words>().Any(inside => inside.Text == words));
        await Click(Middle(button));
    }
}
