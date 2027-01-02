using Misfits.Calendar;
using Misfits.Captives;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Needs;
using Misfits.Prestige;
using Misfits.Records;
using Misfits.Stock;
using Misfits.Trade;
using Misfits.Training;
using Misfits.Units;
using Misfits.Work;

namespace Misfits.Views;

/// <summary>What the week brought, on one sheet (concept-art.md, "The end-of-week screen (2)"). It suggests nothing, and tells nothing that the newspaper tells.</summary>
/// <param name="Morale">None: there are no mercs.</param>
/// <param name="Hold">None: there are no thralls.</param>
/// <param name="Levels">Who is better now than they ever were, the highest first.</param>
/// <param name="Skills">Who only raised another skill.</param>
/// <param name="Worked">In a week in which nobody has a new level: who did the most, and how far they are to the next. If nobody did anything, whoever is here.</param>
/// <param name="Made">Every good that was made, the most valuable first.</param>
/// <param name="Small">One line each; left out first when there is no room.</param>
public sealed record WeekReportView(int Week, Key<Season> Season, GoldOfWeek Gold, PrestigeOfWeek Prestige, SpiritsOfWeek? Morale, SpiritsOfWeek? Terror, HoldOfWeek? Hold,
    Seq<RoseView> Levels, Seq<RoseView> Skills, Seq<RoseView> Worked, Seq<HeldBackView> HeldBack, QuestOfReport? Quest, Seq<DoneForView> SideQuests, Seq<CaptiveForSale> Captives, Seq<LessonOfReport> Lessons,
    Seq<RunsOutView> RunningOut, Seq<MadeGood> Made, Seq<MadeThere> Buildings, Seq<SaidInReport> Says, Seq<Line> Small);

/// <summary>Somebody's face: on a card, in a frame, beside what they say.</summary>
public sealed record FaceView(Id<Unit> Unit, string Name, Key<Look> Look, Star Star);

/// <param name="Rows">Where it came from and went, always in this order.</param>
public sealed record GoldOfWeek(Amount Change, Amount Held, Seq<(GoldBy By, Amount HowMuch)> Rows);

public enum GoldBy { Quests, Sales, Wages, Treatment, Building, Rest }

/// <param name="Next">So much is needed for the next prize. None: there is none left.</param>
/// <param name="Weeks">Until then, if every week were like this one. None: never.</param>
/// <param name="Before">At the end of the last weeks, this one the last.</param>
public sealed record PrestigeOfWeek(Amount Held, Amount Change, Amount? Next, int? Weeks, Seq<Amount> Before);

/// <summary>The average Morale of all mercs or Terror of all thralls.</summary>
/// <param name="Level">The next level, and <paramref name="Needed"/> what it asks. None: it is enough for every level.</param>
public sealed record SpiritsOfWeek(Amount Now, Amount Change, int? Level, Amount? Needed, Seq<Amount> Before);

public sealed record HoldOfWeek(Amount Control, Amount ControlChange, Amount Defiance, Amount DefianceChange);

/// <param name="Level">Of a new level; none: only a skill rose.</param>
public sealed record RoseView(FaceView Who, int? Level, Seq<(Key<Skill> Skill, int To)> Skills)
{
    /// <summary>None: they rose. Otherwise how far they are to the next level of their one skill here.</summary>
    public Share? Way { get; init; }
}

/// <param name="Lacks">Morale for a merc, Terror for a thrall.</param>
public sealed record HeldBackView(FaceView Who, Standing As, int Level, Amount Has, Amount Lacks);

/// <param name="Told">As the year's page tells it.</param>
/// <param name="Hurt">Who came home with new wounds.</param>
public sealed record QuestOfReport(ToldStory.OfQuest Told, Seq<FaceView> Squad, Id<Unit>? MostValuable, Seq<Id<Unit>> Hurt);

/// <summary>A side quest that is done: what was given for it, and the gold.</summary>
public abstract record DoneForView(Amount Gold)
{
    public sealed record Goods(Key<Good> Good, Line Name, Amount HowMuch, Amount Gold) : DoneForView(Gold);

