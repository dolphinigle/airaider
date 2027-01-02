using Godot;
using Misfits.Core;
using Misfits.Epithets;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.NewGame;
using Misfits.Records;
using Misfits.Session;
using Misfits.Views;

namespace Misfits.Game.Goals;

/// <summary>What the profile keeps of achievements: whether somebody earned it, in any game, and who was the first.</summary>
internal sealed class AchievementsKept(Profile profile)
{
    /// <summary>Under these names the profile keeps who it was.</summary>
    public const string Who = "who", Is = "is";

    public bool IsAny(Seq<AchievementView> all) => all.Any(one => Of(one) is not null);
    /// <summary>When and in which company the last step of a goal was done.</summary>
    public ProfileEntry? Of(GoalView goal) => goal.Steps.Select(step => profile.Find(Kept.NameOf(new StepDone(goal.Key, step.Name)))).OfType<ProfileEntry>().MaxBy(step => step.At);

    public ProfileEntry? Of(AchievementView one) => profile.Find(Kept.NameOf(one.Epithet.Key));

    /// <summary>The picture of its own news: the one the player has seen, if the newspaper has brought it.</summary>
    public string PictureOf(AchievementView one) => "events/" + (one.Stories.FirstOrDefault(story => profile.Find(Found.NameOf(JournalChapter.Events, story)) is not null) ?? one.Stories[0]).Replace('/', '-');
}

/// <summary>The achievements, the second part of the menu "Goals" (concept-art.md, "The achievements"): five groups, 18 on a page, nothing scrolls.</summary>
internal sealed partial class AchievementsSheet : Control
{
    private const float GroupHigh = 78, LineTop = 86, GridTop = 128, Gap = 12, Under = 8, BarHigh = 62;
    private const int Columns = 3, Rows = 6, OnPage = Columns * Rows;
    private readonly KitTools _kit;
    private readonly Seq<AchievementView> _all;
    private readonly AchievementsKept _kept;
    private readonly Action<AchievementView> _opens;
    private DeedGroup _group;
    private int _page;

    public AchievementsSheet(KitTools kit, Seq<AchievementView> all, AchievementsKept kept, Action<AchievementView> opens)
    {
        (_kit, _all, _kept, _opens, MouseFilter) = (kit, all, kept, opens, MouseFilterEnum.Ignore);
        Resized += Lay;
    }

    public override void _Ready() => Lay();

    private void Turn(DeedGroup group, int page)
    {
        (_group, _page) = (group, page);
        Lay();
    }

    private void Lay()
    {
        if (Size.X <= 0) return;
        foreach (Node old in GetChildren()) old.QueueFree();
        DeedGroup[] groups = Enum.GetValues<DeedGroup>();
        float wide = (Size.X - (groups.Length - 1) * Gap) / groups.Length;
        foreach ((int at, DeedGroup group) in groups.Index())
        {
            AchievementView[] of = [.. _all.Where(one => one.Epithet.Group == group)];
            AddChild(new GroupButton(_kit, group, of.Count(one => _kept.Of(one) is not null), of.Length, group == _group, new(wide, GroupHigh), () => Turn(group, 0)) { Position = new(at * (wide + Gap), 0) });
        }
        AddChild(new Words(_kit, Line.Of("goals/earn-the-epithet"), TextSize.Plain, Weight.Bold) { Position = new(0, LineTop), Size = new(Size.X, 36) });
        AchievementView[] shown = [.. _all.Where(one => one.Epithet.Group == _group)];
        int pages = (shown.Length + OnPage - 1) / OnPage;
        Vector2 each = new((Size.X - (Columns - 1) * Gap) / Columns, (Size.Y - GridTop - BarHigh - (Rows - 1) * Under) / Rows);
        foreach ((int at, AchievementView one) in shown.Skip(_page * OnPage).Take(OnPage).Index())
            AddChild(new AchievementCard(_kit, one, _kept.Of(one) is null ? null : _kept.PictureOf(one), each, () => _opens(one)) { Position = new(at % Columns * (each.X + Gap), GridTop + at / Columns * (each.Y + Under)) });
        if (pages > 1) Bar(pages);
    }

    private void Bar(int pages)
    {
        const float Arrow = 50, Number = 120;
        float top = Size.Y - Arrow, from = (Size.X - Number) / 2;
        SignButton back = new(_kit, "arrow", Line.Of("journal/page-back"), () => Turn(_group, _page - 1), Arrow) { Position = new(from - Arrow, top), Size = new(Arrow, Arrow) };
        SignButton next = new(_kit, "arrow", Line.Of("journal/page-next"), () => Turn(_group, _page + 1), Arrow) { Position = new(from + Number, top), Size = new(Arrow, Arrow), IsMirrored = true };
        if (_page == 0) back.WhyNot = [Line.Of("journal/first-page")];
        if (_page == pages - 1) next.WhyNot = [Line.Of("journal/last-page")];
        AddChild(back);
        AddChild(next);
        AddChild(new Words($"{_page + 1} / {pages}", TextSize.Strong, Weight.Heavy) { Position = new(from, top), Size = new(Number, Arrow), Align = HorizontalAlignment.Center });
    }
}

