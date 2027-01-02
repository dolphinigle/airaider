using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.People;

/// <summary>
/// The one part by which somebody is chosen for anything (D-1103 point 4690): on a sheet of paper the filters as signs, one button for the order, and everybody as
/// a small card. What the cards are sorted by, and what stands under each, is the place's; all else is the same everywhere.
/// </summary>
/// <param name="picks">A card is pressed. On the squad's page nobody is pressed: there the hand takes them.</param>
internal sealed partial class UnitSelector(KitTools kit, Seq<Seq<PersonFilter>> filters, Action<Choosable> picks) : Control
{
    /// <summary>Four cards, and the bar that scrolls them.</summary>
    public const float Wide = 626;
    private const float Edge = 16, HeadHigh = 56, CrossSide = 48;
    private const int Across = 4;
    private readonly Control _below = new() { MouseFilter = MouseFilterEnum.Pass };
    private readonly List<ChoiceCard> _cards = [];
    private Ornament _sheet = null!;
    private PickerBar _bar = null!;
    private ScrollList _list = null!;
    private Words? _title;
    private SignButton? _cross;
    private Seq<Choosable> _all = [], _shown = [];

    /// <summary>What it is for. None: that can be seen beside it.</summary>
    public Line? Title { get; init; }
    /// <summary>The cross in its corner. None: it is always there.</summary>
    public Action? Closes { get; init; }
    /// <summary>A button beside the cross.</summary>
    public WordButton? Beside { get; init; }
    /// <summary>So much at its lower edge is left free for what the place puts there.</summary>
    public float Foot { get; init; }
    /// <summary>What lies under each card.</summary>
    public CardFoot Under { get; init; }
    /// <summary>What has to be tried before it can stand under a card: one card after the other, and only of those that are seen.</summary>
    public Func<PersonView, CardSays?>? Finds { get; init; }

    public PickedBy By { get; private set; } = PickedBy.Everybody;

    public override void _Ready()
    {
        (_sheet, MouseFilter) = (new(kit, "selector-sheet"), MouseFilterEnum.Stop);
        _bar = new(kit, filters, () => _all.Select(one => one.Who).ToSeq(), _below, by => Show(_all, by), asCards: null) { HasCount = false };
        _list = new(kit, ChoiceCard.HighOf(Under), Made, (card, at) => ((ChoiceCard)card).Show(By.Sort, _shown[at], Finds), Line.Of("people/nobody")) { Columns = Across, Gap = 10 };
        _list.SetAnchorsPreset(LayoutPreset.FullRect);
        _below.AddChild(_list);
        foreach (Control part in new Control[] { _sheet, _bar, _below }) AddChild(part);
        if (Title is { } title) AddChild(_title = new(kit, title, TextSize.Heading, Weight.Heavy) { IsSign = true, GivesWay = true });
        if (Beside is { } beside) AddChild(beside);
        if (Closes is { } closes) AddChild(_cross = new(kit, "cross", Line.Of("kit/close"), closes) { CustomMinimumSize = Vector2.Zero });
        Resized += Place;
        Place();
        Show(_all, By);
    }

    /// <summary>In the order in which they were given stand those who are equal by what they are sorted by.</summary>
    public void Show(Seq<Choosable> all, PickedBy by)
    {
        (_all, By) = (all, by);
        if (_list is null) return;
        Dictionary<Id<Unit>, Choosable> of = all.ToDictionary(one => one.Who.Unit);
        // Whoever can't go stands behind those who can, however the list is sorted.
        _shown = all.Select(one => one.Who).ToSeq().By(by).Select(who => of[who.Unit]).OrderBy(one => one.WhyNot is null || one.IsPromised ? 0 : 1).ToSeq();
        _bar.Show(by, isCards: true, _shown.Count, all.Count);
        _list.Show(_shown.Count);
    }

    public void Show(Seq<Choosable> all) => Show(all, By);

    /// <summary>Whose card lies there, on the screen.</summary>
    public PersonView? PersonAt(Vector2 at) => _list.GetGlobalRect().HasPoint(at) ? _cards.Find(card => card.IsVisibleInTree() && card.GetGlobalRect().HasPoint(at))?.Who : null;

    public Control? CardOf(Id<Unit> unit) => _cards.Find(card => card.IsVisibleInTree() && card.Who?.Unit == unit);

    private ChoiceCard Made()
    {
        ChoiceCard card = new(kit, Under, picks);
        card.TreeExiting += () => _cards.Remove(card);
        _cards.Add(card);
        return card;
    }

    private void Place()
    {
        float head = Title is null ? 10 : HeadHigh + 8, crossed = Title is null && Closes is not null ? CrossSide + 8 : 0, list = head + PickerBar.High + 8;
        _sheet.Size = Size;
        float right = Size.X - Edge;
        if (_cross is not null)
        {
            right -= CrossSide;
            (_cross.Position, _cross.Size) = (new(right, 9), new(CrossSide, CrossSide));
        }
        if (Beside is { } beside)
        {
            Vector2 itself = beside.GetCombinedMinimumSize();
            right -= itself.X + 10;
            (beside.Position, beside.Size) = (new(right, 11), itself);
        }
        if (_title is not null) (_title.Position, _title.Size) = (new(Edge + 4, 8), new(right - Edge - 14, HeadHigh - 6));
        (_bar.Position, _bar.Size) = (new(Edge, head), new(Size.X - 2 * Edge - crossed, PickerBar.High));
        (_below.Position, _below.Size) = (new(Edge, list), new(Size.X - 2 * Edge, Size.Y - list - Edge - Foot));
    }
}
