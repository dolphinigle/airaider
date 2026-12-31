using Godot;

namespace Misfits.Game.Kit;

/// <summary>
/// A screen shows one view and sends commands; it works nothing out. It is asked to draw only when its view is another than the last, so a command that
/// changes nothing here costs nothing here.
/// </summary>
public abstract partial class Screen<TView> : Control where TView : class
{
    private TView? _view;

    /// <summary>What it shows now.</summary>
    protected TView View => _view ?? throw new InvalidOperationException($"{GetType().Name} has been given no view yet.");

    /// <summary>It may get its size before it has anything to show.</summary>
    protected bool HasView => _view is not null;

    /// <summary>To be called after every command, with the view as it is then.</summary>
    /// <returns>Whether it had to be drawn.</returns>
    public bool Show(TView view)
    {
        if (view.Equals(_view)) return false;
        TView? before = _view;
        _view = view;
        Lay(before);
        return true;
    }

    /// <param name="before">What it showed until now, for what counts or moves from there. Null: it has just been opened.</param>
    protected abstract void Lay(TView? before);
}
