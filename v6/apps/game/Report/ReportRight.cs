using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Report;

/// <summary>
/// The right column, the only one that changes its length (points 2915, 2921): quest, side quests, captives, lessons, goods running out. A separator belongs
/// to the group under it, and goes with it. What doesn't fit gives way in one order: small lines, the remark under the goods, goods, the quest's remark, the second row of side quests.
/// </summary>
internal sealed partial class ReportRight : ReportPart
{
    public const float Wide = 558, High = 876;
    private const float Divider = 54, Remark = 82, SmallLine = 32, MoreHigh = MoreButton.High + 10, LeastForest = 120, LeastRoad = 300, Road = 190, MadeHigh = 62;
    private const int MostSides = 4, MostCaptives = 3, MostLessons = 4, LeastGoods = 2, MadeBeside = 4, MostRows = 4;

    /// <summary>What has been left out so far.</summary>
    private sealed record Plan(int Goods, int SideRows, int Small, bool HasGoodsRemark, bool HasQuestRemark);

    private sealed record Group(string Divider, float High, Action<float> Lays);

    private readonly WeekReportView _report;
    private readonly ReportWords _words;
    private readonly Extra _extra;

    public ReportRight(KitTools kit, WeekReportView report, ReportWords words, Extra extra) : base(kit)
    {
        (_report, _words, _extra) = (report, words, extra);
        Group[] groups = [];
        foreach (Plan plan in Plans())
        {
            groups = [.. Groups(plan)];
            if (HighOf(groups) <= High) break;
        }
        float y = 0;
        foreach ((int i, Group group) in groups.Index())
        {
            if (i > 0)
            {
                float vine = InkPiece.HighAt(group.Divider, Wide);
                Put(new InkPiece(group.Divider), 0, y + (Divider - vine) / 2, Wide, vine);
                y += Divider;
            }
            group.Lays(y);
            y += group.High;
        }
        Foot(High - y);
    }

    private static float HighOf(Group[] groups) => groups.Sum(group => group.High) + Math.Max(0, groups.Length - 1) * Divider;

    private IEnumerable<Plan> Plans()
    {
        Plan plan = new(_report.RunningOut.Count, MostSides / 2, _report.Small.Count, _words.At(SaidBeside.RunningOut) is not null, _words.At(SaidBeside.Quest) is not null);
        yield return plan;
        while (plan.Small > 0) yield return plan = plan with { Small = plan.Small - 1 };
        yield return plan = plan with { HasGoodsRemark = false };
        while (plan.Goods > LeastGoods) yield return plan = plan with { Goods = plan.Goods - 1 };
        yield return plan = plan with { HasQuestRemark = false };
        yield return plan = plan with { Goods = Math.Min(plan.Goods, 1) };
        // A week with everything in it: what is left out here is still behind "…and N more".
        yield return plan = plan with { SideRows = 1 };
        yield return plan with { Goods = 0 };
    }

