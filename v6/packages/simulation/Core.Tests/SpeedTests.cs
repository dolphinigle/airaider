using System.Diagnostics;
using Misfits.Core.Tests.World;
using Xunit;

namespace Misfits.Core.Tests;

/// <summary>How fast the core is in a fort far larger than the rules allow. Run by hand on a quiet PC: Misfits.Core.Tests -explicit only.</summary>
public sealed class SpeedTests(ITestOutputHelper output)
{
    private const int People = 200, Rooms = 80;

    [Fact(Explicit = true)]
    public void AFullFort()
    {
        Game game = new();
        game.Must(new EarnGold(Rooms * FortModule.Price));
        for (int i = 0; i < Rooms; i++) game.Must(new Build(Game.KitchenDef));
        for (int i = 0; i < People; i++) game.Must(new Hire($"cook {i}", "cooking", 1 + i % 9));
        Id<Room>[] rooms = [.. game.Reading.Of(FortModule.Rooms).Keys.Where(room => room != Game.Smithy)];
        Id<Unit>[] cooks = [.. game.Reading.Of(UnitsModule.Units).Keys.Where(unit => unit != Game.Cid)];
        for (int i = 0; i < Rooms; i++) game.Must(new GiveJob(cooks[i], rooms[i]));

        Time("one drag: a preview of somebody in every room", 300, i =>
        {
            foreach (Id<Room> room in rooms) game.Reading.If(new GiveJob(cooks[Rooms + i % 100], room), after => after.Now.Get(WorkModule.View, room).Output);
        });
        int drops = 0;
        Time("the drop, then every room again", 300, _ =>
        {
            // One cook goes from room to room: each has a free seat for them, so every drop is carried out.
            game.Must(new GiveJob(cooks[0], rooms[++drops % Rooms]));
            LookAtAll();
        });
        Time("nothing changed, every room", 300, _ => LookAtAll());
        Time("something else changed, every room", 300, _ =>
        {
            game.Must(new EarnGold(1));
            LookAtAll();
        });
        Time("the forecast after a change", 100, i =>
        {
            game.Must(new Rename(cooks[0], $"n{i}"));
            game.Reading.Get(WeekModule.Forecast);
        });

        void LookAtAll()
        {
            foreach (Id<Room> room in rooms) game.Output(room);
        }
    }

    private void Time(string what, int often, Action<int> run)
    {
        for (int i = 0; i < often; i++) run(i);
        double[] times = [.. Enumerable.Range(0, often).Select(i =>
        {
            long start = Stopwatch.GetTimestamp();
            run(i);
            return Stopwatch.GetElapsedTime(start).TotalMilliseconds;
        }).Order()];
        output.WriteLine($"{what,-50} middle {times[often / 2],7:0.000} ms, slowest of 100 {times[often * 99 / 100],7:0.000} ms");
    }
}