    /// <summary>A merc worked for them, or a captive was handed over.</summary>
    /// <param name="Skill">What was asked of them.</param>
    public sealed record OfSomebody(FaceView Who, Key<Skill>? Skill, Amount Gold) : DoneForView(Gold);

    public sealed record Relic(Key<Relics.RelicThing> Thing, Line Name, Amount Gold) : DoneForView(Gold);
}

public sealed record CaptiveForSale(FaceView Who, Amount Price);

/// <param name="Skill">None: a captive learns to obey.</param>
/// <param name="From">The level now, or at the beginning of one that is finished.</param>
/// <param name="Gone">How far it is.</param>
/// <param name="Weeks">None: it waits, or never gets there.</param>
public sealed record LessonOfReport(FaceView Pupil, FaceView Teacher, Key<Skill>? Skill, bool IsFinished, int From, int To, Share Gone, int? Weeks);

/// <summary>A good that will soon be gone, and why.</summary>
/// <param name="Maker">None: nothing here makes it.</param>
/// <param name="Workers">Who works there.</param>
public sealed record RunsOutView(Key<Good> Good, Line Name, int Weeks, Amount Made, Amount Used, BuildingHere? Maker, Seq<FaceView> Workers);

/// <summary>A building of the fort as it stands now.</summary>
public sealed record BuildingHere(Key<BuildingKind> Kind, int Tier);

/// <param name="HowMuch">In the whole fort.</param>
/// <param name="Net">What is left of it once the week's use is taken off.</param>
public sealed record MadeGood(Key<Good> Good, Line Name, Amount HowMuch, Amount Net);

/// <summary>A building and the good it did the most of. None: it makes no goods, or made none this week; those come last.</summary>
public sealed record MadeThere(BuildingHere Building, Line Name, MadeGood? Made);

/// <summary>What a comment stands beside.</summary>
public enum SaidBeside { Levels, HeldBack, Quest, RunningOut }

public sealed record SaidInReport(SaidBeside Beside, RemarkView Says);

public static class WeekReports
{
    private const int WeeksOnGraph = 10;

    /// <summary>None before the first week is over.</summary>
    public static WeekReportView? WeekReportView(this Reading reading) => reading.LastReport() is { } report && reading.InBrief(report.Week) is { } brief ? new Writer(reading, report, brief).All() : null;

    private sealed class Writer(Reading reading, WeekReport report, WeekInBrief brief)
    {
        private readonly WeekInBrief? _before = reading.InBrief(report.Week - 1);
        private readonly WeekInBrief[] _last = [.. Enumerable.Range(report.Week - WeeksOnGraph + 1, WeeksOnGraph).Where(week => week > 0).Select(reading.InBrief).OfType<WeekInBrief>()];

        public WeekReportView All()
        {
            (Seq<RoseView> levels, Seq<RoseView> skills) = Rose();
            Seq<HeldBackView> heldBack = HeldBack();
            QuestOfReport? quest = brief.Quest is { } went ? Quest(went) : null;
            Seq<RunsOutView> out_ = reading.SoonGone().Select(RunsOut).ToSeq();
            return new(report.Week, reading.SeasonOf(report.Week).Key, Gold(), Prestige(), Spirits(Standing.Merc, one => one.Morale), Spirits(Standing.Thrall, one => one.Terror), Hold(), levels, skills, levels.Count > 0 ? [] : Worked(skills), heldBack, quest,
                report.Facts.OfType<SideQuestDone>().Select(DoneFor).OfType<DoneForView>().ToSeq(), Captives(), Lessons(), out_, Made(), Buildings(), Said(levels, heldBack, quest), Small());
        }

        private GoldOfWeek Gold() => new(brief.GoldIn + brief.GoldOut, reading.Held(Holdings.Gold),
            reading.LastWeek(Holdings.Gold).Entries.GroupBy(By).Select(rows => (By: rows.Key, HowMuch: rows.Aggregate(Amount.Zero, (sum, row) => sum + row.Amount))).Where(row => row.HowMuch != Amount.Zero).OrderBy(row => row.By).ToSeq());

