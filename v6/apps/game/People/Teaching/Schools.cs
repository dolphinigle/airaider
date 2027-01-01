using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Training;
using Misfits.Views;

namespace Misfits.Game.People.Teaching;

/// <summary>The two buildings along the foot of the teaching screen, each with its places: the lessons that run, and the free ones.</summary>
internal sealed partial class Schools : Control
{
    public const float High = 142;
    private const float Head = 40, Apart = 18, Gap = 9;
    private readonly KitTools _kit;
    private readonly Action<LessonView> _opens;
    private readonly Action<SchoolView> _fills;
    private readonly List<(Control Part, int School, int Place)> _parts = [];
    private readonly List<PlaceCard> _cards = [];
    private Seq<SchoolView> _schools = [];

    /// <param name="opens">A lesson was pressed.</param>
    /// <param name="fills">A free place of this one was.</param>
    public Schools(KitTools kit, Action<LessonView> opens, Action<SchoolView> fills)
    {
        (_kit, _opens, _fills, MouseFilter) = (kit, opens, fills, MouseFilterEnum.Ignore);
        Resized += Place;
    }

    public void Show(Seq<SchoolView> schools, Id<Lesson>? open)
    {
        if (schools != _schools) Make(schools);
        foreach (PlaceCard card in _cards) card.IsOpen = card.Lesson is { } lesson && lesson.Lesson == open;
    }

    private void Make(Seq<SchoolView> schools)
    {
        _schools = schools;
        foreach ((Control part, _, _) in _parts) part.QueueFree();
        _parts.Clear();
        _cards.Clear();
        for (int i = 0; i < schools.Count; i++)
        {
            SchoolView school = schools[i];
            HBoxContainer head = new() { MouseFilter = MouseFilterEnum.Ignore };
            head.AddThemeConstantOverride("separation", 8);
            head.AddChild(new Icon(_kit, Signs.Of(school.Building), null));
            head.AddChild(new Words(_kit, school.Name, TextSize.Strong, Weight.Bold));
            Add(head, i, -1);
            for (int place = 0; place < school.Places.Count; place++)
            {
                LessonView? lesson = school.Places[place];
                PlaceCard card = new(_kit, lesson, school.IsBuilt, () => { if (lesson is null) _fills(school); else _opens(lesson); });
                _cards.Add(card);
                Add(card, i, place);
            }
        }
        Place();
    }

    private void Add(Control part, int school, int place)
    {
        _parts.Add((part, school, place));
        AddChild(part);
    }

    private void Place()
    {
        if (Size.X <= 0 || _schools.Count == 0) return;
        float each = (Size.X - (_schools.Count - 1) * Apart) / _schools.Count;
        foreach ((Control part, int school, int place) in _parts)
        {
            float left = school * (each + Apart);
            if (place < 0)
            {
                (part.Position, part.Size) = (new(left, 0), new(each, Head));
                continue;
            }
            int places = _schools[school].Places.Count;
            float wide = (each - (places - 1) * Gap) / places;
            (part.Position, part.Size) = (new(left + place * (wide + Gap), Head), new(wide, High - Head - 8));
        }
    }
}

/// <summary>One place in a building where lessons are given: who learns what from whom and how long yet, or that it is free.</summary>
internal sealed partial class PlaceCard : Pressable
{
    private readonly bool _isBuilt;
    private readonly Printing _print = new();
    private readonly List<PictureBox> _pictures = [];

    public PlaceCard(KitTools kit, LessonView? lesson, bool isBuilt, Action does) : base(kit, does)
    {
        (Lesson, _isBuilt) = (lesson, isBuilt);
        if (lesson is null)
        {
            Words says = new(kit, isBuilt ? Line.Of("teaching/free") : Line.Of("teaching/not-built"), TextSize.Strong, Weight.Bold) { Align = HorizontalAlignment.Center, GivesWay = true, Ink = isBuilt ? Colours.Ink : Colours.Faint };
            says.SetAnchorsPreset(LayoutPreset.FullRect);
            AddChild(says);
            if (!isBuilt) WhyNot = [Line.Of("fort/not-built")];
            return;
        }
        if (lesson.WhyWaits is { } waits) Tip = new(waits);
        Picture($"people/{lesson.Pupil.Look}/face-1", fills: true);
        Picture($"people/{lesson.Teacher.Look}/face-1", fills: true);
        Picture("icons/" + (lesson.For switch { LessonFor.ALevel level => Signs.Of(level.Skill.Key), LessonFor.Becoming { As: Units.Standing.Merc } => "buttons/win-over", _ => "buttons/make-a-thrall" }), fills: false);
        Picture("icons/time/weeks-left", fills: false);
        AddChild(_print);
        Resized += Lay;
    }

