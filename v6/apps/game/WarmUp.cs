using Godot;
using Misfits.Content;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Game.Fort.Page;
using Misfits.Game.Gallery;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Paper.Retired;
using Misfits.Game.People;
using Misfits.Game.People.Captives;
using Misfits.Game.People.Letters;
using Misfits.Game.People.Teaching;
using Misfits.Game.Screens;
using Misfits.NewGame;
using Misfits.Session;
using Misfits.Units;
using Misfits.Records;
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
            MenuBox.Open(silent, behind, saves, () => { }, new("", "", CanSave: true, _ => { }, () => { }));
            saves.OpenLoad(isInGame: true);
            FortPage fort = new(silent, _ => { });
            behind.Open(fort, Layer.Page);
            fort.Show(SomeFort());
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
            foreach (Control list in Lists(silent).Concat(Letters(silent))) papers.AddChild(list);
            for (int frame = 0; frame < FramesEach || !kit.Turns.IsIdle; frame++) await main.ToSignal(main.GetTree(), SceneTree.SignalName.ProcessFrame);
            behind.CloseAll();
        }
        behind.QueueFree();
    }

    /// <summary>A row of each list with its large card: who learns, who teaches, who is a captive.</summary>
    private static IEnumerable<Control> Lists(KitTools kit)
    {
        PersonView who = Anybody().First(), captive = Anybody().Last() with { Learns = new([new(new("melee"), 1, 2, null)], new("melee"), 1) };
        Line name = Line.Of("people/man");
        Command never = new Begin();
        Key<Skill> skill = new("melee");
        TeachingRow learns = new(kit, (_, _) => { }, () => null);
        TeacherRow teaches = new(kit, _ => { });
        LessonSheet lesson = new(kit, _ => { }, _ => { });
        TeacherView teacher = new(who, 2, null, 1);
        LessonWish wish = new LessonWish.Learn(skill, 2);
        ObeyingView obeys = new(captive, 1, Amount.Of(1), Amount.Of(5), Amount.Of(1), 4, new(Amount.Of(50), IsSet: false, IsForBuyer: false, never, null), IsFirst: false, never, Rests: false, never, null);
        CaptiveRow row = new(kit, _ => { }, _ => obeys, _ => { }, () => { });
        CaptiveSheet sheet = new(kit, _ => { }, _ => { });
        foreach (Control each in new Control[] { learns, teaches, row }) each.CustomMinimumSize = new(1200, PersonRow.High);
        foreach (Control each in new Control[] { lesson, sheet }) each.CustomMinimumSize = new(LargePaper.Wide, 1030);
        learns.Show(who with { Learns = captive.Learns }, SortBy.Level, isPicked: true);
        teaches.Show(teacher, skill, isPicked: true);
        lesson.Show(new(who, wish, new(skill, name), [teacher], teacher, 1, [], never, [], null) { Goal = new(new(skill, name), 1, 2, 3, 5) }, new(who.Unit, wish));
        row.Show(captive, SortBy.Level, isPicked: true);
        sheet.Show(new(obeys, GoesFree: false, never, null, new(Units.Standing.Thrall, 4, null), new(Units.Standing.Merc, 4, null)));
        return [learns, teaches, lesson, row, sheet];
    }

    /// <summary>Somebody who retired: their letter closed, open, and in the paper.</summary>
    private static IEnumerable<Control> Letters(KitTools kit)
    {
        PersonView who = Anybody().First() with { Standing = Units.Standing.Retired };
        Line name = Line.Of("people/man");
        NewLifeView life = new("homes/farm", new(who.Unit, who.Name, who.Look, Events.Pose.Idle), new Word("farmer"), name, name, new Word("Farmer"));
        LetterView letter = new(who, life, 1, Comes: false, new Begin(), null, new Begin());
        LetterText text = new("Hello", "I keep geese.", [], "Goodbye");
        LetterCard closed = new(kit, _ => letter, _ => { }) { CustomMinimumSize = new(630, PersonCard.High) };
        OpenedLetter opened = new(kit, new(_ => { }, _ => { }, _ => { })) { CustomMinimumSize = new(OpenedLetter.Wide, 1000) };
        closed.Show(who, SortBy.Level, isPicked: true);
        opened.Show(letter, text, mood: 1);
        return [closed, opened, new Envelope(kit, life.Who, text.Greeting, () => { }) { CustomMinimumSize = new(Envelope.Widest, 400) }];
    }

    /// <summary>One of everything that stands on the fort's page.</summary>
    private static FortPageView SomeFort()
    {
        Amount some = Amount.Of(10);
        Line name = Line.Of("people/man");
        ResidentView works = new(new(1), Units.Standing.Merc, new(ForSure), Doing.Works, new(null, Loudness.Normal, null, null));
        RoomView Room(string building, int column, params Seq<ResidentView> people) => new(new(column, Spot.Ground), new(building), name, 1, people, [], null, null);
        return new(
            new(1, "forest", new("spring"), HasSnow: false, [Room("dormitory", 0), Room("work-yard", 1, works), Room("gate", 2)], [], new("sun-rays", "lark", "#2f6fc0", "#f0b52c", "#f7f2e6", 100)),
            new(1, new("spring"), new(new SeasonBegins(3, new("summer")), Line.Of("paper/coming/collectors", ("who", Amount.Of(3)))), Tier: 1, some, new(some, some, Grace: 2, new(Share.Percent(20), Share.Percent(40))), new(some, some), some, some, new(some, -some), new(1, 4), new(some, some), 1, 1),
            [new(Goes.Build), new(Goes.Fortune, 2), new(Goes.Market, 0, name)],
            new([new(new("work-yard"), name, [new(new("wood"), name, some, some, Amount.Zero), new(new("water"), name, Amount.Zero, Amount.Zero, some), new(new("clay"), name, some, -some, some * 2)])]),
            Anybody().ToSeq(),
            [new(new("work-yard"), new(1, Spot.Ground), name, 1, new(PlateKind.Goods, some, IsShort: true), IsAuto: false, [new("work", IsBed: false, Anybody().First(), some, IsAway: false), new("work", IsBed: false, null, null, IsAway: false)])],
            // All seven families: the shelf opens in the third.
            new([.. Enum.GetValues<BuildFamily>().Select(family => new FamilyView(family, name, [new(new("smithy"), name, 1, SignState.CanBuild, [new(new("gold"), name, some, IsShort: true, some)], []), new(new("farm"), name, null, SignState.Locked, [], [new("smithy")])], IsOnShelf: true))], [new(new(0, 1), [new(new("gold"), name, some, IsShort: false, some)], null)], null),
            new([new(new("work-yard"), new(1, Spot.Ground), name, 1, Share.All, [new(new("work-yard/tools"), new(new("wood"), name), ToggleState.On, [new(2, Share.Percent(50), some, IsChosen: true, null)], [], null)])], [new(new("wood"), name, some, some, Amount.Zero)]),
            [new(new("work-yard"), new(1, Spot.Ground), name, [.. Enum.GetValues<DataOf>().Select(what => new DataNumber(what, RoomState.Good, some))])]);
    }

    private static IEnumerable<PersonView> Anybody() => new[] { Units.Standing.Merc, Units.Standing.Thrall, Units.Standing.Captive }.Select(standing => new PersonView(new(1), standing, "Ann", new("northerner"), Gender.Man, new(ForSure), Star.Lowest, 1, Share.All,
        [], [new(new("strength"), Amount.Of(10), Amount.Of(12))], [new(new("melee"), 1, Amount.Of(1), Star.Lowest, IsAtCap: false)])
    {
        Scene = new(new("common-room"), 1, new("spring")),
        IsOnVacation = true,
        Stamp = new(StampKind.OnQuest, Line.Of("people/on-quest"), 2),
        Spirits = Amount.Of(50),
        Captive = standing == Units.Standing.Captive ? new(Share.All, IsTrained: true, null, Amount.Of(100), default) : null,
    });
}
