using System.Text.Json;
using Godot;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Game.Board;
using Misfits.Game.Fort.Page;
using Misfits.Game.Fortune;
using Misfits.Game.Fortune.Stays;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.Playback;
using Misfits.Game.Screens;
using Misfits.Game.Screens.Start;
using Misfits.NewGame;
using Misfits.Quests;
using Misfits.Records;
using Misfits.Session;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Gallery;

/// <summary>A company is chosen page by page, from the title to the fort.</summary>
internal sealed partial class KitTrial
{
    private async Task Start()
    {
        string folder = EmptyFolder("misfits-kit-start");
        HasDoneAGoal(folder);
        (Control ground, OpenGame game) = await Opened(folder);
        Founder founder = await NewCompany();
        await Key(Godot.Key.Escape);
        await Settle();
        Must(open.IsGroundOnTop && All<TitlePage>().Count == 1, "Escape on the first page leads back to the title");

        founder = await NewCompany();
        FullName rolled = Name();
        await Click(Middle(All<ThrownDie>()[0]));
        await Settle();
        Must(Name() != rolled, "the die brings somebody else");
        await Look("roll");
        await Making(founder);

        SettlingView home = View().Home;
        All<HomeMap>()[0].GrabFocus();
        await Key(Godot.Key.Right);
        if (View().Home.Place == home.Place) await Key(Godot.Key.Left);
        Must(View().Home.Place != home.Place, "an arrow key goes to the next place on the map");
        await Onwards();

        // By the keys the whole name is picked, so that one writes over it.
        All<WrittenName>()[0].GrabFocus();
        await Settle();
        await Type("The Trial Run");
        FlagView flag = View().Flag;
        await Click(Middle(All<SmallDie>()[^1]));
        await Settle();
        Must(View().Company == "The Trial Run" && View().Flag != flag, "the company has the name that was written, and the die another flag", View().Company);
        await Look("the-flag");
        await Onwards();
        Must(All<PaintedButton>().Count == 0, "before a difficulty is picked there is no way on", All<PaintedButton>().Count);
        await Click(Middle(All<DifficultyCloth>()[0]));
        await Settle();
        await Look("ready");
        string easiest = View().Difficulties[0].Key.Name;
        Must(View().Difficulties[0].IsPicked, "the banner that was pressed is the difficulty", easiest);
        await Onwards();
        Must(game.Reading is { } begun && begun.CompanyName() == "The Trial Run" && !open.IsGroundOnTop, "Begin opens the fort, and its story lies over it");
        await Click(Middle(Deeds()[^1]));
        Must(open.IsGroundOnTop && game.Week == 1, "the gate opens on the first week", game.Week);
        game.Leave();
        ground.QueueFree();
        await Settle();

        NewCompanyView View() => founder.Reading.NewCompanyView();
        FullName Name() => founder.Reading.Unit(founder.Reading.You()).Name;
    }

    /// <summary>A person from scratch begins as the one the dice brought; one less of an attribute gives points back.</summary>
    private async Task Making(Founder founder)
    {
        FullName rolled = Name();
        await Click(Middle(All<PaintedButton>().Single(button => button.Piece == "company/cream-button" && button.Size.X > 380)));
        await Settle();
        await Look("make-for-the-first-time");
        Must(!open.IsGroundOnTop && All<GiltBox>().Count == 1, "the first time it is told what the points are for");
        await Click(Middle(In<GiltBox, PaintedButton>()[0]));
        await Settle();
        await Look("from-scratch");
        Must(founder.Reading.IsSelfMade() && Name() == rolled, "a person can be made from scratch, and begins as the one who was rolled", Name());
        int points = founder.Reading.PointsLeft();
        int attribute = Array.FindIndex(Buttons(isMore: false), button => button.WhyNot.Count == 0);
        await Click(Middle(Buttons(isMore: false)[attribute]));
        await Settle();
        Must(founder.Reading.PointsLeft() > points, "one less of an attribute gives points back", founder.Reading.PointsLeft());
        await Click(Middle(Buttons(isMore: true)[attribute]));
        await Settle();
        Must(founder.Reading.PointsLeft() == points, "one more takes them again", founder.Reading.PointsLeft());
        All<MakePage>()[0].Open(MakeBoard.Part.Style);
        await Settle();
        if (founder.Reading.FlavorView().Styles is { Count: > 1 } styles)
        {
            int other = styles.ToList().FindIndex(style => !style.IsPicked);
            await Click(Middle(All<ChoiceTile>()[other]));
            await Settle();
            Must(founder.Reading.FlavorView().Styles[other].IsPicked && founder.Reading.PointsLeft() == points, "another fighting style is free", styles[other].Name);
        }
        await Look("fighting-style");
        All<MakePage>()[0].Open(MakeBoard.Part.Traits);
        await Settle();
        Control trait = All<ChoiceTile>()[0];
        await Point(Middle(trait));
        await Look("a-trait");
        await Onwards();

        FullName Name() => founder.Reading.Unit(founder.Reading.You()).Name;
        StepSign[] Buttons(bool isMore) => [.. In<AttributeCard, StepSign>().Where(button => button.IsMore == isMore)];
    }

    /// <summary>Everything is filled in from the beginning, so a few presses are enough.</summary>
    private async Task BeginsACompany()
    {
        await NewCompany();
        int pages = All<StartPages>()[0].Count;
        for (int page = 1; page < pages; page++) await Onwards();
        await Click(Middle(All<DifficultyCloth>()[^1]));
        await Settle();
        await Onwards();
        await Click(Middle(Deeds()[^1]));
        await Settle();
    }

