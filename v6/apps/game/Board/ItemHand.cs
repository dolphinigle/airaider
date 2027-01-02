using Godot;
using Misfits.Core;
using Misfits.Items;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Quests;
using Misfits.Views;

namespace Misfits.Game.Board;

/// <summary>
/// A battle item is dragged onto one of the squad, or from one of them to another, who then gives theirs back (concept-art.md, "Battle items and the squad
/// screen"). Whoever could take it glows all the while. Let go anywhere else, nothing happens.
/// </summary>
/// <param name="asks">Who could take what is held now, by their place. None: nothing is held any more.</param>
internal sealed partial class ItemHand(KitTools kit, Playing playing, Action<Func<int, bool>?> asks)
{
    private const float Side = 84;

    /// <param name="from">Who carries it. None: it lies in the list.</param>
    private sealed partial class Held(Key<BattleItem> item, int? from) : RefCounted
    {
        public Key<BattleItem> Item { get; } = item;
        public int? From { get; } = from;
    }

    /// <summary>This piece can be dragged, or takes what is dragged onto it, or both.</summary>
    /// <param name="item">What is dragged from here. None: nothing.</param>
    /// <param name="from">Who carries it there.</param>
    /// <param name="onto">Whom it is given to here. None: nobody.</param>
    public void Binds(Control piece, Key<BattleItem>? item, int? from, int? onto) => piece.SetDragForwarding(
        Callable.From((Vector2 _) => item is { } held ? Lift(piece, new(held, from)) : default),
        Callable.From((Vector2 _, Variant what) => what.AsGodotObject() is Held held && onto is { } place && Gives(held, place) is not null),
        Callable.From((Vector2 _, Variant what) => Give(what.AsGodotObject() as Held, onto)));

    private Variant Lift(Control piece, Held held)
    {
        if (!Places().Any(place => Gives(held, place) is not null))
        {
            kit.Sound("deny");
            return default;
        }
        (piece as Pressable)?.LetGo();
        Control inHand = new() { MouseFilter = Control.MouseFilterEnum.Ignore };
        inHand.AddChild(new Icon(kit, "battle-items/" + held.Item, null) { CustomMinimumSize = Vector2.Zero, MouseFilter = Control.MouseFilterEnum.Ignore, Position = new(-Side / 2, -Side / 2), Size = new(Side, Side) });
        // The engine throws it away when the button is let go, wherever that is.
        inHand.TreeExited += () => asks(null);
        piece.SetDragPreview(inHand);
        asks(place => Gives(held, place) is not null);
        return held;
    }

    private void Give(Held? held, int? onto)
    {
        if (held is null || onto is not { } place || Gives(held, place) is not { } does) return;
        kit.Sound("click");
        playing.Does(does);
    }

    private IEnumerable<int> Places() => playing.Game()?.SquadSheet()?.Seats.Select(seat => seat.Place) ?? [];

    /// <summary>What the rules are told when it is let go over them. None: they can't have it, or have it already.</summary>
    private Command? Gives(Held held, int onto)
    {
        if (playing.Game() is not { } game || game.SquadSheet() is not { } sheet || Who(onto) is not { } taker || held.From == onto) return null;
        if (held.From is { } place)
        {
            if (Who(place) is not { } giver) return null;
            Pack moved = new(taker.Unit, held.Item, giver.Unit);
            return game.Refuse(moved) is null ? moved : null;
        }
        ItemChoice? choice = sheet.Seats.First(seat => seat.Place == onto).Items.FirstOrDefault(one => one.Item == held.Item);
        return choice is null || choice.CarriedBy == onto ? null : (Command?)choice.Does ?? choice.Buys?.Does;

        SquadMember? Who(int seat) => sheet.Seats.FirstOrDefault(one => one.Place == seat)?.Who;
    }
}
