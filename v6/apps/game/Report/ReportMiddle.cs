using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.Paper;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Report;

/// <summary>The middle column: who has a new level, and below them who only raised a skill beside who is held back. What has no room is behind "…and N more".</summary>
internal sealed partial class ReportMiddle : ReportPart
{
    public const float Wide = 688;
    private const int FewLevels = 3, MostLevels = 4, MostBeside = 2;
    private const float Top = 30, Near = 14, Side = 4, SmallCard = 122, HeldFrom = 322, Ends = 906, Foot = 124, Speaks = 74, SaysWide = 480, Dog = 212, Gate = 434;
    private readonly ReportWords _words;
    private readonly Extra _extra;

    public ReportMiddle(KitTools kit, WeekReportView report, ReportWords words, Extra extra) : base(kit)
    {
        (_words, _extra) = (words, extra);
        bool hasMore = report.Skills.Count > 0 || report.HeldBack.Count > 0;
        // Nobody has a new level: whoever worked most stands there, and a picture only if nobody did.
        Seq<RoseView> first = report.Levels.Count > 0 ? report.Levels : report.Worked;
        float below = first.Count > 0 ? Levels(first) : Empty(hasMore);
        if (hasMore)
        {
            float high = InkPiece.HighAt("divider-tools", Wide);
            Put(new InkPiece("divider-tools"), 0, below, Wide, high);
            below += high + 28;
            Skills(report.Skills, below);
            HeldBack(report.HeldBack, below);
        }
        float land = InkPiece.HighAt("scene-castle", Wide);
        Put(new InkPiece("scene-castle"), 0, Ends - land, Wide, land);
    }

    /// <returns>Where what is under them begins.</returns>
    private float Levels(Seq<RoseView> all)
    {
        int many = all.Count > FewLevels ? MostLevels : FewLevels;
        float wide = many == MostLevels ? 158 : 200, near = many == MostLevels ? 18 : 28, high = RiseCard.HighFor(wide);
        RoseView[] shown = [.. all.Take(many)];
        float left = (Wide - shown.Length * wide - (shown.Length - 1) * near) / 2;
        foreach ((int i, RoseView one) in shown.Index()) Put(new RiseCard(Kit, one, wide), left + i * (wide + near), Top, wide, high);
        float y = Top + high + Near;
        Says(SaidBeside.Levels, Side, y, SaysWide);
        if (all.Count > many) More(all.Count - many, Wide - Side, y + (Speaks - MoreButton.High) / 2, () => [.. all.Select(one => new RiseCard(Kit, one, 132))]);
        return y + Speaks + Near;
    }

    /// <summary>A week in which nobody rose: a picture, no empty paper.</summary>
    /// <param name="hasMore">Something comes under it. Otherwise the picture has the whole column above the land.</param>
    private float Empty(bool hasMore)
    {
        float high = hasMore ? Dog : Gate, y = hasMore ? Top + 50 : (Ends - Foot - Gate) / 2 + Near;
        Put(new Woodcut(hasMore ? "scene-dog" : "scene-gate"), 24, y, Wide - 48, high);
        return y + high + 3 * Near;
    }

    private void Skills(Seq<RoseView> all, float y)
    {
        float high = RiseCard.HighFor(SmallCard);
        foreach ((int i, RoseView one) in all.Take(MostBeside).Index()) Put(new RiseCard(Kit, one, SmallCard), Side + 8 + i * (SmallCard + 18), y, SmallCard, high);
        if (all.Count > MostBeside) More(all.Count - MostBeside, Side + 8 + 2 * SmallCard + 18, y + high + Near, () => [.. all.Select(one => new RiseCard(Kit, one, SmallCard))]);
    }

    private void HeldBack(Seq<HeldBackView> all, float y)
    {
        foreach ((int i, HeldBackView one) in all.Take(MostBeside).Index()) Put(new HeldBackCard(Kit, one), HeldFrom + i * (HeldBackCard.Wide + 12), y + 12, HeldBackCard.Wide, HeldBackCard.High);
        float below = y + HeldBackCard.High + 12 + Near;
        if (Says(SaidBeside.HeldBack, HeldFrom, below, Wide - HeldFrom)) below += Speaks + 8;
        // Nothing of it lies on the land at the foot.
        if (all.Count > MostBeside && below + MoreButton.High < Ends - Foot) More(all.Count - MostBeside, Wide - Side, below, () => [.. all.Select(one => new HeldBackCard(Kit, one))], 440);
    }

    private bool Says(SaidBeside where, float x, float y, float wide)
    {
        if (_words.At(where) is not var (by, line)) return false;
        Put(new RemarkBox(Kit, by, line, 66), x, y, wide, Speaks);
        return true;
    }

    private void More(int many, float right, float y, Func<IReadOnlyList<Control>> all, float wide = 640)
    {
        MoreButton more = new(Kit, many, _extra, all, wide);
        Put(more, right - more.Size.X, y, more.Size.X, MoreButton.High);
    }
}

/// <summary>Somebody who learns nothing now: the level they stop at, and the Morale or Terror they have of what the next one asks.</summary>
internal sealed partial class HeldBackCard : ReportPart
{
    public const float Wide = 176, High = 104;
    private const float Face = 84, Lacking = 40;

    public HeldBackCard(KitTools kit, HeldBackView held) : base(kit)
    {
        (Size, MouseFilter) = (new(Wide, High), MouseFilterEnum.Pass);
        (string, Amount) has = ("has", held.Has), needs = ("needs", held.Lacks);
        (string lacks, Line says, Line row) = held.As == Units.Standing.Merc ? ("morale", Line.Of("report/held-back/morale"), Line.Of("report/held-back/morale-row", has, needs))
            : ("terror", Line.Of("report/held-back/terror"), Line.Of("report/held-back/terror-row", has, needs));
        // Wherever the pointer is on the card (D-1103 point 4723).
        Tip tip = new(says) { Rows = [new(row)] };
        this.Tells(kit, tip);
        FaceFrame face = Put(new FaceFrame(kit, held.Who, Face, tip: tip), 3, 8, Face, Face);
        face.Locks(kit);
        face.Wears(new(kit.Book.Say(Line.Of("report/level", ("level", Amount.Of(held.Level)))), Colours.Ink, Colours.OnDark), isAbove: false);
        float left = Face + 16;
        Put(new Icon(kit, Signs.Numbers + lacks, null), left + (Wide - left - Lacking) / 2, 8, Lacking, Lacking);
        OutOf(held.Has, held.Lacks, TextSize.Plain, TextSize.Small, left, 52, 34, Colours.Bad);
    }
}
