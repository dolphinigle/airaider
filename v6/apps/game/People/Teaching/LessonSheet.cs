using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Training;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.People.Teaching;

/// <summary>
/// One lesson at the right of the teaching screen: the pupil, what it is for, who could teach it, what it costs, and the button that begins it. A running one
/// is changed here, or stopped.
/// </summary>
internal sealed partial class LessonSheet : LargePaper
{
    private const float High = 64, Digits = 66, Button = 44, Arrow = 24, Apart = 8;
    private const float ForSkill = 372, ForCaptive = 300, ButtonHigh = 62, CostHigh = 50, Gap = 10, Below = 18, Inside = 18;
    private readonly Action<LessonAsked> _asks;
    private readonly Action<Command> _does;
    private readonly SignButton _less, _more;
    private readonly RecoveryBlock _recovery;
    private readonly ScrollList _teachers;
    private readonly List<Toggle> _ways = [];
    private readonly List<WordButton> _buttons = [];
    private LessonCardView? _card;
    private LessonAsked? _asked;

    /// <param name="asks">Another teacher, another level, the other thing a captive can become.</param>
    public LessonSheet(KitTools kit, Action<LessonAsked> asks, Action<Command> does) : base(kit)
    {
        (_asks, _does) = (asks, does);
        _less = new(kit, "minus", Line.Of("teaching/less"), () => Aims(_card!.Goal!.Goal - 1), 44);
        _more = new(kit, "plus", Line.Of("teaching/more"), () => Aims(_card!.Goal!.Goal + 1), 44);
        _recovery = new(kit);
        _teachers = new(kit, TeacherRow.High, () => new TeacherRow(kit, Teaches), Fill, Line.Of("teaching/nobody")) { Gap = 4 };
        foreach (Control part in new Control[] { _less, _more, _recovery, _teachers }) AddChild(part);
    }

    /// <param name="asked">What the player asked for to see it.</param>
    public void Show(LessonCardView card, LessonAsked asked)
    {
        _asked = asked;
        if (card == _card) return;
        _card = card;
        MakeWays();
        MakeButtons();
        // The same pupil may have another lesson.
        Show(card.Pupil, SortBy.Level, isPicked: false, isOther: true);
        _teachers.Show(card.Teachers.Count);
    }

    protected override void Lay(PersonView person)
    {
        LessonCardView card = _card!;
        bool isSkill = card.Goal is not null;
        Head(person, new(Broad, 0, Size.X - Broad, Math.Min(isSkill ? ForSkill : ForCaptive, Size.Y * .36f)), hasPlace: true);
        float x = Broad + Inside, wide = Size.X - Broad - 2 * Inside, y = Math.Min(isSkill ? ForSkill : ForCaptive, Size.Y * .36f) + Gap;
        (_less.Visible, _more.Visible, _recovery.Visible) = (isSkill, isSkill, card.Recovery is not null);
        y = isSkill ? LayGoal(card.Goal!, person, x, y, wide) : LayBecoming(person, x, y, wide);

        Under.Text(Say(Line.Of("teaching/teacher")), new(x, y, 200, 30), 22, Colours.Ink, Weight.Bold);
        if (card.Teachers.Count > 0) Under.Text(Say(isSkill ? Line.Of("teaching/can-teach", ("many", Amount.Of(card.Teachers.Count))) : Line.Of("teaching/weeks-to-recover")), new(x + 200, y, wide - 200, 30), 18, Colours.Ink, Weight.Plain, HorizontalAlignment.Right);
        y += 34;
        float foot = Size.Y - Below - ButtonHigh - CostHigh;
        (_teachers.Position, _teachers.Size) = (new(x, y), new(wide, Math.Max(0, foot - y)));
        LayCost(card, x, foot, wide);
        LayButtons(x, Size.Y - Below - ButtonHigh, wide);
    }

