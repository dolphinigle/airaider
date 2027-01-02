using Godot;
using Misfits.Core;
using Misfits.Factions;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Envoys;

/// <summary>What lies over the Embassy's room: the nine pennants, and for the one that is open its home and its envoy.</summary>
internal sealed partial class EmbassyRoom : Control
{
    private const float PennantsTop = 76, BackFrom = .445f;
    private readonly Playing _playing;
    private readonly Pennants _pennants;
    private readonly EnvoyScene _scene;
    private readonly WordButton _back;
    private EmbassyView? _view;
    private Key<Faction>? _open;

    /// <param name="wants">A pennant is pressed. None: the open one is rolled up.</param>
    public EmbassyRoom(KitTools kit, Playing playing, Action<Key<Faction>?> wants)
    {
        (_playing, MouseFilter) = (playing, MouseFilterEnum.Ignore);
        _pennants = new(kit, wants, does => playing.Does(does)) { Position = new(0, PennantsTop) };
        _scene = new(kit, (voice, kind) => playing.Speaks(voice, kind));
        _back = new(kit, Line.Of("embassy/back"), () => wants(null), size: ButtonSize.Small) { Visible = false };
        foreach (Control part in new Control[] { _scene, _pennants, _back }) AddChild(part);
        Resized += Place;
    }

    internal Pennants Pennants => _pennants;
    internal EnvoyScene Scene => _scene;

    public void Show(EmbassyView view)
    {
        _view = view;
        _pennants.Show(view, _open);
    }

    /// <summary>None: the room is seen again.</summary>
    public void Open(Key<Faction>? faction)
    {
        if (_open == faction || _view is not { } view) return;
        _open = faction;
        _pennants.Show(view, faction);
        _back.Visible = faction is not null;
        if (view.Factions.FirstOrDefault(one => one.Key == faction) is { } open) _scene.Show(open, _playing.Greetings(open.Key), new(_pennants.OpenLies.Position + _pennants.Position, _pennants.OpenLies.Size));
        else _scene.Leave();
    }

    private void Place()
    {
        _scene.Size = Size;
        (_back.Position, _back.Size) = (new(Size.X * BackFrom, Size.Y - 62), _back.GetCombinedMinimumSize());
    }
}