        /// <summary>The system that moved it says so in its words.</summary>
        private static GoldBy By(Entry entry) => (entry.Why.Key.Split('/')[0], entry.Amount > Amount.Zero) switch
        {
            ("quests", true) => GoldBy.Quests,
            ("trade" or "items" or "relics", true) => GoldBy.Sales,
            ("needs", false) => GoldBy.Wages,
            ("work", false) => GoldBy.Treatment,
            ("fort", false) => GoldBy.Building,
            _ => GoldBy.Rest,
        };

        private PrestigeOfWeek Prestige()
        {
            Amount change = Since(one => one.Prestige), held = brief.Prestige;
            Amount? next = reading.NextRung()?.At;
            return new(held, change, next, next is { } at && change > Amount.Zero ? at <= held ? 0 : Weeks(at - held, change) : null, _last.Select(one => one.Prestige).ToSeq());
        }

        private SpiritsOfWeek? Spirits(Standing whose, Func<WeekInBrief, Amount?> of)
        {
            if (of(brief) is not { } now) return null;
            int carried = reading.LevelCarriedBy(whose, now);
            int? next = carried == int.MaxValue ? null : carried + 1;
            return new(now, _before is not null && of(_before) is { } was ? now - was : Amount.Zero, next, next is { } level ? reading.NeededFor(whose, level) : null, _last.Select(of).OfType<Amount>().ToSeq());
        }

        private HoldOfWeek? Hold() => brief.Terror is null ? null : new(brief.Control, Since(one => one.Control), brief.Defiance, Since(one => one.Defiance));

        private Amount Since(Func<WeekInBrief, Amount> of) => _before is null ? Amount.Zero : of(brief) - of(_before);

        private (Seq<RoseView> Levels, Seq<RoseView> Skills) Rose()
        {
            SkillLevelRose[] rose = [.. report.Facts.OfType<SkillLevelRose>()];
            HashSet<Id<Unit>> reached = [.. brief.Levels.Select(one => one.Unit)];
            return (brief.Levels.OrderByDescending(one => one.Level).Select(one => new RoseView(Face(one.Unit), one.Level, Skills(one.Unit))).ToSeq(),
                rose.Select(one => one.Unit).Distinct().Where(unit => !reached.Contains(unit)).Select(unit => new RoseView(Face(unit), null, Skills(unit))).ToSeq());

            // Whoever rose twice in one is shown with the last.
            Seq<(Key<Skill>, int)> Skills(Id<Unit> unit) => rose.Where(one => one.Unit == unit).GroupBy(one => one.Skill).Select(one => (one.Key, one.Max(each => each.Level))).OrderByDescending(one => one.Item2).ToSeq();
        }

        private Seq<RoseView> Worked(Seq<RoseView> skills)
        {
            XpGained[] gained = [.. report.Facts.OfType<XpGained>().Where(one => one.Xp > Amount.Zero && reading.IsHere(one.Unit) && skills.All(other => other.Who.Unit != one.Unit))];
            if (gained.Length > 0) return gained.GroupBy(one => one.Unit).OrderByDescending(Sum).Select(all => OnTheWay(all.Key, all.GroupBy(one => one.Skill).MaxBy(Sum)!.Key)).ToSeq();
            return skills.Count > 0 ? [] : reading.Company().Select(unit => OnTheWay(unit, reading.SkillsOf(unit).MaxBy(skill => skill.Value.Level).Key)).OrderByDescending(one => one.Skills[0].To).ToSeq();

            static Amount Sum(IEnumerable<XpGained> all) => all.Aggregate(Amount.Zero, (sum, one) => sum + one.Xp);
        }

        private RoseView OnTheWay(Id<Unit> unit, Key<Skill> skill)
        {
            OwnSkill own = reading.SkillsOf(unit)[skill];
            return new(Face(unit), null, [(skill, own.Level)]) { Way = Parts(own.Xp, reading.XpToRise(own.Level)) };
        }

