using Godot;
using Misfits.Game.Kit;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Held;

/// <summary>
/// Who is in the player's hand (point 4358): their card of the lists, in an upper corner of the page for as long as they are held. It takes no presses, and when
/// the hand comes to where it lies it goes to the other corner, so that it never covers the place they are brought to.
/// </summary>
internal sealed partial class HeldCard : Control
{
    private const float Wide = 630, Leaves = 24;
    private const double Comes = .12;

    private readonly KitTools _kit;
    private readonly PersonCard _card;
    private bool _isLeft;

    public HeldCard(KitTools kit)
    {
        (_kit, MouseFilter, Visible) = (kit, MouseFilterEnum.Ignore, false);
        AddChild(_card = new(kit, _ => { }) { Size = new(Wide, PersonCard.High), MouseFilter = MouseFilterEnum.Ignore });
    }

    /// <summary>To fill it takes a while: it comes with one of the next pictures.</summary>
    public void Show(PersonView who, CardSide side) => _kit.Turns.Take(this, () =>
    {
        _card.Show(who, SortBy.Level, isPicked: false);
        _isLeft = side == CardSide.Left;
        Visible = true;
        Come();
    });

    public void Leave()
    {
        _kit.Turns.Forget(this);
        Visible = false;
    }

    /// <param name="free">Where on the page it may lie.</param>
    /// <param name="hand">Whoever hangs there, with what is said about the place under them.</param>
    public void Follow(Rect2 free, Rect2 hand)
    {
        if (!Visible) return;
        if (At(free, _isLeft).Grow(Leaves).Intersects(hand) && !At(free, !_isLeft).Grow(Leaves).Intersects(hand))
        {
            _isLeft = !_isLeft;
            Come();
        }
        Position = At(free, _isLeft).Position;
    }

    private static Rect2 At(Rect2 free, bool isLeft) => new(isLeft ? free.Position.X : free.End.X - Wide, free.Position.Y, Wide, PersonCard.High);

    private void Come()
    {
        Modulate = Colors.White with { A = 0 };
        CreateTween().TweenProperty(this, "modulate:a", 1, Comes);
    }
}
