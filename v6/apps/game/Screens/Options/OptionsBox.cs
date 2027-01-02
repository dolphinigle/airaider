using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.Screens.Options;

/// <summary>The open game, for what is asked of it alone.</summary>
/// <param name="Reading">None: the title is open.</param>
/// <param name="Company">Opens the page of its name and flag.</param>
/// <param name="ForgetsProgress">All that stays across the games is gone.</param>
internal sealed record OptionsOfGame(Func<Reading?> Reading, Func<Command, bool> Does, Action Company, Action ForgetsProgress);

/// <summary>
/// Options (picture screens/dialog-4-options): first what holds for the app, then what is asked of the open game. Language and the AI's switches come when there is a
/// second language and the AI credit (7.4).
/// </summary>
internal sealed class OptionsBox(KitTools kit, OpenThings open, KeptOptions kept, OptionsOfGame game, CreditsBox credits)
{
    private const float RowHigh = 58;
    private const int VolumeGrain = 5;

    public void Open()
    {
        CarvedBox box = Dialog.Box(kit, Line.Of("menu/options"), DialogSize.List, About.Options, Mood.Everyday, open.CloseTop);
        LevelSlider everything = Level(kept.Now.Everything, level => kept.Now with { Everything = level });
        Add(box, Line.Of("options/everything"), everything);
        Add(box, Line.Of("options/music"), Level(kept.Now.Music, level => kept.Now with { Music = level }));
        Add(box, Line.Of("options/effects"), Level(kept.Now.Effects, level => kept.Now with { Effects = level }));
        Add(box, Line.Of("options/voices"), Level(kept.Now.Voices, level => kept.Now with { Voices = level }));
        Add(box, Line.Of("options/surroundings"), Level(kept.Now.Surroundings, level => kept.Now with { Surroundings = level }));
        Add(box, Line.Of("options/full-screen"), new Switch(kit, kept.Now.IsFullScreen, isOn => kept.Set(kept.Now with { IsFullScreen = isOn })));
        Add(box, Line.Of("options/names-music"), new Switch(kit, kept.Now.NamesMusic, isOn => kept.Set(kept.Now with { NamesMusic = isOn })));
        if (game.Reading()?.GameOptionsView() is { } now)
        {
            Add(box, Line.Of("options/people"), Button(Line.Of("options/change"), OpenPeople));
            Add(box, Line.Of("options/difficulty"), Says(kit.Book.Say(now.Difficulty)), now.Easier is { } easier ? Button(Line.Of("options/lower"), () => Lower(now, easier)) : null);
            Add(box, Line.Of("options/company"), Says(now.Company), Button(Line.Of("options/change"), game.Company));
        }
        Add(box, Line.Of("options/progress"), Button(Line.Of("options/reset"), Reset));
        Add(box, Line.Of("options/credits"), Says(BuildNumber.Short), Button(Line.Of("options/show"), credits.Open));
        open.Open(box, Layer.Popup, everything);
    }

    /// <summary>Who comes from now on, and who is seen in the pictures.</summary>
    public void OpenPeople()
    {
        if (game.Reading()?.GameOptionsView() is not { } now) return;
        CarvedBox box = Dialog.Box(kit, Line.Of("options/people"), DialogSize.List, About.PersonOrName, Mood.Everyday, open.CloseTop);
        box.Inside.AddChild(new Words(kit, Line.Of("options/people-about"), TextSize.Plain) { Wraps = true, Align = HorizontalAlignment.Center });
        foreach (OrientationRow row in now.Orientations)
            Add(box, row.Name, new Stepper(kit, now.Steps, row.Step, step => { if (game.Reading() is { } reading) game.Does(reading.Turned(row.Trait, step)); }));
        Add(box, Line.Of("options/pictures"), new Stepper(kit, now.Shown, now.ShownNow, choice => game.Does(GameOptionsShown.ShowsOnly(choice))));
        Add(box, Line.Of("options/children"), new Switch(kit, now.HasChildren, isOn => game.Does(new Relations.SetChildren(isOn))));
        open.Open(box, Layer.Popup);
    }

    private void Lower(GameOptionsView now, Lowered easier) => Dialog.Ask(kit, open,
        new(Line.Of("options/lower-asks", ("to", easier.To)), Line.Of("options/lower-says"), Line.Of("options/lower-does")) { Stays = Line.Of("options/lower-stays", ("now", now.Difficulty)), Mood = Mood.Loss, About = About.Options }, () =>
        {
            if (!game.Does(easier.Does)) return;
            // So that the box under the question says how it is now.
            open.CloseTop();
            Open();
        });

    private void Reset() => Dialog.Ask(kit, open,
        new(Line.Of("options/reset-asks"), Line.Of("options/reset-says"), Line.Of("options/reset-does")) { Stays = Line.Of("options/reset-stays"), Mood = Mood.Loss, About = About.Options }, game.ForgetsProgress);

    private LevelSlider Level(int now, Func<int, AppOptions> with) => new(now, level => kept.Set(with(level)), grain: VolumeGrain);

    private WordButton Button(Line says, Action does) => new(kit, says, does, Deed.Plain, ButtonSize.Small) { SizeFlagsVertical = Control.SizeFlags.ShrinkCenter };

    private static Words Says(string words) => new(words, TextSize.Strong) { Align = HorizontalAlignment.Right, GivesWay = true, CustomMinimumSize = new(380, 0) };

    /// <summary>A name, and at the right what sets it; a hairline parts it from the one above.</summary>
    private void Add(CarvedBox box, Line name, params ReadOnlySpan<Control?> sets)
    {
        box.Inside.AddThemeConstantOverride("separation", 0);
        box.Inside.AddChild(new ColorRect { Color = Colours.Low with { A = .4f }, CustomMinimumSize = new(0, 1), MouseFilter = Control.MouseFilterEnum.Ignore });
        HBoxContainer row = new() { CustomMinimumSize = new(0, RowHigh) };
        row.AddThemeConstantOverride("separation", 20);
        row.AddChild(new Words(kit, name, TextSize.Strong, Weight.Heavy) { GivesWay = true, SizeFlagsHorizontal = Control.SizeFlags.ExpandFill });
        foreach (Control? one in sets)
            if (one is not null) row.AddChild(one);
        box.Inside.AddChild(row);
    }
}
