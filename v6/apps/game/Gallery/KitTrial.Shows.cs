using Godot;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Game.Fort.Page;
using Misfits.Game.Fort.Page.Build;
using Misfits.Game.Goals;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.Screens;
using Misfits.Views;

namespace Misfits.Game.Gallery;

internal sealed partial class KitTrial
{
    /// <summary>The first goal opens by itself and shows how the War Room is built, step by step; what opens with it is shown in the menu, once (D-1103 points 4564, 4569 to 4574).</summary>
    private async Task TheFirstMinute()
    {
        Key<BuildingKind> warRoom = new("war-room");
        (Control ground, OpenGame game) = await Opened(EmptyFolder("misfits-kit-first-minute"));
        await BeginsACompany();
        await ToTheFort();
        FortPage fort = PageOn(ground);
        Must(fort.MenuAt(Goes.Newspaper) is null && fort.MenuAt(Goes.Quests) is null && fort.MenuAt(Goes.Goals) is not null, "the menu shows only what is open, and no newspaper in the first week");
        Must(fort.NewMenus.Contains(Goes.Goals) && fort.NewMenus.Contains(Goes.Build), "on the first day every menu is new", fort.NewMenus.Count);
        await Point(fort.MenuAt(Goes.Goals)!.Value.GetCenter());
        await Settle(4);
        Must(!fort.NewMenus.Contains(Goes.Goals) && fort.NewMenus.Contains(Goes.Build), "until the pointer was on it", fort.NewMenus.Count);
        game.SpeaksUp = true;
        await Until(() => Top<GoalBox>() is not null);
        await Look("the-first-goal");
        await ShowMe();
        Must(Light() is { Bright: [var button], Labels.Count: 1 } && button.Encloses(fort.MenuAt(Goes.Build)!.Value), "all is dark but the build button", Light()?.Bright.Count);
        await Look("click-this");
        await Click(new(1100, 620));
        Must(!open.IsPointing && open.IsGroundOnTop, "a click in the dark ends it, and does nothing else");

        await Click(Middle(fort.Goals.Seals[0]));
        await ShowMe();
        await Click(fort.MenuAt(Goes.Build)!.Value.GetCenter());
        await Until(() => Light() is { Bright.Count: 1 });
        Must(fort.Build.Visible && Light() is { Bright: [var place] } && fort.Build.IsEmptyPlace(place.GetCenter()), "the button in the square works, and then an empty place is bright");
        await Look("click-a-place");
        await MovesTheFort(fort, "while the way is shown");
        Must(open.IsPointing, "which doesn't end that");
        await Click(Light()!.Bright[0].GetCenter());
        await Until(() => Light() is { Bright: [var sign] } && fort.Build.SignAt(warRoom) is { } lies && sign.Encloses(lies));
        Must(fort.Build.HasPlace && open.IsPointing, "pressed, it waits for the War Room, whose sign is bright now");
        Must(fort.Build.SaysNow == "What goes here?", "at the top it says what is being done", fort.Build.SaysNow);
        await Look("click-the-sign");
        await Click(Light()!.Bright[0].GetCenter());
        await Until(() => All<BuildPanel>().Count > 0);
        Must(!open.IsPointing, "then the way is known");
        await Click(Middle((WordButton)All<BuildPanel>()[0].FindChildren("*", owned: false).Last(node => node is WordButton)));
        await Until(() => game.Reading!.Standing(warRoom) is not null);
        Must(fort.Build.SaysNow is null, "and nothing any more when it is done", fort.Build.SaysNow);
        await MovesTheFort(fort, "while the building is seen coming");
        await Until(() => !open.IsGroundOnTop);
        await ToTheFort();
        await Until(() => open.IsPointing);
        Must(Light() is { Bright.Count: 1, Labels.Count: 1 } && fort.MenuAt(Goes.Quests) is not null, "what has opened with it is shown in the menu", Light()?.Bright.Count);
        await Look("new-in-the-menu");
        await Key(Godot.Key.Escape);
        Must(!open.IsPointing, "Escape ends that, too");
        await Settle(60);
        Must(!open.IsPointing && open.IsGroundOnTop, "and it doesn't come again");
        game.Leave();
        ground.QueueFree();
        await Settle();

        async Task ShowMe()
        {
            List<WordButton> buttons = In<GoalBox, WordButton>();
            Must(buttons.Count == 2, "the first goal's card has Show me beside the list's button", buttons.Count);
            await Click(Middle(buttons[0]));
            await Settle(10);
        }
    }

    private Spotlight? Light() => All<Spotlight>() is [var light, ..] ? light : null;

    /// <summary>What upgrades have opened is shown the first time the player comes to it, and never again (D-1103 point 4577).</summary>
    private async Task WhatUpgradesOpen()
    {
        (Control ground, OpenGame game) = await Opened(SavedIn("openings", of: "full"));
        game.SpeaksUp = true;
        foreach ((string building, int most) in new[] { ("war-room", 3), ("inn", 2), ("warehouse", 1) })
        {
            open.CloseAll();
            game.Inside(new(building));
            await Until(() => open.IsPointing);
            Must(Light() is { Bright.Count: > 0 } light && light.Bright.Count <= most && light.Labels.Count == light.Bright.Count, "what its upgrades opened is bright, each with its label", (building, Light()?.Bright.Count));
            await Look("opened-in-" + building);
            await Key(Godot.Key.Escape);
            Must(!open.IsPointing && !open.IsGroundOnTop, "Escape ends only the light", building);
            open.CloseAll();
            game.Inside(new(building));
            await Settle(60);
            Must(!open.IsPointing, "and it doesn't come again", building);
        }
        open.CloseAll();
        game.Leave();
        ground.QueueFree();
        await Settle();
    }
}