    /// <summary>Doctor 6, and between minus and plus the level it is to come to.</summary>
    private float LayGoal(LessonGoalView goal, PersonView person, float x, float y, float wide)
    {
        string name = Say(goal.Skill.Name);
        float called = Math.Min(WidthAt(name, 28, Weight.Bold), 170), whole = High + Apart + called + 14 + Digits + Arrow + 2 * Button + Digits + 3 * Apart, at = x + Math.Max(0, (wide - whole) / 2);
        Sign(Signs.Of(goal.Skill.Key), null, new(at, y, High, High));
        at += High + Apart;
        Under.Text(name, new(at, y, called + 1, High), 28, Colours.Ink, Weight.Bold);
        at += called + 14;
        Under.Text($"{goal.Own}", new(at, y, Digits, High), 46, Colours.Ink, align: HorizontalAlignment.Center);
        at += Digits;
        (_less.Visible, _more.Visible) = (goal.Most > goal.Own, goal.Most > goal.Own);
        if (goal.Most > goal.Own) LayAim(goal, at, y);
        return LayAllowed(goal, person, x, y + High, wide);
    }

    /// <summary>To which level, between minus and plus.</summary>
    private void LayAim(LessonGoalView goal, float at, float y)
    {
        Under.Arrow(new(at, y + (High - Arrow) / 2, Arrow, Arrow), Colours.High);
        at += Arrow + Apart;
        (_less.Position, _less.Size) = (new(at, y + (High - Button) / 2), new(Button, Button));
        at += Button + Apart;
        Under.Text($"{goal.Goal}", new(at, y, Digits, High), 46, goal.Goal > goal.Own ? Colours.High : Colours.Ink, align: HorizontalAlignment.Center);
        at += Digits + Apart;
        (_more.Position, _more.Size) = (new(at, y + (High - Button) / 2), new(Button, Button));
        _less.WhyNot = goal.CanBeLess ? [] : [Line.Of("teaching/least")];
        _more.WhyNot = goal.CanBeMore ? [] : [Line.Of("teaching/most", ("level", Amount.Of(goal.Most)))];
    }

    /// <summary>How far Morale or Terror lets them go at all.</summary>
    /// <returns>Where it ends.</returns>
    private float LayAllowed(LessonGoalView goal, PersonView person, float x, float y, float wide)
    {
        if (goal.Carried is not { } carried) return y + 8;
        bool isMerc = person.Standing == Units.Standing.Merc;
        string allows = Say(Line.Of("teaching/allows", ("what", isMerc ? Line.Of("people/morale") : Line.Of("people/terror")), ("level", Amount.Of(carried))));
        float says = WidthAt(allows, 18, Weight.Plain), from = x + (wide - says - 30) / 2;
        SpiritsSign(person, new(from, y + 3, 24, 24));
        Under.Text(allows, new(from + 30, y, says + 1, 30), 18, Colours.Ink, Weight.Plain);
        return y + 36;
    }

    /// <summary>A thrall or a merc, and what it costs them.</summary>
    private float LayBecoming(PersonView person, float x, float y, float wide)
    {
        for (int i = 0; i < _ways.Count; i++) (_ways[i].Position, _ways[i].Size) = (new(x + i * (wide + Gap) / 2, y), new((wide - Gap) / 2, _ways[i].CustomMinimumSize.Y));
        y += _ways[0].CustomMinimumSize.Y + Gap;
        if (_card!.Recovery is not { } recovery) return y;
        _recovery.Position = new(x, y);
        return y + _recovery.Show(recovery, person.Gender, wide) + 4;
    }

