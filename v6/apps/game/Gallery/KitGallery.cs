using Godot;
using Misfits.Core;
using Misfits.Game.Fort;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.Pictures;
using Misfits.Game.Screens;
using Misfits.Game.Screens.Options;
using Misfits.Views;

namespace Misfits.Game.Gallery;

/// <summary>
/// The Kit shown by itself, to be held beside the accepted pictures: <c>-- --kit=pieces</c>, or <c>--kit=menu</c> for one box. <c>--long</c> gives the made-up
/// long language, <c>--pictures=folder</c> takes pictures and ends.
/// </summary>
internal static class KitGallery
{
    private const int FramesToSettle = 8, LongestName = 200;

    /// <param name="views">What to show, with commas between.</param>
    /// <param name="folder">Takes a picture of each into this folder, and ends. Null: shows the first and stays open.</param>
    public static async void Open(Node on, KitTools kit, OpenThings open, Toasts toasts, string views, string? folder)
    {
        foreach (string view in views.Split(','))
        {
            open.CloseAll();
            Func<bool> isKnown = () => true;
            if ((view.StartsWith("fort", StringComparison.Ordinal) && !view.StartsWith("fortune", StringComparison.Ordinal))) open.Open(FortTrial.Of(kit, view, to => toasts.Say(kit, Line.Of("fort-page/not-yet"), Tone.Plain)), Layer.Page);
            else if (view.StartsWith("people", StringComparison.Ordinal)) open.Open(PeopleTrial.Of(kit, view), Layer.Page);
            else if (view.StartsWith("effects", StringComparison.Ordinal)) open.Open(EffectTrial.Of(kit, view), Layer.Page);
            else if (view.StartsWith("quest", StringComparison.Ordinal)) open.Open(QuestTrial.Of(kit, view, open.CloseTop), Layer.Page);
            else if (view == "sides") open.Open(SidePapers.Of(kit), Layer.Page);
            else if (view.Split('@')[0] is "board" or "board-help" or "squad" or "squad-client" or "items" or "send" or "send-soft" || view.StartsWith("side-", StringComparison.Ordinal)) isKnown = BoardTrial.Open(kit, open, view);
            else if (view.StartsWith("report", StringComparison.Ordinal)) PaperTrial.OpenReport(kit, open, view);
            else if (view.StartsWith("paper", StringComparison.Ordinal)) PaperTrial.Open(kit, open, view);
            else if (view.StartsWith("retired", StringComparison.Ordinal)) RetiredTrial.Open(kit, open, view);
            else if (view.StartsWith("memories", StringComparison.Ordinal)) MemoriesTrial.Open(kit, open, view);
            else if (view.StartsWith("person", StringComparison.Ordinal)) PersonTrial.Open(kit, open, view);
            else if (view.StartsWith("inventory", StringComparison.Ordinal)) InventoryTrial.Open(kit, open, view);
            else if (view.StartsWith("relics", StringComparison.Ordinal)) InventoryTrial.Relics(kit, open, view);
            else if (view.StartsWith("morale", StringComparison.Ordinal) || view.StartsWith("terror", StringComparison.Ordinal)) NumbersTrial.OpenSpirits(kit, open, view);
            else if (view == "enemy") NumbersTrial.OpenEnemy(kit, open);
            else if (view.StartsWith("topic-", StringComparison.Ordinal)) NumbersTrial.OpenTopic(kit, open, view);
            else if (view.StartsWith("end-week", StringComparison.Ordinal)) NumbersTrial.OpenEndWeek(kit, open, view);
            else if (view.StartsWith("teaching", StringComparison.Ordinal)) TeachingTrial.Open(kit, open, view);
            else if (view.StartsWith("chooses:", StringComparison.Ordinal)) InsideTrial.Open(kit, open, view);
            else if (view.StartsWith("captives", StringComparison.Ordinal)) CaptivesTrial.Open(kit, open, view);
            else if (view.StartsWith("fortune", StringComparison.Ordinal)) FortuneTrial.Open(kit, open, view);
            else if (view.StartsWith("reveal", StringComparison.Ordinal)) RevealTrial.Open(kit, open, view);
            else if (view.Split(':')[0] is "prestige" or "step" or "tier") isKnown = FameTrial.Open(on, kit, open, view);
            else if (view.StartsWith("start", StringComparison.Ordinal)) StartTrial.Open(kit, open, toasts, view);
            else if (view.StartsWith("goal", StringComparison.Ordinal)) GoalsTrial.Open(kit, open, view);
            else if (view.StartsWith("stays", StringComparison.Ordinal)) StaysTrial.Open(kit, open, view);
            else if (view.StartsWith("journal", StringComparison.Ordinal)) isKnown = JournalTrial.Open(kit, open, view);
            else if (view == "hits") open.Open(new HitsTrial(kit), Layer.Page);
            else if (view.Split('@') is ["battle", .. var room]) open.Open(BattleTrial.Of(kit, room.FirstOrDefault(), room.ElementAtOrDefault(1) ?? "quest", room.ElementAtOrDefault(2)), Layer.Page);
            else if (view == "curio-places") open.Open(CurioMeasure.Of(kit), Layer.Page);
            else if (view.Split('@') is ["stages", var shown]) open.Open(new StageTrial(kit, shown), Layer.Page);
            else if (view == "coming") open.Open(new ComingTrial(kit), Layer.Page);
            else Show(kit, open, toasts, view);
            if (folder is null) return;
            // What has just come may ask for more.
            for (int calm = 0; calm < FramesToSettle; calm += kit.Turns.IsIdle && kit.Pictures.IsComplete && isKnown() ? 1 : 0) await on.ToSignal(on.GetTree(), SceneTree.SignalName.ProcessFrame);
            RenderingServer.ForceDraw();
            on.GetViewport().GetTexture().GetImage().SavePng(Path.Combine(folder, view[..Math.Min(view.Length, LongestName)] + (kit.Book.IsStretched ? "-long.png" : ".png")));
        }
        on.GetTree().Quit();
    }

