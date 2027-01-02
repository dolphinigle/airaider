using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Screens.Start;
using Misfits.NewGame;
using Misfits.Views;
using Misfits.Week;

namespace Misfits.Game.Screens.Options;

/// <summary>Another name or another flag for a company that is played: the page on which both were chosen, over the fort.</summary>
internal sealed partial class CompanyPage : Control, IOpenPage
{
    private readonly Func<Reading> _reading;
    private readonly FlagPage _page;

    public CompanyPage(KitTools kit, Func<Reading> reading, Action<Command> does, Action closes)
    {
        _reading = reading;
        SetAnchorsPreset(LayoutPreset.FullRect);
        AddChild(_page = new(new(kit, reading, does, closes)));
        AddChild(WayBack.Of(kit, closes));
    }

    public void Show(FortPageView fort, Forecast? coming) => _page.Show(_reading().CompanyName(), fort.Fort.Flag);

    public bool StepBack() => false;
}