    /// <summary>How long it takes, and whose work is left undone.</summary>
    private void LayCost(LessonCardView card, float x, float y, float wide)
    {
        if (card.Teacher is null || card.WhyNot is not null) return;
        const float Side = 38;
        Sign("time/weeks-left", null, new(x, y + 5, Side, Side));
        string takes = Say(card.Weeks is { } weeks ? RecoveryBlock.WeeksOf(weeks) : Line.Of("teaching/never-done"));
        float at = x + Side + 4;
        at += Under.Text(takes, new(at, y, 180, CostHigh), 26, Colours.Ink) + 14;
        List<(string Sign, string Says)> costs = [.. card.LeftWork.Select(one => (Signs.Of(one.Building), one.Who.Name))];
        if (costs.Count > 0) at += Under.Text(Say(Line.Of("teaching/away")), new(at, y, 130, CostHigh), 17, Colours.Ink, Weight.Plain) + 8;
        if (card.For is LessonWish.Become become)
            costs.Add(become.As == Units.Standing.Merc ? (Signs.Numbers + "beds", Say(Line.Of("teaching/takes-a-bed"))) : (Signs.Of(new Key<Misfits.Fort.BuildingKind>("prison")), Say(Line.Of("teaching/takes-a-cell"))));
        foreach ((string sign, string says) in costs)
        {
            float room = Math.Max(0, x + wide - at - 32);
            Sign(sign, null, new(at, y + 10, 28, 28));
            at += 32 + Under.Text(says, new(at + 32, y, room, CostHigh), 17, Colours.Ink, Weight.Bold) + 10;
        }
    }

    private void LayButtons(float x, float y, float wide)
    {
        float each = (wide - (_buttons.Count - 1) * Gap) / Math.Max(1, _buttons.Count);
        for (int i = 0; i < _buttons.Count; i++) (_buttons[i].Position, _buttons[i].Size) = (new(x + i * (each + Gap), y), new(each, ButtonHigh));
    }

    private void MakeWays()
    {
        foreach (Toggle old in _ways) old.QueueFree();
        _ways.Clear();
        if (_card!.For is not LessonWish.Become now) return;
        foreach ((Units.Standing becomes, string sign, Line says) in new[] { (Units.Standing.Thrall, "buttons/make-a-thrall", Line.Of("teaching/make-a-thrall")), (Units.Standing.Merc, "buttons/win-over", Line.Of("teaching/win-over")) })
        {
            Toggle way = new(Kit, sign, says, () => _asks(new(_card.Pupil.Unit, new LessonWish.Become(becomes)))) { HasName = true, HasEdge = true, IsOn = now.As == becomes };
            _ways.Add(way);
            AddChild(way);
        }
    }

    private void MakeButtons()
    {
        foreach (WordButton old in _buttons) old.QueueFree();
        _buttons.Clear();
        LessonCardView card = _card!;
        if (card.Running is { } runs) _buttons.Add(new(Kit, Line.Of("teaching/stop"), () => _does(new StopLesson(runs.Lesson)), Deed.Loss));
        else if (card.Instead.Count > 0) _buttons.AddRange(card.Instead.Select(one => new WordButton(Kit, Line.Of("teaching/instead-of", ("who", new Somebody(one.Lesson.Pupil.Unit))), () => _does(one.Does), Deed.Main, icon: $"people/{one.Lesson.Pupil.Look}/face-1")));
        else _buttons.Add(new(Kit, card.WhyNot ?? Line.Of("teaching/start"), () => _does(card.Start!), Deed.Main) { WhyNot = card.WhyNot is { } why ? [why] : [] });
        // Two beside each other share the width, however long the names are.
        foreach (WordButton button in _buttons)
        {
            button.CustomMinimumSize = new(0, ButtonHigh);
            AddChild(button);
        }
    }

    private void Fill(Control row, int at) => ((TeacherRow)row).Show(_card!.Teachers[at], _card.With.Key, _card.Teachers[at] == _card.Teacher);

    // A lesson that runs is changed at once; one that doesn't yet is only thought of.
    private void Aims(int level)
    {
        if (_card!.Running is { } runs) _does(new ChangeTarget(runs.Lesson, level));
        else _asks(_asked! with { For = new LessonWish.Learn(_card.With.Key, level) });
    }

    private void Teaches(PersonView teacher)
    {
        if (teacher.Unit == _card!.Teacher?.Who.Unit) return;
        if (_card.Running is { } runs) _does(new ChangeTeacher(runs.Lesson, teacher.Unit));
        else _asks(_asked! with { Teacher = teacher.Unit });
    }
}
