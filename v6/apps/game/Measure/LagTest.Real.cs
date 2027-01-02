using Godot;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Game.Fort;
using Misfits.Game.Fort.Page;
using Misfits.Game.Gallery;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Screens;
using Misfits.Quests;
using Misfits.Session;
using Misfits.Units;
using Misfits.Views;
using Misfits.Work;

namespace Misfits.Game.Measure;

/// <summary>
/// The steps in which something is really done (point 4495): the largest company in the whole open game, as the player has it. The command is carried out, every
/// page that is open is asked for and shown anew, and once more when the forecast comes in from beside. In v5 this was what froze.
/// </summary>
internal sealed partial class LagTest
{
    /// <summary>In frames; then something is broken.</summary>
    private const int LongestWaiting = 1200;

    private OpenGame? _real;
    private FortPage? _realFort;

    private Step PutToWork()
    {
        Id<Unit> who = default;
        Key<BuildingKind> from = default, to = default;
        return new("done for real: somebody is put to work in another building by the hand, and back", async () =>
        {
            await TheRealGame();
            (who, from, to) = WhoMoves();
        }, async () =>
        {
            await Carry(who, to);
            await Carry(who, from);
        });
    }

    /// <summary>The page over the fort is shown anew as well.</summary>
    private Step WorkOnPages()
    {
        Id<Unit> who = default;
        Key<BuildingKind> from = default, to = default;
        return new("done for real: with the building's page open, then the Jobs screen, somebody is given other work, none, and the old again", async () =>
        {
            await TheRealGame();
            (who, from, to) = WhoMoves();
        }, async () =>
        {
            foreach (Action opens in new Action[] { () => _real!.Inside(to), () => _real!.Go(Goes.Jobs) })
            {
                opens();
                await UpToDate();
                await Until(() => kit.Turns.IsIdle && kit.Pictures.IsComplete, "every piece is made and every picture there");
                await Does(_real!.Reading!.PlaceFor(who, to).Does!);
                await Does(new TakeOffJob(who));
                await Does(_real.Reading!.PlaceFor(who, from).Does!);
                open.CloseAll();
                await Wait(5);
            }
        });
    }

    private Step SquadAndTiles()
    {
        Id<Unit> who = default;
        return new("done for real: a quest is picked, somebody put into its squad and taken out, and a tile bought", async () =>
        {
            await TheRealGame();
            who = WhoMoves().Who;
        }, async () =>
        {
            await Does(new PickQuest(_real!.Reading!.Board()[0].Id));
            await Does(new PutInSquad(who, 1));
            await Does(new TakeFromSquad(who));
            await Does(new ClearSquad());
            await Does(new BuyTiles([new(new("kitchen"), 1)]));
        });
    }

    /// <summary>A copy of the largest company's save, opened as the app opens it. Nothing is asked of the AI.</summary>
    private async Task TheRealGame()
    {
        if (_real is null)
        {
            string folder = Path.Combine(Path.GetTempPath(), "misfits-lag"), company = Path.Combine(folder, "saves", "full");
            if (Directory.Exists(folder)) Directory.Delete(folder, recursive: true);
            Directory.CreateDirectory(company);
            File.Copy(SomeCompany.SaveOf("full"), Path.Combine(company, "now.save"));
            Control under = new();
            under.SetAnchorsPreset(Control.LayoutPreset.FullRect);
            open.GetChild(0).AddChild(under);
            Toasts toasts = new();
            under.AddChild(toasts);
            // What opens by itself would lie over what is measured.
            _real = new(kit, open, toasts, under, new Saves(Path.Combine(folder, "saves")), folder) { TellsOfGoals = false };
            under.AddChild(_real);
            _real.GoOn();
            _realFort = (FortPage)under.FindChildren("*", owned: false).First(node => node is FortPage);
        }
        await Wait(60);
        await UpToDate();
        await Until(() => kit.Turns.IsIdle && kit.Pictures.IsComplete, "every piece is made and every picture there");
    }

    /// <summary>Somebody at work in a room that is in sight, and another such room with work for them. Not a bed: from there nobody is lifted again.</summary>
    private (Id<Unit> Who, Key<BuildingKind> From, Key<BuildingKind> To) WhoMoves()
    {
        Reading now = _real!.Reading!;
        Key<BuildingKind>[] inSight = [.. _realFort!.Stage.Layout!.Rooms.Where(room => room.Room.Building is not null && _realFort.FreeForFort.HasPoint(Middle(room))).Select(room => room.Room.Building!.Value).Distinct()];
        return (from person in now.Roster()
                where person.Recovers is null && person.Place is { } place && inSight.Contains(place) && now.WhyNotHeld(person.Unit) is null
                from building in inSight
                where building != person.Place && now.PlaceFor(person.Unit, building) is { Does: GiveJob { InPlaceOf: null } } way && now.JobOf(((GiveJob)way.Does).Seat)!.IsWork
                select (person.Unit, person.Place!.Value, building)).First();
    }

    private Vector2 Middle(FortRoom room) => _realFort!.Stage.OnPage(room.Frame).GetCenter();

    private async Task Carry(Id<Unit> who, Key<BuildingKind> to)
    {
        Vector2 there = Middle(_realFort!.Stage.Layout!.Rooms.First(room => room.Room.Building == to));
        _realFort.Hand!.Hold(_real!.Reading!.PersonView(who), there - new Vector2(200, 0));
        await Wait(10);
        _realFort.Hand.Point(there);
        await Until(() => _realFort.Hand.HasFollowed, "the held one follows the pointer");
        await Wait(5);
        _realFort.Hand.LetFall();
        await UpToDate();
        await Until(() => _realFort.Hand.IsEmpty, "the held one lands");
        await Wait(20);
        if (_real.Reading!.PersonView(who).Place != to) throw new InvalidOperationException($"{who} was not put to work in {to}: the step measures nothing.");
    }

    private async Task Does(Command command)
    {
        if (!_real!.Do(command)) throw new InvalidOperationException($"Refused: {command}. The step measures nothing.");
        await UpToDate();
        await Wait(10);
    }

    /// <summary>All pages show what was done, and the forecast is in.</summary>
    private async Task UpToDate()
    {
        await Wait(1);
        await Until(() => _real!.IsUpToDate, "the forecast comes in");
    }

    private async Task Until(Func<bool> isSo, string what)
    {
        for (int frame = 0; !isSo(); frame++)
        {
            if (frame == LongestWaiting) throw new InvalidOperationException($"Waited in vain until {what}.");
            await Wait(1);
        }
    }
}