    public LessonView? Lesson { get; }

    /// <summary>It is the one beside the list.</summary>
    public bool IsOpen { get; set { if (field != value) { field = value; QueueRedraw(); } } }

    public override void _Ready()
    {
        if (Lesson is not null) Lay();
    }

    public override void _Draw()
    {
        Rect2 all = new(Vector2.Zero, Size);
        if (Lesson is null)
        {
            if (State is PressState.Under or PressState.Pressed) DrawRect(all, Colours.Under.Ground);
            Dashed.Draw(this, all.Grow(-1), _isBuilt ? Colours.Low : Colours.Faint, 2);
        }
        else
        {
            StyleBoxFlat look = Sheet.LookOf(SheetKind.Card, IsOpen ? Colours.Ink : null);
            look.BgColor = IsOpen ? Colours.PickedCard : State == PressState.Under ? Colours.Under.Ground : Colours.Card;
            if (IsOpen) look.SetBorderWidthAll(4);
            DrawStyleBox(look, all);
        }
        DrawFocus(all.Grow(-5));
    }

    private void Lay()
    {
        if (Size.X <= 0) return;
        const float Edge = 8, Weeks = 32, Teacher = 44, Sign = 28, Row = 30;
        LessonView lesson = Lesson!;
        float face = Math.Min(Size.Y - 2 * Edge, Size.X * .24f), left = face + 2 * Edge, end = Size.X - Edge, teacher = end - Weeks - Teacher - 4, wide = teacher - left - 6;
        Lie(0, new(Edge, (Size.Y - face) / 2, face, face));
        Lie(1, new(teacher, (Size.Y - Teacher) / 2, Teacher, Teacher));
        Lie(2, new(left, Edge + Row, Sign, Sign));
        // The weeks stand under their hourglass.
        Lie(3, new(end - Weeks, Size.Y / 2 - Weeks, Weeks, Weeks));
        _print.Clear();
        _print.Text(lesson.Pupil.Name, new(left, Edge - 2, wide, Row), 21, Colours.Ink);
        Rect2 what = new(left + Sign + 6, Edge + Row, wide - Sign - 6, Sign);
        if (lesson.For is LessonFor.ALevel level)
        {
            const float Arrow = 12;
            float at = what.Position.X + _print.Text($"{level.From}", what, 21, Colours.Ink) + 4;
            _print.Arrow(new(at, what.Position.Y + (Sign - Arrow) / 2, Arrow, Arrow), Colours.High);
            _print.Text($"{level.To}", new(at + Arrow + 4, what.Position.Y, 50, Sign), 21, Colours.High);
        }
        else _print.Text(Kit.Book.Say(lesson.For is LessonFor.Becoming { As: Units.Standing.Merc } ? Line.Of("teaching/win-over") : Line.Of("teaching/make-a-thrall")), what, 19, Colours.Ink, Weight.Bold);
        _print.Ruler(new(left, Size.Y - Edge - 12, wide, 12), lesson.Gone, lesson.WhyWaits is null ? Colours.Rarity(5) : Colours.Faint);
        _print.Text(lesson.Weeks is { } weeks ? $"{weeks}" : Kit.Book.Say(lesson.WhyWaits is null ? Line.Of("teaching/over") : Line.Of("teaching/never")), new(end - Weeks, Size.Y / 2, Weeks, Row), 23, lesson.WhyWaits is null ? Colours.Ink : Colours.Bad, align: HorizontalAlignment.Center);
        QueueRedraw();
    }

    private void Lie(int picture, Rect2 place) => (_pictures[picture].Position, _pictures[picture].Size) = (place.Position, place.Size);

    private void Picture(string key, bool fills)
    {
        PictureBox picture = new(Kit, key, fills);
        _pictures.Add(picture);
        AddChild(picture);
    }
}
