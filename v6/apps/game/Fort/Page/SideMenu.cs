using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;
using Type = Misfits.Game.Kit.Type;

namespace Misfits.Game.Fort.Page;

/// <summary>The menus down the left edge: an icon each, whose word slides out under the pointer. A locked one says what opens it.</summary>
public sealed partial class SideMenu(KitTools kit, Action<Goes> goes) : Screen<Shown<MenuView>>
{
    public const float Wide = 78;

    /// <summary>The menu whose layer lies over the fort now.</summary>
    public Goes? Lit
    {
        get;
        set
        {
            field = value;
            foreach (MenuPlate plate in GetChildren().OfType<MenuPlate>()) plate.IsLit = plate.To == value;
        }
    }

    private const float Largest = 58, Gap = 6;

    public override void _Ready()
    {
        MouseFilter = MouseFilterEnum.Ignore;
        Resized += Place;
    }

    protected override void Lay(Shown<MenuView>? before)
    {
        foreach (Node old in GetChildren()) old.QueueFree();
        foreach (MenuView menu in View.All) AddChild(new MenuPlate(kit, menu, () => goes(menu.To)) { IsLit = menu.To == Lit });
        Place();
    }

    /// <summary>The plates get smaller when there are many; they never scroll.</summary>
    private void Place()
    {
        List<MenuPlate> plates = [.. GetChildren().OfType<MenuPlate>().Where(plate => !plate.IsQueuedForDeletion())];
        if (plates.Count == 0) return;
        float side = Math.Min(Largest, MathF.Floor((Size.Y + Gap) / plates.Count) - Gap);
        for (int at = 0; at < plates.Count; at++) (plates[at].Position, plates[at].Side) = (new(13, at * (side + Gap)), side);
    }
}

/// <summary>A list as a view: equal when all in it is equal.</summary>
public sealed record Shown<T>(Seq<T> All);

internal sealed partial class MenuPlate : Pressable
{
    private readonly MenuView _menu;
    private readonly Icon _icon;
    private readonly Icon? _lock;
    private readonly string _word;

    public MenuPlate(KitTools kit, MenuView menu, Action goes) : base(kit, goes)
    {
        (_menu, _word) = (menu, kit.Book.Say(NameOf(menu.To)));
        AddChild(_icon = new(kit, IconOf(menu.To), null));
        if (menu.Warns is var (what, why)) Tip = new(what, why);
        if (menu.Opens is not { } opens) return;
        WhyNot = [opens];
        Tip = new(NameOf(menu.To));
        _icon.IsGrey = true;
        _icon.Modulate = Colors.White with { A = .7f };
        AddChild(_lock = new(kit, "states-of-things-and-buildings/locked", null));
    }

    public Goes To => _menu.To;
    public bool IsLit { get; set { field = value; QueueRedraw(); } }

    /// <summary>How wide and high the plate is without its word.</summary>
    public float Side
    {
        get;
        set
        {
            field = value;
            Size = new(value, value);
            (_icon.Position, _icon.Size) = (new(5, 5), new(value - 10, value - 10));
            // The padlock hangs at the corner.
            if (_lock is not null) (_lock.Position, _lock.CustomMinimumSize, _lock.Size) = (new(value * .54f, value * .52f), Vector2.Zero, new(value * .5f, value * .5f));
            Changed();
        }
    }

    private bool IsOpen => State is PressState.Under or PressState.Pressed || HasFocus(true);

    protected override void Changed()
    {
        ZIndex = IsOpen ? 1 : 0;
        QueueRedraw();
    }

    public override void _Draw()
    {
        bool isOut = IsOpen && _menu.Opens is null;
        float word = isOut ? Words.WidthOf(_word, TextSize.Plain, Weight.Bold) + 22 : 0;
        Rect2 plate = new(0, 0, Side + word, Side);
        Plates.Draw(this, plate, isLit: isOut || IsLit);
        Font font = Type.Of(Weight.Bold);
        if (isOut) DrawString(font, new(Side + 8, (Side - font.GetHeight((int)TextSize.Plain)) / 2 + font.GetAscent((int)TextSize.Plain)), _word, fontSize: (int)TextSize.Plain, modulate: Colours.OnDark);
        if (_menu.Warns is not null) Plates.Warning(this, new(Side - 4, 6));
        else if (_menu.Waiting > 0) Plates.Count(this, new(Side - 4, 6), _menu.Waiting);
        DrawFocus(plate);
    }

    private static Line NameOf(Goes to) => to switch
    {
        Goes.Build => Line.Of("fort-page/menu/build"),
        Goes.Goods => Line.Of("fort-page/menu/goods"),
        Goes.Quests => Line.Of("fort-page/menu/quests"),
        Goes.People => Line.Of("fort-page/menu/people"),
        Goes.Goals => Line.Of("fort-page/menu/goals"),
        Goes.Newspaper => Line.Of("fort-page/menu/newspaper"),
        Goes.Captives => Line.Of("fort-page/menu/captives"),
        Goes.MailRoom => Line.Of("fort-page/menu/mail-room"),
        Goes.Teaching => Line.Of("fort-page/menu/teaching"),
        Goes.Fortune => Line.Of("fort-page/menu/fortune"),
        Goes.Market => Line.Of("fort-page/menu/market"),
        Goes.Inventory => Line.Of("fort-page/menu/inventory"),
        Goes.Relics => Line.Of("fort-page/menu/relics"),
        Goes.Embassy => Line.Of("fort-page/menu/embassy"),
        Goes.WarRoom => Line.Of("fort-page/menu/war-room"),
        Goes.Journal => Line.Of("fort-page/menu/journal"),
        _ => throw new ArgumentOutOfRangeException(nameof(to), to, "This place has no menu."),
    };

    private static string IconOf(Goes to) => to switch
    {
        Goes.Build => "menus-and-layers/build",
        Goes.Goods => "menus-and-layers/goods",
        Goes.Quests => "menus-and-layers/quests",
        Goes.People => "menus-and-layers/roster",
        Goes.Goals => "menus-and-layers/goals",
        Goes.Newspaper => "menus-and-layers/paper",
        Goes.Captives => "what-a-unit-is-or-does/captive",
        Goes.MailRoom => "paper-and-events/story",
        Goes.Teaching => "what-a-unit-is-or-does/teaching",
        Goes.Fortune => "menus-and-layers/unknowns",
        Goes.Market => "menus-and-layers/market-menu",
        Goes.Inventory => "menus-and-layers/items",
        Goes.Relics => "menus-and-layers/relics",
        Goes.Embassy => "menus-and-layers/factions",
        Goes.WarRoom => "buildings/war-room",
        Goes.Journal => "menus-and-layers/chronicle",
        _ => throw new ArgumentOutOfRangeException(nameof(to), to, "This place has no menu."),
    };
}
