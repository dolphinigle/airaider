using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;

namespace Misfits.Game.Screens;

/// <summary>What the menu needs of the open game.</summary>
/// <param name="Number">It stays when the company gets another name.</param>
/// <param name="CanSave">Only when the fort's own screen is what stands behind the menu (point 4074).</param>
public sealed record MenuOf(string Company, string Number, bool CanSave, Action<string> Save, Action ToTitle);

/// <summary>The menu that Escape opens in a game.</summary>
public static class MenuBox
{
    public static void Open(KitTools kit, OpenThings open, SaveBoxes saves, MenuOf of)
    {
        CarvedBox box = Dialog.Box(kit, Line.Of("menu/title"), DialogSize.Menu, About.Menu, Mood.Everyday, open.CloseTop);
        box.Inside.AddThemeConstantOverride("separation", 14);
        WordButton Add(Line words, Action does, Deed deed = Deed.Plain)
        {
            WordButton button = new(kit, words, does, deed, ButtonSize.Large);
            box.Inside.AddChild(button);
            return button;
        }
        WordButton goOn = Add(Line.Of("menu/continue"), open.CloseTop, Deed.Main);
        Seq<Line> whyNot = of.CanSave ? [] : [Line.Of("menu/only-from-the-fort")];
        Add(Line.Of("menu/save"), () => saves.OpenSave(of)).WhyNot = whyNot;
        if (!of.CanSave) box.Inside.AddChild(new WhyList(kit, whyNot));
        Add(Line.Of("menu/load"), () => saves.OpenLoad(isInGame: true));
        Add(Line.Of("menu/options"), () => OptionsBox.Open(kit, open));
        Add(Line.Of("menu/to-title"), () => Dialog.Ask(kit, open,
            new(Line.Of("menu/to-title-asks"), Line.Of("menu/to-title-says"), Line.Of("menu/to-title")) { Stays = Line.Of("menu/stay"), Mood = Mood.Everyday }, of.ToTitle));
        open.Open(box, Layer.Dialog, goOn);
    }
}