/// <summary>One of the five groups, with how much of it is earned.</summary>
internal sealed partial class GroupButton : Pressable
{
    private const float Sign = 54, Much = 84;
    private readonly bool _isOpen;

    public GroupButton(KitTools kit, DeedGroup group, int earned, int all, bool isOpen, Vector2 size, Action opens) : base(kit, opens)
    {
        (_isOpen, Size) = (isOpen, size);
        Color ink = isOpen ? Colours.OnDark : Colours.Ink;
        AddChild(new Icon(kit, AchievementSigns.Of(group), null) { Position = new(12, (size.Y - Sign) / 2), Size = new(Sign, Sign) });
        AddChild(new Words(kit, NameOf(group), TextSize.Plain, Weight.Heavy) { GivesWay = true, Ink = ink, Position = new(Sign + 22, 0), Size = new(size.X - Sign - 22 - Much, size.Y) });
        AddChild(new Words(kit, Line.Of("journal/found-of", ("found", Amount.Of(earned)), ("all", Amount.Of(all))), TextSize.Plain, Weight.Bold) { GivesWay = true, Ink = ink, Position = new(size.X - Much, 0), Size = new(Much - 12, size.Y), Align = HorizontalAlignment.Right });
    }

    private static Line NameOf(DeedGroup group) => Line.Of(group switch
    {
        DeedGroup.Quests => "goals/deeds/quests",
        DeedGroup.Skills => "goals/deeds/skills",
        DeedGroup.AgainstTheirNature => "goals/deeds/against-their-nature",
        DeedGroup.Backgrounds => "goals/deeds/backgrounds",
        DeedGroup.LifeAtTheFort => "goals/deeds/life-at-the-fort",
        _ => throw new ArgumentOutOfRangeException(nameof(group), group, "No name for it."),
    });

    public override void _Draw()
    {
        Rect2 box = new(Vector2.Zero, Size);
        Framed.Card(this, box, _isOpen ? Colours.Bad : State == PressState.Under ? Colours.PickedCard : Colours.Card, Colours.Ink);
        DrawFocus(box);
    }
}

/// <summary>An achievement: earned with its picture and a gold star, else its woodcut in grey. What has to be done stands on both.</summary>
internal sealed partial class AchievementCard : Pressable
{
    private const float PictureWide = 156, Edge = 5, Points = 52, Star = 36;
    private readonly bool _isEarned;

    /// <param name="picture">None: nobody has earned it.</param>
    public AchievementCard(KitTools kit, AchievementView one, string? picture, Vector2 size, Action opens) : base(kit, opens)
    {
        (_isEarned, Size) = (picture is not null, size);
        Vector2 place = new(PictureWide, size.Y - 2 * Edge);
        float from = PictureWide + Edge + 12, wide = size.X - from - Points - 6, name = 34;
        // A build may be without the pictures of events: then an earned one has its woodcut in colour.
        if (picture is not null && kit.Pictures.Has(picture)) AddChild(new PictureBox(kit, picture, fills: true) { Position = new(Edge, Edge), Size = place });
        else AddChild(new Icon(kit, AchievementSigns.Of(one.Epithet), null) { Position = new(Edge + (PictureWide - place.Y) / 2, Edge), Size = new(place.Y, place.Y), IsGrey = !_isEarned });
        AddChild(new Words(kit, one.Name, TextSize.Plain, Weight.Heavy) { GivesWay = true, Ink = _isEarned ? Colours.Bad : Colours.Ink, Position = new(from, 8), Size = new(wide, name) });
        AddChild(new Words(kit, one.Deed, TextSize.Small, Weight.Bold) { GivesWay = true, Least = (int)TextSize.Small, Position = new(from, 8 + name), Size = new(wide, size.Y - name - 14) });
        AddChild(new PictureBox(kit, "goals/star") { Position = new(size.X - Points, size.Y / 2 - Star), Size = new(Star, Star), Modulate = _isEarned ? Colors.White : new(.6f, .6f, .6f, .5f) });
        AddChild(new Words("1", TextSize.Plain, Weight.Heavy) { Ink = _isEarned ? Colours.Ink : Colours.Faint, Position = new(size.X - Points, size.Y / 2), Size = new(Star, 30), Align = HorizontalAlignment.Center });
    }

    public override void _Draw()
    {
        Rect2 box = new(Vector2.Zero, Size);
        Framed.Card(this, box, State == PressState.Under ? Colours.PickedCard : _isEarned ? Colours.Card : Colours.Paper, _isEarned ? Colours.Ink : Colours.Faint);
        DrawFocus(box);
    }
}
