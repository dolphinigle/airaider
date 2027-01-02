using Misfits.Core;
using Misfits.Fort;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Build;

/// <summary>What is told about what is in hand: the panel at the right, and the large line at the top.</summary>
internal sealed partial class BuildLayer
{
    private void LaySide(Reading game, BuildingToBuildView? sign, EmptyPlaceView? place, LiftedRoomView? lifted)
    {
        _side?.QueueFree();
        _side = null;
        if (sign is not null)
        {
            Key<BuildingKind> building = sign.Sign.Building;
            Key<BuildingKind>? first = sign.Sign.First is [var one, ..] ? one : null;
            bool isBelow = place?.Where.Floor < 0 || place is null && sign.Places.Count > 0 && sign.Places.Where(at => at.Does is not null).All(at => at.Where.Floor < 0);
            string picture = _rooms.Of(building, sign.Sign.Tier ?? 1, isBelow, _stage.View!.Season).Key;
            _side = new BuildPanel(_kit, sign, first is { } needed ? game.BuildingName(needed) : null, picture, place is not null, () =>
            {
                if (first is { } before) Pick(before);
                else if (place is not null) Do(game.ToBuild(building).Places.First(at => at.Where == place.Where).Does!);
                else _playing!.Inside(building);
            }, () => PutBack());
        }
        else if (lifted?.Demolish is not null && !_asksAgain) _side = new DemolishHere(_kit);
        if (_side is null) return;
        AddChild(_side);
        if (_side is not BuildPanel) return;
        if (CoversRight == 0)
        {
            CoversRight = PanelWide + Edge;
            NeedsRoom?.Invoke();
        }
        _stage.BringIntoView(Marks.Where(mark => mark.Kind is PlaceKind.Free || sign?.NewPlaces.Contains(mark.Where) == true).Select(mark => FortLayout.FrameOf(mark.Where)));
    }

    /// <summary>What the next press is for, and the way back. The rare demolishing asks once more in red (points 2721, 2855).</summary>
    private void SayWhatNow(BuildingToBuildView? sign, EmptyPlaceView? place, LiftedRoomView? lifted)
    {
        if (lifted is not null && _asksAgain) Again(Line.Of("fort-page/build/demolish-which", ("building", lifted.Name)), Drop, lifted.Demolish!);
        else if (lifted is not null) _now.Show(Line.Of("fort-page/build/drop-green"));
        else if (place is not null && _asksAgain) Again(Line.Of("fort-page/build/demolish-place"), () => Ask(false), place.Close!);
        else if (place is not null)
        {
            DarkButton back = NotNow();
            if (place.Close is null) _now.Show(Line.Of("fort-page/build/what-here"), back);
            else _now.Show(Line.Of("fort-page/build/what-here"), back, new DarkButton(_kit, Line.Of("fort-page/build/demolish"), () => Ask(true), icon: "buttons/demolish"));
        }
        else if (sign is { NewPlaces.Count: > 0 }) _now.Show(Line.Of("fort-page/build/open-first"), NotNow());
        else if (sign is { Places.Count: > 0 }) _now.Show(Line.Of("fort-page/build/press-green"), NotNow());
        else _now.End();

        DarkButton NotNow() => new(_kit, Line.Of("fort-page/build/not-now"), Drop) { IsLit = true };
        void Again(Line asks, Action no, Command does) => _now.Show(asks, new DarkButton(_kit, Line.Of("fort-page/build/no"), no), new DarkButton(_kit, Line.Of("fort-page/build/demolish"), () => Do(does)) { IsLoss = true });
    }
}
