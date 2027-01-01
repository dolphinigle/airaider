using Godot;
using Misfits.Core;
using Misfits.Game.Fort.Page;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.Screens;
using Misfits.Training;
using Misfits.Views;
using Misfits.Week;

namespace Misfits.Game.People.Teaching;

/// <summary>
/// The one screen for lessons in both buildings (concept-art.md, "The teaching screen"): everybody with what a lesson could bring them, the places along the
/// foot, and at the right the lesson itself. On opening the best one is there already, so that one press begins it.
/// </summary>
internal sealed partial class TeachingPage : Control, IOpenPage
{
    private const float Edge = 24, Above = 6;
    /// <summary>The opening order: whom a lesson brings most.</summary>
    public static readonly PeopleListState AtFirst = new(new([], new(SortKind.Gain)), IsCards: false);

    private readonly Playing _playing;
    private readonly TopBar _bar;
    private readonly PeopleList _list;
    private readonly Schools _schools;
    private readonly LessonSheet _sheet;
    private readonly SignButton _close;
    private TeachingView? _shown;
    private LessonAsked? _asked;

    /// <param name="left">How the list was left the last time.</param>
    /// <param name="leaves">Keeps how it is now.</param>
    /// <param name="asked">The lesson it opens with. None: the best.</param>
    public TeachingPage(KitTools kit, Playing playing, PeopleListState left, Action<PeopleListState> leaves, LessonAsked? asked, Action<Goes> goes, Action closes)
    {
        (_playing, _asked) = (playing, asked);
        _bar = new(kit, goes);
        _close = new(kit, "cross", Line.Of("kit/close"), closes);
        _sheet = new(kit, Ask, command => _playing.Does(command));
        _schools = new(kit, lesson => Ask(new(lesson.Pupil.Unit, null)), Fill);
        _list = new(kit, Picking.OfPupils, left, state =>
        {
            leaves(state);
            if (_list!.Picked is { } picked && picked.Unit != _asked?.Pupil) Ask(new(picked.Unit, null));
        }, () => new TeachingRow(kit, (person, wish) => Ask(new(person.Unit, wish)), () => _asked?.For))
        {
            KeepsPicked = true,
        };
    }

    internal PeopleList List => _list;

    public override void _Ready()
    {
        foreach (Control part in new Control[] { _list, _schools, _sheet, _close, _bar }) AddChild(part);
        Resized += Lay;
        Lay();
        // Whoever it was opened for may stand far down.
        Callable.From(_list.Reveal).CallDeferred();
    }

    public override void _Draw() => DrawRect(new(Vector2.Zero, Size), Colours.Paper);

    public void Show(FortPageView fort, Forecast? coming)
    {
        _bar.Show(fort.Bar);
        if (_playing.Game() is not { } game) return;
        TeachingView view = game.TeachingView();
        if (view != _shown) _list.Show(view.People);
        _shown = view;
        // Whoever was asked about may have left, and what was asked for may be what runs now.
        if (_asked is not null && view.People.All(person => person.Unit != _asked.Pupil)) _asked = null;
        else if (_asked is not null && game.LessonOf(_asked.Pupil)?.Pupil == _asked.Pupil) _asked = new(_asked.Pupil, null);
        if (_asked is null && _list.Picked is { } first) _asked = new(first.Unit, null);
        ShowLesson(game);
    }

    public bool StepBack() => false;

    internal void Ask(LessonAsked asked)
    {
        _asked = asked;
        if (_playing.Game() is { } game) ShowLesson(game);
        Callable.From(_list.Reveal).CallDeferred();
    }

    private void ShowLesson(Reading game)
    {
        if (_shown is null) return;
        if (_asked is { For: null }) _asked = _asked with { For = game.FirstWish(_asked.Pupil) };
        LessonCardView? card = _asked is null ? null : game.LessonCard(_asked);
        _sheet.Visible = card is not null;
        _schools.Show(_shown.Schools, card?.Running?.Lesson);
        if (card is null) return;
        _sheet.Show(card, _asked!);
        if (_shown.People.FirstOrDefault(person => person.Unit == _asked!.Pupil) is { } pupil) _list.Pick(pupil);
        _list.Again();
    }

    /// <summary>The best lesson that could be given there.</summary>
    private void Fill(SchoolView school)
    {
        if (_shown!.People.By(new([], new(SortKind.Gain))).FirstOrDefault(person => person.Standing == school.Whom && person.Learns is { Best: not null }) is { } best) Ask(new(best.Unit, null));
    }

    private void Lay()
    {
        if (Size.X <= 0) return;
        float side = _close.CustomMinimumSize.X, sheet = Size.X - LargePaper.Wide, wide = sheet - 2 * Edge, foot = Size.Y - Schools.High - Above;
        Lie(_bar, new(0, 0, Size.X, TopBar.High));
        Lie(_sheet, new(sheet, TopBar.High, LargePaper.Wide, Size.Y - TopBar.High));
        Lie(_list, new(Edge, TopBar.High + Above, wide, foot - TopBar.High - 2 * Above));
        Lie(_schools, new(Edge, foot, wide, Schools.High));
        Lie(_close, new(Size.X - side - 16, TopBar.High + 14, side, side));
    }

    private static void Lie(Control part, Rect2 place) => (part.Position, part.Size) = (place.Position, place.Size);
}
