using Godot;
using Misfits.Core;
using Misfits.Game.Fort.Page;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Board;

/// <summary>Everybody who could go, as small cards on a sheet of paper; who is in the squad carries the number of their seat.</summary>
internal sealed partial class SquadPicker : Control
{
    private const float Edge = 16, Large = 1.28f;
    private readonly KitTools _kit;
    private readonly PickerBar _bar;
    private readonly ScrollList _list;
    private readonly Control _below = new() { MouseFilter = MouseFilterEnum.Pass };
    private readonly List<CardSlot> _slots = [];
    private Seq<PersonView> _all = [], _shown = [];
    private Seq<Id<Unit>> _squad = [];
    private PickedBy _by = PickedBy.Everybody;

    public SquadPicker(KitTools kit, int columns)
    {
        _kit = kit;
        _bar = new(kit, Picking.OfCompany, () => _all, _below, by => { _by = by; Fill(); }, asCards: null) { HasCount = false };
        _list = new(kit, UnitCard.Whole.Y * Large + 4, Made, (slot, at) => ((CardSlot)slot).Show(_by.Sort, _shown[at], _squad.ToList().IndexOf(_shown[at].Unit) + 1), Line.Of("people/nobody")) { Columns = columns };
        _list.SetAnchorsPreset(LayoutPreset.FullRect);
        _below.AddChild(_list);
        Ornament sheet = new(kit, "selector-sheet");
        foreach (Control part in new Control[] { sheet, _bar, _below }) AddChild(part);
        Resized += () =>
        {
            sheet.Size = Size;
            (_bar.Position, _bar.Size) = (new(Edge, 10), new(Size.X - 2 * Edge, PickerBar.High));
            (_below.Position, _below.Size) = (new(Edge, 18 + PickerBar.High), new(Size.X - 2 * Edge, Size.Y - PickerBar.High - 18 - Edge));
        };
    }

    public void Show(Seq<PersonView> people, Seq<Id<Unit>> squad)
    {
        (_all, _squad) = (people, squad);
        Fill();
    }

    /// <summary>Whose card lies there, on the screen.</summary>
    public PersonView? PersonAt(Vector2 at) => _list.GetGlobalRect().HasPoint(at) ? _slots.Find(slot => slot.IsVisibleInTree() && slot.GetGlobalRect().HasPoint(at))?.Who : null;

    public Control? CardOf(Id<Unit> unit) => _slots.Find(slot => slot.IsVisibleInTree() && slot.Who?.Unit == unit);

    private CardSlot Made()
    {
        CardSlot slot = new(_kit, Large);
        slot.TreeExiting += () => _slots.Remove(slot);
        _slots.Add(slot);
        return slot;
    }

    private void Fill()
    {
        _shown = _all.By(_by);
        _bar.Show(_by, isCards: true, _shown.Count, _all.Count);
        _list.Show(_shown.Count);
    }

    /// <summary>A card's place in the list. The card is made anew when it is somebody else's.</summary>
    private sealed partial class CardSlot : Control
    {
        private readonly KitTools _kit;
        private readonly float _large;
        private int _place;
        private SeatNumber? _seat;
        private (SortBy, PersonView)? _shown;
        private UnitCard? _card;

        public CardSlot(KitTools kit, float large)
        {
            (_kit, _large, MouseFilter) = (kit, large, MouseFilterEnum.Pass);
            Resized += Place;
        }

        public PersonView? Who => _shown?.Item2;

        /// <param name="seat">Their place in the squad. 0: none.</param>
        public void Show(SortBy sort, PersonView who, int seat)
        {
            if (_place != seat)
            {
                _seat?.QueueFree();
                _seat = null;
                if (seat > 0) AddChild(_seat = new(_kit, seat, 42) { ZIndex = 2 });
                _place = seat;
            }
            if (_shown != (sort, who))
            {
                _card?.QueueFree();
                _shown = (sort, who);
                // The hand takes the press before the card does.
                Control scaled = new() { Scale = new(_large, _large), MouseFilter = MouseFilterEnum.Ignore };
                _card = new(_kit, sort, who, () => { });
                _card.TreeExited += scaled.QueueFree;
                scaled.AddChild(_card);
                AddChild(scaled);
                MoveChild(scaled, 0);
            }
            _card!.SelfModulate = _card.Modulate = Colors.White with { A = seat > 0 ? .55f : 1 };
            Place();
        }

        private void Place()
        {
            Vector2 whole = UnitCard.Whole * _large, at = new(MathF.Round((Size.X - whole.X) / 2), 0);
            if (_card?.GetParent() is Control scaled) scaled.Position = at;
            if (_seat is not null) _seat.Position = at + new Vector2(whole.X - 40, 2);
        }
    }
}
