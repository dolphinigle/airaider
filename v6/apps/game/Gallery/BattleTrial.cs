using Godot;
using Misfits.Core;
using Misfits.Fight;
using Misfits.Game.Battle;
using Misfits.Game.Fort;
using Misfits.Game.Kit;
using Misfits.Quests;
using Misfits.Units;

namespace Misfits.Game.Gallery;

/// <summary>A fight of the rules, for the eye: <c>--kit=battle</c>. The week of the company "quest" (tools/saves) is ended, and what happened on its quest is shown.</summary>
internal sealed partial class BattleTrial(BattleStage stage, Director director) : Control
{
    public static Control Of(KitTools kit)
    {
        (Reading game, Seq<Fact> facts) = SomeCompany.AfterTheWeek("quest");
        Quest quest = facts.OfType<SquadLeft>().First().Quest;
        FightEnded fight = facts.OfType<FightEnded>().First();
        Figures figures = new(kit.Tables);
        BattleView view = new($"{game.Def(quest.Place).Picture}-{quest.Rooms[fight.Room].Where.OfPlace}",
            [.. fight.Bout.Squad.Select(one => $"people/{figures.DrawnAs(game.Unit(one.Unit).Look.Name)}")],
            [.. fight.Bout.Foes.Select(one => ($"enemies/{one.Drawn!.Value.Name}", game.Def(one.Drawn!.Value).Sounds.Struck))], fight.Record);
        // What the eye should see, to compare with the film.
        foreach (Blow blow in fight.Record.Blows.Where(blow => blow is not Began)) GD.Print($"{blow}"[..Math.Min(230, $"{blow}".Length)]);
        GD.Print(string.Join(", ", view.Squad.Concat(view.Foes.Select(foe => foe.Sheet))));
        BattleStage stage = new(kit, view, sharpness: 1);
        return new BattleTrial(stage, new(stage, view));
    }

    public override void _Ready()
    {
        AddChild(stage);
        GD.Print($"The fight lasts {director.Lasts:0.0} s.");
    }

    public override void _Process(double delta) => director.Pass(delta);
}
