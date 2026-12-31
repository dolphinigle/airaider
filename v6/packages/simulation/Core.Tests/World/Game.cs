namespace Misfits.Core.Tests.World;

/// <summary>The made-up game: a kitchen and a smithy, Ann and Ben who cook, Cid who forges.</summary>
internal sealed class Game
{
    public static readonly Id<Room> Kitchen = new(1), Smithy = new(2);
    public static readonly Id<Unit> Ann = new(3), Ben = new(4), Cid = new(5);
    public static readonly Key<BuildingDef> KitchenDef = new("kitchen");

    public static readonly ContentFiles Content = Files(("fort/buildings.json", """
        [
          {"key": "kitchen", "skill": "cooking", "seats": 2, "makes": "bread"},
          {"key": "smithy", "skill": "smithing", "seats": 1, "makes": "nails"}
        ]
        """));

    public static ContentFiles Files(params (string Path, string Text)[] files) =>
        ContentFiles.None with { Base = files.ToDictionary(file => file.Path, file => (ReadOnlyMemory<byte>)System.Text.Encoding.UTF8.GetBytes(file.Text)) };

    public Game(params IEnumerable<Module> more)
    {
        Rules = new(Content, [new UnitsModule(), new FortModule(), new WorkModule(), new WeekModule(), .. more]);
        Reading = Rules.Read(Rules.Start(7));
        Must(new EarnGold(2 * FortModule.Price));
        Must(new Build(KitchenDef));
        Must(new Build(new("smithy")));
        Must(new Hire("Ann", "cooking", 5));
        Must(new Hire("Ben", "cooking", 3));
        Must(new Hire("Cid", "smithing", 4));
    }

    public Rules Rules { get; }
    public Reading Reading { get; }
    public GameState State => Reading.State;

    public Result Do(Command command) => Rules.Apply(Reading, command);

    public Result Must(Command command)
    {
        Result result = Do(command);
        Xunit.Assert.Null(result.Refused);
        return result;
    }

    public long Output(Id<Room> room) => Reading.Get(WorkModule.View, room).Output;
}
