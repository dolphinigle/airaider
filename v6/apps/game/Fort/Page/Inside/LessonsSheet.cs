using Godot;
using Misfits.Core;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Inside;

/// <summary>
/// The sheet of a building where lessons are given (points 3713, 3716): who is learning now, and how much faster it goes here. Nothing is chosen or stopped on it:
/// whatever is pressed opens the teaching screen.
/// </summary>
internal sealed partial class LessonsSheet : InsideSheet
{
    private const float PlaceHigh = 286, ButtonHigh = 96, Gap = 14;
    private readonly KitTools _kit;
    private readonly Playing _playing;
    private InsideView? _view;

    public LessonsSheet(KitTools kit, Playing playing)
    {
        (_kit, _playing, MouseFilter) = (kit, playing, MouseFilterEnum.Ignore);
        Resized += () => { if (_view is { } view) Lay(view); };
    }

    public override void Show(InsideView view)
    {
        if (_view == view) return;
        _view = view;
        Lay(view);
    }

    private void Lay(InsideView view)
    {
        if (Size.X <= 0 || view.Lessons is not { } lessons) return;
        foreach (Node old in GetChildren()) old.QueueFree();
        float y = 0;
        if (view.Toggles is not null)
        {
            Control toggles = new() { MouseFilter = MouseFilterEnum.Ignore };
            Put(toggles, TilesPlan.TogglesHigh);
            ToggleRow.Fill(_kit, toggles, view, does => _playing.Does(does));
        }
        HBoxContainer faster = new() { MouseFilter = MouseFilterEnum.Ignore };
        faster.AddThemeConstantOverride("separation", 12);
        faster.AddChild(new Icon(_kit, Signs.Numbers + "effectiveness", Line.Of("fort-page/inside/faster")) { CustomMinimumSize = new(52, 52) });
        faster.AddChild(new Words(Numbers.Percent(lessons.Faster), TextSize.Title, Weight.Heavy));
        Put(faster, TilesPlan.SumHigh);

        float each = Math.Min(PlaceHigh, (Size.Y - y - ButtonHigh) / lessons.Places.Count - Gap);
        foreach (LessonView? lesson in lessons.Places) Put(new LessonPlace(_kit, lesson, () => _playing.Teaches(lesson is null ? null : new(lesson.Pupil.Unit, null))), each);
        bool isFull = lessons.Places.All(lesson => lesson is not null);
        Put(new WordButton(_kit, isFull ? Line.Of("fort-page/inside/all-lessons") : Line.Of("fort-page/inside/give-a-lesson"), () => _playing.Teaches(null), Deed.Main, ButtonSize.Large, icon: Signs.Is + "teaching"), ButtonHigh);

        void Put(Control part, float high)
        {
            part.CustomMinimumSize = new(0, part is WordButton ? high : 0);
            AddChild(part);
            Lie(part, new(0, y, Size.X, high));
            y += high + Gap;
        }
    }
}

/// <summary>A place for a lesson in its building: the pupil large, what they learn, from whom, and how long it still takes.</summary>
internal sealed partial class LessonPlace : Pressable
{
    private const float Edge = 16, BarHigh = 30, WeeksWide = 216, Small = 58;
    private readonly LessonView? _lesson;

    public LessonPlace(KitTools kit, LessonView? lesson, Action does) : base(kit, does)
    {
        _lesson = lesson;
        if (lesson?.WhyWaits is { } waits) Tip = new(waits);
        Resized += Lay;
    }

    public override void _Ready() => Lay();

    public override void _Draw()
    {
        Rect2 all = new(Vector2.Zero, Size);
        bool isUnder = State is PressState.Under or PressState.Pressed;
        if (_lesson is null)
        {
            if (isUnder) DrawRect(all, Colours.Under.Ground);
            Dashed.Draw(this, all.Grow(-2), Colours.Low, 2.5f);
        }
        else
        {
            StyleBoxFlat look = Sheet.LookOf(SheetKind.Card, null);
            if (isUnder) look.BgColor = Colours.Under.Ground;
            DrawStyleBox(look, all);
        }
        DrawFocus(all.Grow(-6));
    }

