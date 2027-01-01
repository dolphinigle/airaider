using System.Diagnostics;
using Godot;
using Misfits.Calendar;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.Paper;
using Misfits.Game.Paper.Year;
using Misfits.Game.People;
using Misfits.Game.Playback;
using Misfits.Views;

namespace Misfits.Game.Report;

/// <summary>The week's quest: its last fight, who went, and what it brought. A win isn't said, a loss is (point 2162).</summary>
internal sealed partial class QuestPart : ReportPart
{
    public const float High = 190;
    private const float PictureWide = 250, PictureHigh = 168, Face = 78, Prize = 84;
    private const int MostPrizes = 2;

    public QuestPart(KitTools kit, QuestOfReport quest, Key<Season> season) : base(kit)
    {
        ToldStory.OfQuest told = quest.Told;
        Put(new QuestPicture(kit, told, season) { StaysInside = true }, 3, 6, PictureWide, PictureHigh);
        if (!told.IsWon)
        {
            Tag lost = new(kit.Book.Say(Line.Of("paper/lost")), Colours.Bad, Colours.OnDark);
            Put(lost, 12, 14, lost.Size.X, lost.Size.Y);
        }
        float from = PictureWide + 24, room = ReportRight.Wide - from, near = quest.Squad.Count > 1 ? (room - quest.Squad.Count * Face) / (quest.Squad.Count - 1) : 0;
        foreach ((int i, FaceView who) in quest.Squad.AsEnumerable().Index())
        {
            bool isHurt = quest.Hurt.Contains(who.Unit);
            FaceFrame face = Put(new FaceFrame(kit, who, Face, isHurt), from + i * (Face + near), 14, Face, Face);
            if (quest.MostValuable == who.Unit) face.Wears(new(kit.Book.Say(Line.Of("report/mvp")), Colours.Picked, Colours.Ink), isAbove: true);
            if (isHurt) Put(new SignDisc(kit, Signs.Is + "hurt", Line.Of("people/hurt"), 36), face.Position.X + Face - 26, face.Position.Y + Face - 24, 36, 36);
        }
        Won(told, from, room);
    }

    private void Won(ToldStory.OfQuest told, float from, float room)
    {
        LootView[] prizes = [.. told.Loot.Where(loot => loot.Kind != LootKind.Gold).Take(MostPrizes)];
        string gold = Numbers.Rounded(told.Gold);
        float number = told.Gold > Amount.Zero ? Words.WidthOf(gold, TextSize.Heading, Weight.Heavy) : 0, coin = number > 0 ? 50 : 0, prize = Prize * LootTile.Whole.X / LootTile.Whole.Y;
        float wide = coin + number + prizes.Length * (prize + 12), left = from + Math.Max(0, (room - wide) / 2), y = 104;
        if (number > 0)
        {
            Sign(Signs.Numbers + "gold", null, left, y + 20, 44);
            Write(gold, TextSize.Heading, new(left + coin, y + 20, number, 44));
            left += coin + number + 12;
        }
        foreach (LootView loot in prizes)
        {
            LootTile tile = new(Kit, loot) { Stands = PrizeStands.Won, PivotOffset = Vector2.Zero, Scale = Vector2.One * (Prize / LootTile.Whole.Y), Position = new(left, y) };
            AddChild(tile);
            left += prize + 12;
        }
    }
}

/// <summary>A side quest that is done: this, for that much gold.</summary>
internal sealed partial class DonePart : ReportPart
{
    public const float Wide = 272, High = 68;
    private const float Face = 60, Thing = 48, Near = 7;

    public DonePart(KitTools kit, DoneForView done) : base(kit)
    {
        Size = new(Wide, High);
        float x = 3;
        switch (done)
        {
            case DoneForView.Goods goods:
                Sign("goods/" + goods.Good, goods.Name, x, (High - Thing) / 2, Thing);
                x = Number(goods.HowMuch, x + Thing + 4);
                break;
            case DoneForView.OfSomebody one:
                Put(new FaceFrame(kit, one.Who, Face), x, (High - Face) / 2, Face, Face);
                x += Face + Near;
                if (one.Skill is not { } skill) break;
                Sign(Signs.Of(skill), Line.Of($"units/skills/{skill}/name"), x, (High - Thing) / 2, Thing);
                x += Thing;
                break;
            case DoneForView.Relic relic:
                Sign("menus-and-layers/relics", relic.Name, x, (High - Thing) / 2, Thing);
                x += Thing;
                break;
            default: throw new UnreachableException($"Nobody says what {done} looks like.");
        }
        Put(new GivesArrow(), x + Near, High / 2 - 11, 26, 22);
        x += Near + 26 + Near;
        Sign(Signs.Numbers + "gold", null, x, (High - 42) / 2, 42);
        Number(done.Gold, x + 46);
    }

    private float Number(Amount much, float x)
    {
        string says = Numbers.Rounded(much);
        float wide = Math.Min(Words.WidthOf(says, TextSize.Strong, Weight.Heavy), Wide - x);
        Write(says, TextSize.Strong, new(x, 0, wide, High));
        return x + wide;
    }
}

/// <summary>A captive who can be sold, and for how much.</summary>
internal sealed partial class CaptivePart : ReportPart
{
    public const float Wide = 180, High = 88;
    private const float Face = 78, Coin = 36;

