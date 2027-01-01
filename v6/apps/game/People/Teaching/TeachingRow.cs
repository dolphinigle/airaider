using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Views;

namespace Misfits.Game.People.Teaching;

/// <summary>
/// A row of the teaching screen: each skill with how far a lesson could take it now, 8 to 11, and Morale or Terror; of a captive the two things they can become
/// (point 4119). A press on a skill asks for that lesson, anywhere else on the row for the best.
/// </summary>
internal sealed partial class TeachingRow : ListRow
{
    private const float TileWide = 74, NarrowTile = 56, DeedWide = 77, Gap = 4, Own = 72;
    private readonly Action<PersonView, LessonWish?> _asks;
    private readonly Func<LessonWish?> _asked;
    private readonly List<(Rect2 Where, LessonWish Wish)> _wishes = [];
    private Vector2? _at;

    /// <param name="asks">None: whatever is best for them.</param>
    /// <param name="asked">What the lesson beside the list is for, which is marked on the row of whoever is picked.</param>
    public TeachingRow(KitTools kit, Action<PersonView, LessonWish?> asks, Func<LessonWish?> asked) : base(kit, _ => { }) => (_asks, _asked) = (asks, asked);

    public override void _GuiInput(InputEvent happened)
    {
        // Pressed by keys it is the whole row.
        _at = (happened as InputEventMouse)?.Position;
        base._GuiInput(happened);
    }

    protected override void Act()
    {
        LessonWish? wish = _at is { } at ? _wishes.FirstOrDefault(one => one.Where.HasPoint(at)).Wish : null;
        _asks(Person!, wish);
    }

    protected override void LayOwn(PersonView person)
    {
        _wishes.Clear();
        if (person.Standing == Units.Standing.Captive) LayCaptive(person);
        else LayPupil(person);
    }

    private void LayPupil(PersonView person)
    {
        Seq<LearnView> learns = person.Learns?.Skills ?? [];
        float end = Size.X - Own - Inset, high = High - 2 * Inset, wide = Math.Min(TileWide, (end - From - (learns.Count - 1) * Gap) / Math.Max(1, learns.Count));
        for (int i = 0; i < learns.Count; i++)
        {
            LearnView learn = learns[i];
            SkillView of = person.Skills.First(skill => skill.Skill == learn.Skill);
            Rect2 tile = new(From + i * (wide + Gap), Inset, wide, high);
            _wishes.Add((tile, new LessonWish.Learn(learn.Skill)));
            bool isAsked = IsPicked && _asked() is LessonWish.Learn now && now.Skill == learn.Skill;
            bool isSorted = !isAsked && (Sort.Kind == SortKind.Gain ? person.Learns!.Best == learn.Skill : Sort.Kind == SortKind.Skill && Sort.Of == learn.Skill.Name);
            Color rarity = Colours.Rarity(of.Star.Whole);
            Line name = Line.Of($"units/skills/{learn.Skill}/name");
            if (isAsked) Under.Frame(tile.Grow(3), Colours.Ink, Colours.Ink, 0, 10);
            Rect2 number = SkillTile(of, tile, learn.WhyNot is { } why ? Line.Of("teaching/no-further", ("skill", name), ("why", why)) : name,
                isAsked ? Colours.Card : Colours.Card.Lerp(rarity, .15f), isAsked ? Colours.Ink : rarity.Lerp(Colours.Ink, .25f), isSorted);
            Rising(learn, number, high);
            if (learn.UpTo is null) Over.Frame(tile.Grow(-2), Colours.Card with { A = .5f }, Colors.Transparent, 0, 6);
        }
        Spirits(person, new(end + Inset, 14, Own - Inset, 60), isTall: true);
    }

    /// <summary>What they have learned, and in green what it could come to.</summary>
    private void Rising(LearnView learn, Rect2 where, float high)
    {
        int size = NumberIn(high);
        string own = $"{learn.Own}";
        if (learn.UpTo is not { } upTo)
        {
            Under.Text(own, where, size, Colours.Ink, align: HorizontalAlignment.Center);
            return;
        }
        const float Arrow = 9, Beside = 2;
        string then = $"{upTo}";
        float first = WidthAt(own, size), second = WidthAt(then, size), at = where.Position.X + (where.Size.X - first - second - Arrow - 2 * Beside) / 2;
        Under.Text(own, new(at, where.Position.Y, first + 1, where.Size.Y), size, Colours.Ink);
        Under.Arrow(new(at + first + Beside, where.Position.Y + where.Size.Y * .3f, Arrow, where.Size.Y * .4f), Colours.High);
        Under.Text(then, new(at + first + Arrow + 2 * Beside, where.Position.Y, second + 1, where.Size.Y), size, Colours.High);
    }

    private void LayCaptive(PersonView person)
    {
        float deeds = Size.X - 2 * (DeedWide + Gap) - Inset;
        Skills(person, new(From, Inset, deeds - From - Inset, High - 2 * Inset), NarrowTile);
        (Units.Standing As, string Sign, Line Says)[] ways =
        [
            (Units.Standing.Thrall, "buttons/make-a-thrall", Line.Of("teaching/make-a-thrall")),
            (Units.Standing.Merc, "buttons/win-over", Line.Of("teaching/win-over")),
        ];
        for (int i = 0; i < ways.Length; i++)
        {
            LessonWish wish = new LessonWish.Become(ways[i].As);
            Rect2 box = new(deeds + i * (DeedWide + Gap), Inset, DeedWide, High - 2 * Inset);
            bool isAsked = IsPicked && _asked() == wish;
            _wishes.Add((box, wish));
            Under.Frame(box, Colours.Card, isAsked ? Colours.Ink : Colours.Ink.Lerp(Colours.Card, .45f), isAsked ? 4 : 2);
            Sign(ways[i].Sign, ways[i].Says, box.GrowIndividual(-10, -12, -10, -12));
        }
    }
}