    private IEnumerable<Group> Groups(Plan plan)
    {
        if (_report.Quest is { } quest) yield return new("", QuestPart.High + (plan.HasQuestRemark ? Remark : 0), y =>
        {
            Put(new QuestPart(Kit, quest, _report.Season), 0, y, Wide, QuestPart.High);
            if (plan.HasQuestRemark) Says(SaidBeside.Quest, y + QuestPart.High + 6);
        });
        if (_report.SideQuests is { Count: > 0 } sides)
        {
            int most = plan.SideRows * 2, rows = (Math.Min(sides.Count, most) + 1) / 2;
            bool isMore = sides.Count > most;
            yield return new("divider-cart", rows * DonePart.High + (isMore ? MoreHigh : 0), y =>
            {
                foreach ((int i, DoneForView done) in sides.Take(most).Index()) Put(new DonePart(Kit, done), i % 2 * (DonePart.Wide + 14), y + i / 2 * DonePart.High, DonePart.Wide, DonePart.High);
                if (isMore) More(sides.Count - most, y + rows * DonePart.High + 6, () => [.. sides.Select(done => new DonePart(Kit, done))]);
            });
        }
        if (_report.Captives is { Count: > 0 } captives) yield return new("divider-chain", CaptivePart.High + (captives.Count > MostCaptives ? MoreHigh : 0), y =>
        {
            foreach ((int i, CaptiveForSale captive) in captives.Take(MostCaptives).Index()) Put(new CaptivePart(Kit, captive), i * Wide / MostCaptives, y, CaptivePart.Wide, CaptivePart.High);
            if (captives.Count > MostCaptives) More(captives.Count - MostCaptives, y + CaptivePart.High + 6, () => [.. captives.Select(captive => new CaptivePart(Kit, captive))]);
        });
        if (_report.Lessons is { Count: > 0 } lessons) yield return new("divider-book", LessonPart.High + (lessons.Count > MostLessons ? MoreHigh : 0), y =>
        {
            foreach ((int i, LessonOfReport lesson) in lessons.Take(MostLessons).Index()) Put(new LessonPart(Kit, lesson), i * Wide / MostLessons, y, LessonPart.Wide, LessonPart.High);
            if (lessons.Count > MostLessons) More(lessons.Count - MostLessons, y + LessonPart.High + 6, () => [.. lessons.Select(lesson => new LessonPart(Kit, lesson))]);
        });
        if (_report.RunningOut is { Count: > 0 } goods)
        {
            bool isMore = goods.Count > plan.Goods;
            yield return new("divider-logs", plan.Goods * ShortPart.High + (isMore ? MoreHigh : 0) + (plan.HasGoodsRemark ? Remark : 0), y =>
            {
                foreach (RunsOutView good in goods.Take(plan.Goods))
                {
                    Put(new ShortPart(Kit, good, _report.Season), 0, y, Wide, ShortPart.High);
                    y += ShortPart.High;
                }
                if (isMore) More(goods.Count - plan.Goods, y + 6, () => [.. goods.Select(good => new ShortPart(Kit, good, _report.Season))]);
                if (plan.HasGoodsRemark) Says(SaidBeside.RunningOut, y + (isMore ? MoreHigh : 0) + 6);
            });
        }
        if (plan.Small > 0) yield return new("divider-tools", plan.Small * SmallLine, y =>
        {
            foreach (Line line in _report.Small.Take(plan.Small))
            {
                Write(Kit.Book.Say(line), TextSize.Plain, new(0, y, Wide, SmallLine), weight: Weight.Bold);
                y += SmallLine;
            }
        });
    }

    /// <summary>What is left below is not left empty.</summary>
    private void Foot(float left)
    {
        // First what was made, as far as there is room.
        int rows = Math.Min(Math.Min(MostRows, (_report.Made.Count + MadeBeside - 1) / MadeBeside), (int)((left - Divider) / MadeHigh));
        if (rows > 0)
        {
            float vine = InkPiece.HighAt("divider-tools", Wide), y = High - left + Divider, each = (float)Wide / MadeBeside;
            Put(new InkPiece("divider-tools"), 0, y - Divider + (Divider - vine) / 2, Wide, vine);
            foreach ((int i, MadeGood made) in _report.Made.Take(rows * MadeBeside).Index())
            {
                float x = i % MadeBeside * each, top = y + i / MadeBeside * MadeHigh;
                Sign(Signs.OfMade(made.Good), made.Name, x, top + 5, 52);
                Write(Numbers.Change(made.HowMuch), TextSize.Strong, new(x + 58, top + 5, each - 62, 52), ink: Colours.Good);
            }
            left -= Divider + rows * MadeHigh;
        }
        float forest = InkPiece.HighAt("scene-forest", Wide);
        bool isTall = left >= LeastRoad + forest;
        if (left >= LeastRoad) Put(new Woodcut("scene-road"), 0, High - (left + Road + (isTall ? forest : 0)) / 2, Wide, Road);
        if (isTall || (left >= LeastForest && left < LeastRoad))
        {
            Put(new InkPiece("scene-forest"), 0, High - forest, Wide, forest);
        }
    }

    private void Says(SaidBeside where, float y)
    {
        if (_words.At(where) is var (by, line)) Put(new Paper.RemarkBox(Kit, by, line, 66), 0, y, Wide, Remark - 8);
    }

    private void More(int many, float y, Func<IReadOnlyList<Control>> all)
    {
        MoreButton more = new(Kit, many, _extra, all);
        Put(more, Wide - more.Size.X, y, more.Size.X, MoreButton.High);
    }
}