    /// <summary>With the War Room there is one thing more to do in the first week: the quest, alone (D-1103 point 4403).</summary>
    private async Task TheFirstQuest(Control ground, OpenGame game)
    {
        game.Go(Goes.Quests);
        await Settle(20);
        await TheBoardExplained(game);
        await Look("the-board");
        QuestsPage page = All<QuestsPage>().Single();
        NoticeCard notice = In<QuestsPage, NoticeCard>().First(card => card.Id is not null);
        Id<Quest>? quest = notice.Id;
        await Click(Middle(notice));
        await Until(() => !In<QuestsPage, WordButton>()[0].IsWorking);
        await Click(Middle(In<QuestsPage, WordButton>()[0]));
        await Look("the-squad");
        Must(game.Reading!.IsSquadReady(quest!.Value), "one person is a squad for the first quest", game.Reading!.PlanNow().Squad.Count);
        await Sends(ground, page, quest);
        await ToTheFort();
        await Look("the-fort-ready");
        QuestPlayer player = await Leaves(ground);
        await Look("the-quest-begins");
        await SkipAll(player);
        await Until(() => game.Week == 2);
        await ToTheFort();
        await Look("the-second-week");
        Must(game.Week == 2 && game.Reading!.LastReport() is not null, "home from the first quest it is the second week", game.Week);
    }

    /// <summary>The second week brings the first tier, two recruits and the Work Yard (D-1103 points 4403, 4410).</summary>
    private async Task TheSecondWeek(Control ground, OpenGame game)
    {
        game.Go(Goes.Fortune);
        await Settle(20);
        await Look("fortune");
        Must(game.Reading!.FortuneView().Finds.Count > 0, "the second week brings recruits");
        while (game.Reading!.FortuneView().Finds.Count > 0) await Uncovers(game);
        await Click(Middle(In<FortunePage, WordButton>()[0]));
        await Settle(20);
        await Look("who-stays");
        WhoStaysPage door = Top<WhoStaysPage>()!;
        foreach (NewcomerView recruit in game.Reading!.WhoStaysView().All.Where(one => one.IsRecruit).ToArray())
        {
            door.List.Pick(recruit.Who.Unit);
            await Settle();
            await Click(Middle(In<WhoStaysPage, WordButton>()[0]));
            await Settle();
        }
        Must(game.Reading!.Mercs().Count == 3, "with the two recruits the company is three", game.Reading!.Mercs().Count);
        await Until(() => Top<WhoStaysPage>() is null);
        Must(Top<WhoStaysPage>() is null && Top<FortunePage>() is not null, "once everybody has an answer the page closes itself");
        await Look("fortune-empty");
        await ToTheFort();

        Key<BuildingKind> yard = new("work-yard");
        FortPage fort = PageOn(ground);
        fort.Switch(Goes.Build);
        await Settle(60);
        await Build(fort, game, yard);
        await Key(Godot.Key.Escape);
        await Settle(20);
        Id<Unit> worker = game.Reading!.Mercs().AsEnumerable().First(unit => game.Reading!.PlaceFor(unit, yard).Does is not null);
        await Until(() => fort.Stage.PlaceOf(worker) is { } stands && fort.Stage.PersonAt(Chest(stands)) is not null);
        await Drag(Chest(fort.Stage.PlaceOf(worker)!.Value), RoomOf(yard));
        await Until(() => fort.Hand!.HasFollowed);
        await Hold(RoomOf(yard), false);
        await Until(() => fort.Hand!.IsEmpty);
        await Look("somebody-works");
        Must(game.Reading!.PersonView(worker).Place == yard, "somebody works in the yard", game.Reading!.PersonView(worker).Place);

        static Vector2 Chest((Vector2 Feet, float Centimetre) stands) => stands.Feet - new Vector2(0, 80 * stands.Centimetre);
        Vector2 RoomOf(Key<BuildingKind> building) => fort.Stage.OnPage(fort.Stage.Layout!.Rooms.First(one => one.Room.Building == building).Frame).GetCenter();
    }

    private async Task<Founder> NewCompany()
    {
        await Until(() => All<TitlePage>().Count == 1);
        All<TitlePage>()[0].Finish();
        await Settle();
        await Click(Middle(All<PaintedPlate>()[1]));
        await Settle();
        return All<StartPages>()[0].Tools.Founder;
    }

    /// <summary>To the next page, by its largest button.</summary>
    private async Task Onwards()
    {
        Pressable next = All<OpenButton>().Cast<Pressable>().Concat(All<PaintedButton>().Where(one => one.Piece is "company/button-main" or "company/green-button")).First();
        await Click(Middle(next));
        await Settle(10);
    }

    /// <summary>As after an earlier company: now they may make a person of their own.</summary>
    private static void HasDoneAGoal(string folder)
    {
        Goal goal = SomeCompany.New().Defs<Goal>()[0];
        Directory.CreateDirectory(folder);
        File.WriteAllBytes(Path.Combine(folder, "profile.json"), JsonSerializer.SerializeToUtf8Bytes(goal.Steps.Select(step => new ProfileEntry(Kept.NameOf(new StepDone(goal.Key, step.Name)), "before", 1, default)).ToArray()));
    }

    private static string EmptyFolder(string name)
    {
        string folder = Path.Combine(Path.GetTempPath(), name);
        if (Directory.Exists(folder)) Directory.Delete(folder, recursive: true);
        return folder;
    }
}
