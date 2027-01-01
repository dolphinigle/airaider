using Godot;
using Misfits.Core;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Inside;

/// <summary>The sheet of a building that meets a need (the Tavern's, point 2745): a row a tier with a plate for each good. A press on a plate shows who gets it.</summary>
internal sealed partial class NeedSheet : InsideSheet
{
    private const float HeadWide = 52, Gap = 8, RowGap = 12, MostHigh = 190;
    private const int FewPlates = 4;
    private readonly KitTools _kit;
    private readonly Playing _playing;
    private InsideView? _view;
    private (NeedPageView? Need, WorkSumView? Sum) _laid;
    private NeedPlateView? _asked;
    private WhoGets? _who;

    public NeedSheet(KitTools kit, Playing playing)
    {
        (_kit, _playing, MouseFilter) = (kit, playing, MouseFilterEnum.Ignore);
        Resized += () => { if (_view is { } view) { _laid = default; Show(view); } };
    }

    public override void Show(InsideView view)
    {
        if (_view?.Building != view.Building) _asked = null;
        _view = view;
        if (Size.X <= 0) return;
        NeedPageView need = view.Need!;
        // The one that is open, as it is now.
        if (_asked is { } asked) _asked = need.Plates.FirstOrDefault(plate => plate.Tier == asked.Tier && plate.Name == asked.Name);
        if (_laid != (need, view.Sum))
        {
            _laid = (need, view.Sum);
            foreach (Node old in GetChildren()) if (old != _who) old.QueueFree();
            Lay(view, need);
        }
        ShowWho(need);
    }

    public override bool StepBack()
    {
        if (_asked is null) return false;
        Ask(null);
        return true;
    }

    /// <summary>Shows who gets this good; none: the plates again.</summary>
    internal void Ask(NeedPlateView? plate)
    {
        _asked = plate;
        ShowWho(_view!.Need!);
    }

    private void Lay(InsideView view, NeedPageView need)
    {
        if (view.Sum is { } sum)
        {
            SumLine line = new(_kit, sum);
            if (need.Staff > Amount.Zero)
            {
                line.AddChild(new Icon(_kit, Spirits(need), Line.Of("fort-page/inside/from-staff")) { CustomMinimumSize = new(40, 40) });
                line.AddChild(new Words(Numbers.Change(need.Staff), TextSize.Heading, Weight.Heavy) { Ink = Colours.Good });
            }
            Put(line, new(0, 0, Size.X, TilesPlan.SumHigh));
        }
        float top = view.Sum is null ? 4 : TilesPlan.SumHigh + 6;
        IGrouping<int, NeedPlateView>[] tiers = [.. need.Plates.GroupBy(plate => plate.Tier)];
        int most = Math.Max(FewPlates, tiers.Max(tier => tier.Count()));
        float high = Math.Min(MostHigh, (Size.Y - top + RowGap) / tiers.Length - RowGap), wide = (Size.X - HeadWide + Gap) / most - Gap;
        foreach ((int row, IGrouping<int, NeedPlateView> tier) in tiers.Index())
        {
            float y = top + row * (high + RowGap);
            Put(new TierBanner(tier.Key, 40), new(2, y + 4, 40, 62));
            foreach ((int at, NeedPlateView plate) in tier.Index())
                Put(new NeedPlate(_kit, plate, need, new(wide, high), () => Ask(plate), does => _playing.Does(does)), new(HeadWide + at * (wide + Gap), y, wide, high));
        }
    }

    private void ShowWho(NeedPageView need)
    {
        if (_asked is null || _playing.Game() is not { } game)
        {
            _who?.QueueFree();
            _who = null;
            return;
        }
        if (_who is null)
        {
            AddChild(_who = new(_kit, does => _playing.Does(does), () => Ask(null)));
            Lie(_who, new(new(-8, 0), Size + new Vector2(16, 8)));
        }
        else MoveChild(_who, -1);
        _who.Show(game.Serving(need, _asked), Spirits(need), _asked.Gives);
    }

    internal static string Spirits(NeedPageView need) => Signs.Numbers + (need.Whose == Units.Standing.Merc ? "morale" : "terror");

    private void Put(Control part, Rect2 where)
    {
        part.CustomMinimumSize = part is BoxContainer ? part.CustomMinimumSize : Vector2.Zero;
        AddChild(part);
        Lie(part, where);
    }
}