        private Seq<HeldBackView> HeldBack() => report.Facts.OfType<XpGained>().Select(one => one.Unit).Distinct().Where(reading.IsHere).Select(unit =>
        {
            Standing standing = reading.Unit(unit).Standing;
            Amount has = reading.SpiritsNow(unit).Points;
            return new HeldBackView(Face(unit), standing, reading.SkillsOf(unit).Max(skill => skill.Value.Level), has, reading.NeededFor(standing, reading.LevelCarriedBy(standing, has) is var carried && carried == int.MaxValue ? carried : carried + 1));
        }).Where(one => one.Has < one.Lacks).ToSeq();

        private QuestOfReport Quest(QuestInBrief quest) => new(YearViews.OfQuest(reading, reading.StarOf(quest), quest), quest.Squad.Select(Face).ToSeq(), quest.MostValuable, quest.Hurt);

        private DoneForView? DoneFor(SideQuestDone done) => done switch
        {
            { SideQuest.Asks: AsksGoods goods } => new DoneForView.Goods(goods.Good, reading.NameOf(goods.Good), goods.HowMuch, done.Gold),
            { SideQuest: { Asks: AsksLoan loan, Who: { } who } } => new DoneForView.OfSomebody(Face(who), loan.Skill, done.Gold),
            { SideQuest.Who: { } who } => new DoneForView.OfSomebody(Face(who), null, done.Gold),
            { Relic: { } relic } => new DoneForView.Relic(relic.Thing, reading.NameOf(relic.Thing), done.Gold),
            _ => null,
        };

        private Seq<CaptiveForSale> Captives()
        {
            HashSet<Id<Unit>> learns = [.. reading.TrainingRow().Select(one => one.Captive)];
            return reading.Captives().Where(captive => !learns.Contains(captive) && reading.LessonOf(captive) is null).Select(captive => new CaptiveForSale(Face(captive), reading.PriceOf(captive))).OrderByDescending(one => one.Price).ToSeq();
        }

        private Seq<LessonOfReport> Lessons() =>
        [
            .. report.Facts.OfType<LessonFinished>().Select(one => new LessonOfReport(Face(one.Pupil), Face(one.Teacher), one.Skill, IsFinished: true, one.From, one.To, Share.All, 0)),
            .. reading.AllLessons().Where(lesson => lesson.Begun <= report.Week).Select(Running),
        ];

        private LessonOfReport Running(Lesson lesson)
        {
            (FaceView pupil, FaceView teacher) = (Face(lesson.Pupil), Face(lesson.Teacher));
            if (lesson.Aim is LearnSkill aim)
            {
                int now = reading.SkillsOf(lesson.Pupil)[aim.Skill].Level;
                return new(pupil, teacher, aim.Skill, IsFinished: false, now, aim.Target, Parts(Amount.Of(now), Amount.Of(aim.Target)), reading.ProspectOf(lesson)?.Weeks);
            }
            Amount needed = reading.ObedienceNeeded(lesson.Pupil);
            InTraining? row = reading.TrainingRow().FirstOrDefault(one => one.Captive == lesson.Pupil);
            return new(pupil, teacher, null, IsFinished: false, 0, 0, row is null ? Share.None : Parts(needed - row.Left, needed), row?.Weeks);
        }

        private RunsOutView RunsOut(RunsOut soon)
        {
            BookPage page = reading.LastWeek(Holdings.Of(soon.Good));
            Key<BuildingKind>? maker = reading.Defs<Recipe>().Where(recipe => recipe.Makes == Holdings.Of(soon.Good) && reading.Standing(recipe.Building) is not null).OrderBy(recipe => recipe.Order).Select(recipe => (Key<BuildingKind>?)recipe.Building).FirstOrDefault();
            return new(soon.Good, reading.NameOf(soon.Good), soon.Weeks, page.Made, page.Used, maker is { } kind ? Here(kind) : null, maker is { } there ? reading.Workers(there).Select(Face).ToSeq() : []);
        }