    public CaptivePart(KitTools kit, CaptiveForSale captive) : base(kit)
    {
        Size = new(Wide, High);
        Put(new FaceFrame(kit, captive.Who, Face), 3, 4, Face, Face);
        Sign(Signs.Numbers + "gold", Line.Of("people/price"), Face + 12, 8, Coin);
        Write(Numbers.Rounded(captive.Price), TextSize.Strong, new(Face + 12, 46, Wide - Face - 12, 34));
    }
}

/// <summary>A lesson: the pupil, the teacher small before them, what is learned, and how far it is (points 3386, 3443).</summary>
internal sealed partial class LessonPart : ReportPart
{
    public const float Wide = 134, High = 128;
    private const float Face = 80, Teacher = 42, Right = Face + 9, Side = 40, Foot = 94;

    public LessonPart(KitTools kit, LessonOfReport lesson) : base(kit)
    {
        Size = new(Wide, High);
        Put(new FaceFrame(kit, lesson.Pupil, Face), 5, 4, Face, Face);
        Put(new FaceFrame(kit, lesson.Teacher, Teacher), 0, Face - Teacher + 8, Teacher, Teacher);
        if (lesson.Skill is { } skill) Sign(Signs.Of(skill), Line.Of($"units/skills/{skill}/name"), Right, 2, Side);
        else Sign(Signs.Numbers + "obedience", Line.Of("people/obedience"), Right, 2, Side);
        if (lesson.IsFinished)
        {
            Put(new DoneSeal(), Right + 3, 48, Side - 6, Side - 6);
            string from = Numbers.Rounded(Amount.Of(lesson.From)), to = Numbers.Rounded(Amount.Of(lesson.To));
            Write(from, TextSize.Plain, new(0, Foot, 46, 30), HorizontalAlignment.Right);
            Put(new GivesArrow(), 54, Foot + 7, 20, 17);
            Write(to, TextSize.Plain, new(82, Foot, 46, 30), ink: Colours.Good);
            return;
        }
        Sign("time/weeks-left", Line.Of("report/weeks-of-lesson"), Right, 48, 30);
        Write(lesson.Weeks is { } weeks ? Numbers.Rounded(Amount.Of(weeks)) : "–", TextSize.Plain, new(Right + 28, 48, Wide - Right - 28, 30));
        Put(new Ruler(Colours.Picked) { Full = lesson.Gone }, 5, Foot + 4, Wide - 14, 24);
        if (lesson.Skill is not null) Write($"{lesson.From}/{lesson.To}", TextSize.Small, new(5, Foot + 4, Wide - 14, 24), HorizontalAlignment.Center);
    }

    private sealed partial class DoneSeal : Control
    {
        public override void _Draw()
        {
            Vector2 middle = Size / 2;
            DrawCircle(middle, middle.X, Colours.Ink, antialiased: true);
            DrawCircle(middle, middle.X - 2, Colours.Good, antialiased: true);
            DrawPolyline([Size * new Vector2(.26f, .52f), Size * new Vector2(.44f, .7f), Size * new Vector2(.76f, .32f)], Colours.OnDark, 5, true);
        }
    }
}

/// <summary>A good that will soon be gone: in how many weeks, how much of its use is made, where, and by whom.</summary>
internal sealed partial class ShortPart : ReportPart
{
    public const float High = 90;
    private const float Thing = 76, Glass = 40, Face = 62, RoomWide = 92, RoomHigh = 64;
    private const int Urgent = 3, MostWorkers = 2;

    public ShortPart(KitTools kit, RunsOutView good, Key<Season> season) : base(kit)
    {
        Size = new(ReportRight.Wide, High);
        bool isUrgent = good.Weeks < Urgent;
        Put(new GoodTile(kit, good, isUrgent ? Colours.Bad : Colours.Gilt), 3, (High - Thing) / 2, Thing, Thing);
        float x = Thing + 14;
        Sign("time/weeks-left", Line.Of("report/weeks-to-none"), x, (High - Glass) / 2, Glass);
        Write(Numbers.Rounded(Amount.Of(good.Weeks)), TextSize.Heading, new(x + Glass, 0, 44, High), ink: isUrgent ? Colours.Bad : Colours.Ink);
        x += Glass + 50;
        Put(new Ruler(Colours.Good) { Full = PartOf(good.Made, good.Used) }, x, 20, 130, 22);
        Write($"{Numbers.Rounded(good.Made)} / {Numbers.Rounded(good.Used)}", TextSize.Plain, new(x, 46, 130, 30), HorizontalAlignment.Center);
        x += 146;
        if (good.Maker is not { } maker) return;
        Put(new RoomTile(kit, maker, season), x, (High - RoomHigh) / 2, RoomWide, RoomHigh);
        x += RoomWide + 14;
        foreach (FaceView worker in good.Workers.Take(MostWorkers))
        {
            Put(new FaceFrame(kit, worker, Face), x, (High - Face) / 2, Face, Face);
            x += Face + 8;
        }
    }

    private sealed partial class GoodTile : Control
    {
        private readonly StyleBoxFlat _paper;

        public GoodTile(KitTools kit, RunsOutView good, Color edge)
        {
            MouseFilter = MouseFilterEnum.Ignore;
            _paper = new() { BgColor = Colours.Card, BorderColor = edge, AntiAliasing = true };
            _paper.SetBorderWidthAll(4);
            _paper.SetCornerRadiusAll(9);
            AddChild(new Icon(kit, "goods/" + good.Good, good.Name) { CustomMinimumSize = Vector2.Zero, Position = new(9, 9), Size = new(Thing - 18, Thing - 18) });
        }

        public override void _Draw() => DrawStyleBox(_paper, new(Vector2.Zero, Size));
    }
}
