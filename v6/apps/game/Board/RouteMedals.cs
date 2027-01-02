using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.Board;

/// <summary>The way through the quest over the squad (picture quest-2-assignment): its stops as round medals on a line, and beside each check how likely whoever tries it passes.</summary>
internal sealed partial class RouteMedals : Control
{
    public const float High = 66;
    private const float Medal = 62, Pill = 62, PillHigh = 32, Outcome = 28, Under = 12;
    private readonly KitTools _kit;
    private readonly List<(Vector2 Middle, bool IsStrong)> _stops = [];
    private (QuestNotice, Seq<(int, Share)>, float)? _shown;

    public RouteMedals(KitTools kit) => (_kit, MouseFilter) = (kit, MouseFilterEnum.Ignore);

    /// <param name="chances">Of the checks somebody of the squad tries, by the number of the stop.</param>
    public void Show(QuestNotice notice, Seq<(int Stop, Share Chance)> chances, Func<Key<Units.Skill>, Line> nameOf)
    {
        if (_shown == (notice, chances, Size.X)) return;
        _shown = (notice, chances, Size.X);
        _stops.Clear();
        foreach (Node old in GetChildren()) old.QueueFree();
        int count = notice.Stops.Count;
        // As wide as they need, so that they stand in the middle; the pills of the checks need room between two medals.
        float each = count < 2 ? 0 : Math.Min(Medal * 2.3f, (Size.X - Medal) / (count - 1)), from = (Size.X - each * (count - 1)) / 2, pill = Math.Min(Pill, each - Medal + Under);
        foreach ((int number, StopOnNotice stop) in notice.Stops.AsEnumerable().Index())
        {
            Vector2 middle = new(from + number * each, High / 2);
            _stops.Add((middle, stop is StopOnNotice.Fight { Leader: not Fight.Rank.Normal }));
            if (chances.FirstOrDefault(one => one.Stop == number) is { Chance.Parts: > 0 } known && pill > 40)
            {
                NailedPlate plate = new(Colours.Plate) { Position = middle + new Vector2(Medal / 2 - Under, -PillHigh / 2), Size = new(pill + Under, PillHigh) };
                plate.AddChild(new Words(NoticeCard.Percent(known.Chance), TextSize.Small, Weight.Heavy) { Ink = Colours.OnDark, Align = HorizontalAlignment.Center, GivesWay = true, Position = new(Under, 2), Size = new(pill - 4, PillHigh - 4) });
                AddChild(plate);
            }
            AddChild(new Ornament(_kit, "round") { Position = middle - new Vector2(Medal, Medal) / 2, Size = new(Medal, Medal) });
            (string icon, string? outcome, Line says) = RouteRow.Looks(notice, stop, nameOf);
            const float Sign = Medal * .68f;
            Icon sign = Icon.OfPicture(_kit, icon, says, new(middle - new Vector2(Sign, Sign) / 2, new Vector2(Sign, Sign)));
            AddChild(stop switch
            {
                StopOnNotice.Fight => sign.Asking(_kit, new Topic.OfEnemyType(notice.Enemy.Kind)),
                StopOnNotice.Check check => sign.Asking(_kit, new Topic.OfSkill(check.Skill)),
                _ => sign,
            });
            if (outcome is not null) AddChild(new Icon(_kit, outcome, null) { CustomMinimumSize = Vector2.Zero, Position = middle + new Vector2(Medal * .12f, Medal * .1f), Size = new(Outcome, Outcome) });
        }
        QueueRedraw();
    }

    public override void _Draw()
    {
        if (_stops.Count == 0) return;
        DrawLine(_stops[0].Middle, _stops[^1].Middle, Colours.Ink, 9);
        DrawLine(_stops[0].Middle, _stops[^1].Middle, Colours.Gilt, 4);
        foreach ((Vector2 middle, bool isStrong) in _stops) if (isStrong) DrawCircle(middle, Medal * .58f, Colours.Picked with { A = .8f }, antialiased: true);
    }
}