    /// <summary>Of a whole fort. What is changed is written nowhere that anybody looks.</summary>
    private static OptionsBox SomeOptions(KitTools kit, OpenThings open) =>
        new(kit, open, new(Path.Combine(Path.GetTempPath(), $"options-{System.Environment.ProcessId}.json")), new(() => SomeCompany.Of("full"), _ => true, () => { }), SomeCredits(kit, open));

    private static CreditsBox SomeCredits(KitTools kit, OpenThings open) => new(kit, open, () => Sound.SoundTables.Recordings(MediaHere.Open(out _)));

    private static void Show(KitTools kit, OpenThings open, Toasts toasts, string what)
    {
        SaveBoxes saves = new(kit, open, SomeSaves.Written(), _ => { }, TimeProvider.System);
        MenuOf game = new("The Iron Larks", "The Iron Larks", CanSave: what != "menu-page", _ => { }, () => { });
        switch (what)
        {
            case "buttons" or "pieces": open.Open(new AllPieces(kit, isButtons: what == "buttons"), Layer.Page); break;
            case "question":
                Dialog.Ask(kit, open, new(Line.Of("gallery/ask/title"), Line.Of("gallery/ask/says"), Line.Of("gallery/button/loss")) { Stays = Line.Of("gallery/ask/stays"), Mood = Mood.Loss, About = About.PersonOrName }, () => { });
                break;
            case "built":
                Core.Reading full = SomeCompany.Of("full");
                BuiltBox.Open(kit, open, full.Built(new("smithy")), () => { });
                break;
            case "manpower": ManpowerBox.Explain(kit, open); break;
            case "manpower-asks": ManpowerBox.Ask(kit, open, new(Amount.Of(8), Amount.Of(7), IsHired: true), () => { }); break;
            case "menu" or "menu-page": MenuBox.Open(kit, open, saves, SomeOptions(kit, open).Open, game); break;
            case "save": saves.OpenSave(game); break;
            case "load": saves.OpenLoad(isInGame: true); break;
            case "options": SomeOptions(kit, open).Open(); break;
            case "credits": SomeCredits(kit, open).Open(); break;
            case "options-people": SomeOptions(kit, open).OpenPeople(); break;
            case "popup": ThingPopup.Open(kit, open, Trait(kit, Line.Of("gallery/popup/other"))).Show(Trait(kit, Line.Of("gallery/popup/name"))); break;
            case "page":
                Tabs tabs = new(kit, [new(Line.Of("gallery/tab/work")), new(Line.Of("gallery/tab/people"), 3), new(Line.Of("gallery/tab/upgrades"))], 0, _ => { });
                open.Open(new Page(kit, Line.Of("gallery/page"), open.CloseTop, tabs), Layer.Page);
                break;
            case "toasts":
                toasts.Say(kit, Line.Of("gallery/toast/good"), Tone.Good);
                toasts.Say(kit, Line.Of("gallery/toast/bad"), Tone.Bad);
                toasts.Say(kit, Line.Of("gallery/toast/plain"), Tone.Plain);
                break;
        }
    }

    private static PopupOf Trait(KitTools kit, Line name) => new(CarvingOf.Popup("trait"), name, Line.Of("gallery/popup/kind"))
    {
        Flavor = Line.Of("gallery/words/flavor"),
        Cards = () => [Card(kit, Line.Of("gallery/popup/gives"), 5), Card(kit, Line.Of("gallery/popup/helps"), 12)],
        ToPage = (Line.Of("gallery/popup/to-page"), () => { }
        ),
    };

    private static Sheet Card(KitTools kit, Line says, int gives)
    {
        Sheet card = new(SheetKind.Card);
        HBoxContainer row = new();
        row.AddChild(new Words(kit, says, TextSize.Strong, Weight.Bold) { GivesWay = true, SizeFlagsHorizontal = Control.SizeFlags.ExpandFill });
        row.AddChild(new Words(Numbers.Change(Amount.Of(gives)), TextSize.Heading, Weight.Heavy) { Ink = Colours.Good });
        card.Inside.AddChild(row);
        return card;
    }
}
