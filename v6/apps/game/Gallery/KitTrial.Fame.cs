using Godot;
using Misfits.Game.Fame;
using Misfits.Game.Fort.Page.Inside;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.Report;
using Misfits.Game.Screens;
using Misfits.Views;

namespace Misfits.Game.Gallery;

/// <summary>What the company is known for.</summary>
internal sealed partial class KitTrial
{
    /// <summary>A week makes the company known: the small steps lie over its report, and the hall comes between the report and the newspaper.</summary>
    private async Task ANewTier()
    {
        (Control ground, OpenGame game) = await Opened(SavedIn("rising", of: "rising"));
        int week = game.Week;
        await EndsTheWeek((WoodenBoard)ground.FindChildren("*", owned: false).First(node => node is WoodenBoard));
        await Until(() => game.Week > week && Top<SmallStepBox>() is not null);
        Must(Top<SmallStepBox>() is not null && Top<ReportPage>() is not null, "the small steps lie over the report");
        await Click(Middle(In<SmallStepBox, WordButton>()[0]));
        Must(Top<SmallStepBox>() is null && Top<ReportPage>() is not null, "Take leads back to the report");
        await Key(Godot.Key.Escape);
        await Settle();
        Must(Top<NewTierPage>() is not null, "after the report everybody stands in the hall");
        Must(Top<Crowd>() is { } crowd && crowd.GetChildCount() > 2, "and they are all there");
        await Settle(200);
        await Click(Middle(In<NewTierPage, WordButton>()[^1]));
        await Settle(20);
        Must(Top<NewTierPage>() is null && !open.IsGroundOnTop, "Onward leads to the newspaper");
        await ToTheFort();
        game.Leave();
        ground.QueueFree();
        await Settle();
    }

    /// <summary>The gallery opens at the tier that is held; its buildings lead inside, and back.</summary>
    private async Task Fame()
    {
        (Control ground, OpenGame game) = await Opened(SavedIn("full", of: "full"));
        game.Go(Goes.Prestige);
        await Settle(60);
        PrestigeMenu menu = Top<PrestigeMenu>()!;
        Must(In<PrestigeMenu, TierRow>().Count is > 2 and < 8, "only the rows in sight are made", In<PrestigeMenu, TierRow>().Count);
        ScrollList wall = In<PrestigeMenu, ScrollList>()[0];
        float now = wall.Place;
        await Wheel(Middle(wall), -3);
        await Settle(30);
        Must(wall.Place < now, "the wheel leads to the tiers before", wall.Place);
        menu.ToNow();
        await Settle();
        Must(Mathf.IsEqualApprox(wall.Place, now), "and a press back to the one that is held", wall.Place);

        // A painting is seen from near, in the middle of the screen; the trial has none, so the way there is taken by itself.
        menu.LookAt(game.Reading!.PrestigePage().Tiers[0]);
        await Settle();
        Must(In<PrestigeMenu, PaintingOpened>() is [{ } opened] && opened.Size == menu.Size, "a painting opens over the whole page");
        Must(menu.StepBack(), "and goes back on the wall");

        await Click(Middle(In<PrestigeSide, Pressable>()[0]));
        await Settle(60);
        Must(Top<InsidePage>() is not null, "a building that gives Prestige leads inside it");
        await Key(Godot.Key.Escape);
        await Settle(20);
        Must(Top<InsidePage>() is null && Top<PrestigeMenu>() == menu, "and back to the gallery");
        open.CloseAll();
        game.Leave();
        ground.QueueFree();
        await Settle();
    }
}