        private Seq<MadeThere> Buildings() => (
            from building in reading.Buildings()
            let best = reading.Defs<Recipe>().Where(recipe => recipe.Building == building.Kind).Select(recipe => reading.GoodOf(recipe.Makes)?.Key).OfType<Key<Good>>().Distinct()
                .Select(good => (Good: good, Page: reading.LastWeek(Holdings.Of(good)))).Where(one => one.Page.Made > Amount.Zero).OrderByDescending(one => one.Page.Made * reading.Def(one.Good).Worth).FirstOrDefault()
            orderby best.Page is null, reading.Def(building.Kind).Order
            select new MadeThere(Here(building.Kind), reading.BuildingName(building.Kind), best.Page is null ? null : Good(best.Good, best.Page))).ToSeq();

        private Seq<MadeGood> Made() => (
            from good in reading.Defs<Good>()
            let page = reading.LastWeek(Holdings.Of(good.Key))
            where page.Made > Amount.Zero
            orderby page.Made * good.Worth descending
            select Good(good.Key, page)).ToSeq();

        private MadeGood Good(Key<Good> good, BookPage page) => new(good, reading.NameOf(good), page.Made, page.Made - page.Used);

        /// <summary>Each beside what it is about; the rest wherever there is room, one in each place.</summary>
        private Seq<SaidInReport> Said(Seq<RoseView> levels, Seq<HeldBackView> heldBack, QuestOfReport? quest)
        {
            SortedDictionary<SaidBeside, Remark> at = [];
            foreach (Remark remark in report.Comments.OrderBy(remark => About(remark) is null))
            {
                SaidBeside[] free = [.. Enum.GetValues<SaidBeside>().Where(place => !at.ContainsKey(place) && (place != SaidBeside.Quest || quest is not null))];
                if (free.Length == 0) break;
                at[About(remark) is { } about && free.Contains(about) ? about : free[0]] = remark;
            }
            return at.Select(one => new SaidInReport(one.Key, reading.RemarkView(one.Value))).ToSeq();

            SaidBeside? About(Remark remark) => remark.Moment.Name.StartsWith("home/", StringComparison.Ordinal) ? SaidBeside.Quest
                : heldBack.Any(one => one.Who.Unit == remark.By) ? SaidBeside.HeldBack : levels.Any(one => one.Who.Unit == remark.By) ? SaidBeside.Levels : null;
        }

        private Seq<Line> Small()
        {
            int hungry = report.Facts.OfType<WentHungry>().Select(one => one.Unit).Distinct().Count();
            return [.. report.Facts.Select(Of).OfType<Line>().Distinct(), .. hungry == 0 ? Array.Empty<Line>() : [Line.Of("report/went-hungry", ("many", Amount.Of(hungry)))]];

            static Line? Of(Fact fact) => fact switch
            {
                Converted { As: Standing.Merc } one => Line.Of("report/joined-us", ("who", new Somebody(one.Unit))),
                Converted one => Line.Of("report/is-a-thrall-now", ("who", new Somebody(one.Unit))),
                TreatmentUnpaid one => Line.Of("report/not-treated", ("who", new Somebody(one.Unit)), ("gold", one.Short)),
                LessonWaited one => Line.Of("report/lesson-waited", ("who", new Somebody(one.Lesson.Pupil))),
                Finds.UnitTiredOfWaiting one => Line.Of("report/tired-of-waiting", ("who", new Somebody(one.Unit))),
                _ => null,
            };
        }

        private BuildingHere Here(Key<BuildingKind> kind) => new(kind, reading.Standing(kind)!.Tier);

        private FaceView Face(Id<Unit> unit) => reading.Face(unit);

        private static Share Parts(Amount of, Amount whole) => whole <= Amount.Zero || of <= Amount.Zero ? Share.None : of >= whole ? Share.All : (of / whole).AsShare();

        private static int Weeks(Amount way, Amount each) => (int)((way.Hundredths + each.Hundredths - 1) / each.Hundredths);
    }
}