    private void Lay()
    {
        if (Size.X <= 0) return;
        foreach (Node old in GetChildren()) old.QueueFree();
        if (_lesson is not { } lesson)
        {
            Put(new Words(Kit, Line.Of("fort-page/inside/free-lesson"), TextSize.Heading, Weight.Heavy) { Align = HorizontalAlignment.Center, Ink = Colours.Low }, new(Vector2.Zero, Size));
            return;
        }
        float face = Size.Y - 3 * Edge - BarHigh, left = face + 2 * Edge, wide = Size.X - left - Edge, row = face / 3;
        Put(new PictureBox(Kit, $"people/{lesson.Pupil.Look}/face-1", fills: true), new(Edge, Edge, face, face));
        Put(new Words(lesson.Pupil.Name, TextSize.Heading, Weight.Heavy) { GivesWay = true }, new(left, Edge, wide, row));
        LayFor(lesson.For, new(left, Edge + row, wide, row));
        Put(new PictureBox(Kit, $"people/{lesson.Teacher.Look}/face-1", fills: true), new(left, Edge + 2 * row + (row - Small) / 2, Small, Small));
        Put(new Words(Kit, Line.Of("fort-page/inside/taught-by", ("who", new Somebody(lesson.Teacher.Unit))), TextSize.Strong, Weight.Bold) { GivesWay = true }, new(left + Small + 12, Edge + 2 * row, wide - Small - 12, row));

        float foot = Size.Y - Edge - BarHigh, bar = Size.X - 2 * Edge - WeeksWide - 14;
        Put(new Ruler(lesson.WhyWaits is null ? Colours.Good : Colours.Faint) { Full = lesson.Gone }, new(Edge, foot, bar, BarHigh));
        Put(Icon.OfPicture(Kit, "icons/time/weeks-left", null, default), new(Edge + bar + 14, foot - 2, 34, 34));
        Line weeks = lesson.Weeks switch { null when lesson.WhyWaits is null => Line.Of("fort-page/inside/takes-longer"), null => Line.Of("fort-page/inside/gets-nowhere"), 1 => Line.Of("fort-page/inside/one-week-left"), int many => Line.Of("fort-page/inside/weeks-left", ("weeks", Amount.Of(many))) };
        Put(new Words(Kit, weeks, TextSize.Strong, Weight.Bold) { GivesWay = true, Ink = lesson.WhyWaits is null ? Colours.Ink : Colours.Bad }, new(Edge + bar + 52, foot - 4, WeeksWide - 38, BarHigh + 8));
    }

    private void LayFor(LessonFor what, Rect2 row)
    {
        const int Letters = (int)TextSize.Strong;
        const float Arrow = 18, Number = 44;
        (string sign, Line says) = what switch
        {
            LessonFor.ALevel level => (Signs.Of(level.Skill.Key), level.Skill.Name),
            LessonFor.Becoming { As: Units.Standing.Merc } => ("buttons/win-over", Line.Of("fort-page/inside/becomes-a-merc")),
            _ => ("buttons/make-a-thrall", Line.Of("fort-page/inside/becomes-a-thrall")),
        };
        Put(new Icon(Kit, sign, null), new(row.Position.X, row.Position.Y + (row.Size.Y - Small) / 2, Small, Small));
        Printing print = new();
        Put(print, new(Vector2.Zero, Size));
        float at = row.Position.X + Small + 12, left = row.End.X - at - (what is LessonFor.ALevel ? 2 * Number + Arrow + 18 : 0);
        at += print.Text(Kit.Book.Say(says), new(at, row.Position.Y, left, row.Size.Y), Letters, Colours.Ink) + 10;
        if (what is not LessonFor.ALevel { From: var from, To: var to }) return;
        at += print.Text($"{from}", new(at, row.Position.Y, Number, row.Size.Y), Letters, Colours.Ink) + 4;
        print.Arrow(new(at, row.Position.Y + (row.Size.Y - Arrow) / 2, Arrow, Arrow), Colours.High);
        print.Text($"{to}", new(at + Arrow + 4, row.Position.Y, Number, row.Size.Y), Letters, Colours.High);
    }

    private void Put(Control part, Rect2 where)
    {
        (part.CustomMinimumSize, part.MouseFilter) = (Vector2.Zero, MouseFilterEnum.Ignore);
        AddChild(part);
        (part.Position, part.Size) = (where.Position, where.Size);
    }
}
