using Godot;
using Misfits.Views;

namespace Misfits.Game.Fort.Page;

/// <summary>Where things lie on the fort's page, on the whole screen: for what is pointed at (Kit/Layers/Spotlight).</summary>
public sealed partial class FortPage
{
    /// <summary>The player has opened the Build layer by its own button.</summary>
    public event Action? BuildOpened;

    /// <summary>The menus that carry the mark of what is new, and the one of them somebody was on.</summary>
    internal IReadOnlyCollection<Goes> NewMenus { get => _menu.New; set => _menu.New = value; }
    public event Action<Goes>? MenuMet;

    /// <summary>None: it isn't in the menu.</summary>
    internal Rect2? MenuAt(Goes to) => _menu.At(to);

    private void Menu(Goes to)
    {
        if (to != Goes.Build)
        {
            _goes(to);
            return;
        }
        Switch(to);
        if (_layer == Goes.Build) BuildOpened?.Invoke();
    }
}
