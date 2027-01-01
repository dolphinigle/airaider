using Godot;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Game.Fort;
using Misfits.Game.Fort.Page.Build;
using Misfits.Game.Kit;
using Misfits.Views;

namespace Misfits.Game.Gallery;

/// <summary>A building comes to the fort, for the eye: <c>--kit=coming</c>. It is a smithy on the first empty place, or just the first, of the company "full" (tools/saves), half a second after the fort is there.</summary>
internal sealed partial class ComingTrial : Control
{
    private readonly KitTools _kit;
    private readonly FortStage _stage;
    private readonly ComingLayer _coming;
    private double _now;

    public ComingTrial(KitTools kit)
    {
        (_kit, _stage) = (kit, new(kit) { IsBare = true });
        _coming = new(kit, _stage);
        foreach (Control part in new Control[] { _stage, _coming })
        {
            AddChild(part);
            part.SetAnchorsPreset(LayoutPreset.FullRect);
        }
    }

    public override void _Ready() => _ = _stage.Show(SomeCompany.Of("full").FortPageView(null).Fort);

    public override void _Process(double delta)
    {
        const double Begins = .5;
        // A film runs faster than pictures come from the disk.
        if (_now == 0 && !_kit.Pictures.IsComplete) return;
        bool begins = _now < Begins && _now + delta >= Begins;
        _now += delta;
        if (!begins) return;
        GD.Print($"it comes at picture {Engine.GetProcessFrames()}");
        Reading game = SomeCompany.Of("full");
        Seq<Spot> places = game.OpenPlaces();
        Spot where = places.Where(place => game.BuildingAt(place) is null).Append(places[0]).First();
        _stage.LookAt(FortLayout.FrameOf(where).GetCenter(), .5f);
        _coming.Begin(Coming.Building, where, new RoomPictures(_kit.Tables).Of(new("smithy"), 1, where.Floor < Spot.Ground, _stage.View!.Season).Key, () => GD.Print("It has come."));
    }
}
