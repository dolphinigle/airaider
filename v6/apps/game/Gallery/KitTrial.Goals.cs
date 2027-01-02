using Godot;
using Misfits.Core;
using Misfits.Game.Fort.Page;
using Misfits.Game.Fort.Page.Build;
using Misfits.Game.Goals;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.Screens;
using Misfits.Views;

namespace Misfits.Game.Gallery;

/// <summary>The goals that lead a new player.</summary>
internal sealed partial class KitTrial
{
    /// <summary>The corner of the fort hides and shows a goal's step; its card leads to where the step is done; the menu puts goals on the list and takes them off.</summary>
    private async Task Goals()
    {
        (Control ground, OpenGame game) = await Opened(SavedIn("goals", of: "young"));
        game.TellsOfGoals = true;
        FortPage fort = PageOn(ground);
        Must(fort.Goals.Visible && fort.Goals.Seals.Count == game.Reading!.GoalsView().Followed.Count, "a seal for every goal on the list", fort.Goals.Seals.Count);
        GoalView first = game.Reading!.GoalsView().Followed[0];
        Must(fort.Goals.Lines.Count == 1, "the step of the first one stands under it", fort.Goals.Lines.Count);
        await Point(Middle(fort.Goals.Seals[0]));
        await Settle();
        Must(fort.Goals.Lines.Count == first.Steps.Count + 1, "under the pointer all its steps", fort.Goals.Lines.Count);
        await Click(Middle(fort.Goals.Seals[0]));
        await Point(new(on.GetViewport().GetVisibleRect().Size.X / 2, 400));
        await Settle();
        Must(fort.Goals.Lines.Count == 0, "pressed it hides them", fort.Goals.Lines.Count);
        await Click(Middle(fort.Goals.Seals[0]));
        await Point(new(on.GetViewport().GetVisibleRect().Size.X / 2, 400));
        await Settle();
        await Click(Middle(fort.Goals.Lines[0]));
        Must(Top<GoalBox>() is not null, "a press on the step opens the goal's card");
        await Click(Middle(In<GoalBox, SmallButton>()[0]));
        await Settle(40);
        Must(Top<GoalBox>() is null, "its arrow leads there, and the card closes");
        await ToTheFort();
        if (fort.FindChildren("*", owned: false).OfType<BuildLayer>().Any(layer => layer.Visible)) await Key(Godot.Key.Escape);

        game.Go(Goes.Goals);
        await Settle(20);
        int onList = game.Reading!.GoalsView().Followed.Count;
        await Click(Middle(All<GoalCard>()[0].FindChildren("*", owned: false).OfType<SmallButton>().Last()));
        await Settle();
        Must(game.Reading!.GoalsView().Followed.Count == onList + 1, "a flag puts a goal on the list", game.Reading!.GoalsView().Followed.Count);
        await Click(Middle(In<GoalOnList, SmallButton>()[^1]));
        await Settle();
        Must(game.Reading!.GoalsView().Followed.Count == onList, "and takes it off", game.Reading!.GoalsView().Followed.Count);
        await Click(Middle(In<GoalsPage, Tab>()[1]));
        await Settle();
        Must(All<WaxSeal>().Count == game.Reading!.GoalsView().Done.Count, "the second tab shows those that are completed, each with its seal", All<WaxSeal>().Count);
        await Click(Middle(In<GoalsPage, Tab>()[0]));
        await Settle();
        await ToTheFort();
        await AGoalIsDone(game.Reading!);
        game.Leave();
        ground.QueueFree();
        await Settle();
    }

    /// <summary>What it opened can be looked at, and closing that leads back; Continue closes the whole.</summary>
    private async Task AGoalIsDone(Reading game)
    {
        GoalView[] next = [.. game.GoalsView().Others.Take(2)];
        GoalDoneBox.Open(kit, open, new(game.GoalsView().Followed[0], next.ToSeq()), goal => GoalBox.Open(kit, open, new(_ => { }, _ => { }), () => game.GoalView(goal)));
        await Until(() => In<GoalDoneBox, WordButton>().Count == 3);
        await Settle(200);
        await Click(Middle(In<GoalDoneBox, WordButton>()[0]));
        await Settle();
        Must(Top<GoalBox>() is not null, "View opens the card of the goal that is new");
        await Key(Godot.Key.Escape);
        await Settle();
        Must(Top<GoalBox>() is null && Top<GoalDoneBox>() is not null, "and closing it leads back");
        await Click(Middle(In<GoalDoneBox, WordButton>()[^1]));
        await Settle();
        Must(open.IsGroundOnTop, "Continue leads to the fort");
    }
}
