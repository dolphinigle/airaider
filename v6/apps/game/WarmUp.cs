using Godot;
using Misfits.Core;
using Misfits.Game.Fort;
using Misfits.Game.Fort.Page;
using Misfits.Game.Gallery;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.People;
using Misfits.Game.Screens;
using Misfits.Session;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game;

/// <summary>
/// Everything costs most the first time: fonts are opened, pieces printed, code made ready. Here it happens while the game starts, behind the ground,
/// so that no click pays for it.
/// </summary>
internal static class WarmUp
{
    private const int Times = 2, FramesEach = 2;
    /// <summary>Somebody every build has the pictures of (tools/release/packs.txt).</summary>
    private const string ForSure = "northerner-man/smithing-1";

    /// <param name="own">The player's saves: their rows are warmed as well, if there are any.</param>
    public static async Task Of(Control main, KitTools kit, Saves own)
    {
        await Task.WhenAll(Drawn.ReadAll(), Printed.ReadAll());
        KitTools silent = kit with { Sound = _ => { } };
        OpenThings behind = new(new Control(), silent.Sound) { ProcessMode = Node.ProcessModeEnum.Disabled };
        main.AddChild(behind);
        main.MoveChild(behind, 0);
        SaveBoxes saves = new(silent, behind, own, _ => { }, TimeProvider.System);
        for (int time = 0; time < Times; time++)
        {
            behind.Open(new AllPieces(silent, isButtons: true), Layer.Page);
            behind.Open(new AllPieces(silent, isButtons: false), Layer.Page);
            MenuBox.Open(silent, behind, saves, new("", CanSave: true, _ => { }, () => { }));
            saves.OpenLoad(isInGame: true);
            FortPage fort = new(silent, _ => { });
            behind.Open(fort, Layer.Page);
            fort.Show(HandMadeFort.Page());
            // The papers, and the figures that breathe: one of each kind.
            HBoxContainer papers = new();
            behind.Open(papers, Layer.Page);
            foreach (PersonView person in Anybody())
                foreach (PersonPaper paper in new PersonPaper[] { new PersonCard(silent, _ => { }), new PersonRow(silent, _ => { }), new PersonSheet(silent, _ => { }) })
                {
                    paper.CustomMinimumSize = new(PersonSheet.Wide, PersonCard.High);
                    papers.AddChild(paper);
                    paper.Show(person, SortBy.Level, isPicked: true);
                }
            for (int frame = 0; frame < FramesEach; frame++) await main.ToSignal(main.GetTree(), SceneTree.SignalName.ProcessFrame);
            behind.CloseAll();
        }
        behind.QueueFree();
    }

    private static IEnumerable<PersonView> Anybody() => new[] { Units.Standing.Merc, Units.Standing.Thrall, Units.Standing.Captive }.Select(standing => new PersonView(new(1), standing, "Ann", new("northerner"), Gender.Man, new(ForSure), Star.Lowest, 1, Share.All,
        [], [new(new("strength"), Amount.Of(10), Amount.Of(12))], [new(new("melee"), 1, Amount.Of(1), Star.Lowest, IsAtCap: false)])
    {
        Scene = new(new("common-room"), 1, new("spring")),
        IsOnVacation = true,
        Stamp = new(StampKind.Away, Line.Of("people/on-quest"), 2),
        Spirits = Amount.Of(50),
        Captive = standing == Units.Standing.Captive ? new(Share.All, IsTrained: true, null, Amount.Of(100), default) : null,
    });
}
