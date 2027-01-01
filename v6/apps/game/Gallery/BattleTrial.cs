using Godot;
using Misfits.Core;
using Misfits.Fight;
using Misfits.Game.Battle;
using Misfits.Game.Fort;
using Misfits.Game.Kit;
using Misfits.Quests;
using Misfits.Units;

namespace Misfits.Game.Gallery;

/// <summary>A fight of the rules, for the eye: <c>--kit=battle</c>, or in a room of one's choice: <c>--kit=battle@q030-r10</c>. The week of the company "quest" (tools/saves) is ended, and what happened on its quest is shown.</summary>
internal sealed partial class BattleTrial(BattleStage stage, Timeline time, FightOnStage shown) : Control
{
    public static Control Of(KitTools kit, string? room)
    {
        (Reading game, Seq<Fact> facts) = SomeCompany.AfterTheWeek("quest");
        Quest quest = facts.OfType<SquadLeft>().First().Quest;
        FightEnded fight = facts.OfType<FightEnded>().First();
        Figures figures = new(kit.Tables);
        BattleStage stage = new(kit, StagePlace.OnTheWay(room ?? $"{game.Def(quest.Place).Picture}-{quest.Rooms[fight.Room].Where.OfPlace}"),
            [.. fight.Bout.Squad.Select(one => $"people/{figures.DrawnAs(game.Unit(one.Unit).Look.Name)}")], [.. fight.Bout.Foes.Select(one => StageFoe.Of(one.Drawn!.Value, one.Rank))], sharpness: 1);
        // What the eye should see, to compare with the film.
        foreach (Blow blow in fight.Record.Blows.Where(blow => blow is not Began)) GD.Print($"{blow}"[..Math.Min(230, $"{blow}".Length)]);
        Timeline time = new();
        FightOnStage shown = new(kit, stage, fight.Record, [.. fight.Bout.Foes.Select(one => game.Def(one.Drawn!.Value).Sounds.Struck)], time, 0);
        GD.Print($"The fight lasts {shown.Ends:0.0} s.");
        return new BattleTrial(stage, time, shown);
    }

    public override void _Ready()
    {
        // Gone in a few pictures: whoever looks for one on a film has to know where.
        GetTree().NodeAdded += node =>
        {
            if (node is Trail) GD.Print($"a blade's light at picture {Engine.GetProcessFrames()}");
        };
        AddChild(stage);
    }

    public override void _Process(double delta)
    {
        time.Pass(delta);
        stage.Pass(delta);
        shown.Pass(delta);
    }
}
