using System.Diagnostics;
using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Game.Playback;
using Misfits.Views;

namespace Misfits.Game.Board;

/// <summary>The way through a quest in one row: who is fought, what is tried for what, and the treasure.</summary>
internal sealed partial class RouteRow : Control
{
    private const float Arrow = 9, Widest = 46, Outcome = .5f;
    private readonly List<(Vector2 Tip, bool IsStrong)> _arrows = [];
    private readonly List<(Vector2 Middle, float Round)> _strong = [];

    public RouteRow(KitTools kit, QuestNotice notice, Func<Key<Units.Skill>, Line> nameOf, Vector2 size)
    {
        (Size, CustomMinimumSize, MouseFilter) = (size, size, MouseFilterEnum.Ignore);
        int count = notice.Stops.Count;
        float side = Math.Min(Widest, (size.X - (count - 1) * (Arrow + 6)) / count), each = count == 1 ? 0 : Math.Min((size.X - side) / (count - 1), side * 1.9f), top = (size.Y - side) / 2;
        foreach ((int number, StopOnNotice stop) in notice.Stops.AsEnumerable().Index())
        {
            Vector2 at = new(number * each, top);
            (string icon, string? outcome, Line says) = Looks(notice, stop, nameOf);
            Icon sign = Icon.OfPicture(kit, icon, says, new(at, new Vector2(side, side)));
            AddChild(stop switch
            {
                StopOnNotice.Fight => sign.Asking(kit, new Topic.OfEnemyType(notice.Enemy.Kind)),
                StopOnNotice.Check check => sign.Asking(kit, new Topic.OfSkill(check.Skill)),
                _ => sign,
            });
            if (outcome is not null) AddChild(new Icon(kit, outcome, null) { CustomMinimumSize = Vector2.Zero, Position = at + new Vector2(side * .62f, side * .58f), Size = new(side * Outcome, side * Outcome) });
            if (stop is StopOnNotice.Fight { Leader: not Fight.Rank.Normal }) _strong.Add((at + new Vector2(side, side) / 2, side * .56f));
            if (number > 0) _arrows.Add((new(at.X - (each - side - Arrow) / 2, size.Y / 2), false));
        }
    }

    public override void _Draw()
    {
        foreach ((Vector2 middle, float round) in _strong) DrawCircle(middle, round, Colours.Picked with { A = .55f }, antialiased: true);
        foreach ((Vector2 tip, _) in _arrows) DrawColoredPolygon([tip, tip + new Vector2(-Arrow, -6), tip + new Vector2(-Arrow, 6)], Colours.Faint);
    }

    /// <summary>Its picture, what it brings or threatens with, and both in words.</summary>
    private static (string Icon, string? Outcome, Line Says) Looks(QuestNotice notice, StopOnNotice stop, Func<Key<Units.Skill>, Line> nameOf) => stop switch
    {
        StopOnNotice.Fight => ("types/" + notice.Enemy.Kind, null, notice.Enemy.Name),
        StopOnNotice.Check { Prize: { } prize } check => ("icons/" + Signs.Of(check.Skill), LootSigns.Of(prize), Line.Of("board/stop/prize", ("skill", nameOf(check.Skill)), ("prize", prize.Name))),
        StopOnNotice.Check { Hazard: { } hazard } check => OfHazard(hazard) is var (icon, says) ? ("icons/" + Signs.Of(check.Skill), icon, new Line(says, [new("skill", nameOf(check.Skill))])) : throw new UnreachableException(),
        StopOnNotice.Treasure => ("icons/quest-and-route/hoard", null, Line.Of("board/stop/treasure")),
        _ => throw new UnreachableException($"Nobody says what {stop} looks like."),
    };

    private static (string Icon, string Says) OfHazard(Quests.Holds hazard) => hazard switch
    {
        Quests.Holds.Healing => ("quest-and-route/heals", "board/stop/hazard/healing"),
        Quests.Holds.Strength => ("marks-in-a-fight/strengthened", "board/stop/hazard/strength"),
        Quests.Holds.Gate => ("quest-and-route/fails-the-quest", "board/stop/hazard/gate"),
        Quests.Holds.Wound => ("quest-and-route/injury-chance", "board/stop/hazard/wound"),
        Quests.Holds.Hurt => ("quest-and-route/wounds", "board/stop/hazard/hurt"),
        Quests.Holds.Weakness => ("marks-in-a-fight/weakened", "board/stop/hazard/weakness"),
        _ => throw new UnreachableException($"Nobody says what {hazard} looks like."),
    };
}
