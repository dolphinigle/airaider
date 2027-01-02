using Misfits.Core;

namespace Misfits.Units;

/// <summary>What can be drawn or recorded for one person alone: the portrait with its faces, the moving figures, the voice.</summary>
public enum DrawnPart { Portrait, Figures, Voice }

/// <summary>The new one takes the place of the old.</summary>
public sealed record KeepLook(Id<Unit> Unit, DrawnPart Part) : Command;

/// <summary>The old one stays, and the new one is forgotten.</summary>
public sealed record DropLook(Id<Unit> Unit, DrawnPart Part) : Command;

/// <summary>Back to what the game has for them, or again to their own, which stays kept meanwhile.</summary>
public sealed record WearLook(Id<Unit> Unit, DrawnPart Part, bool TheirOwn) : Command;

public static class DrawnForOne
{
    internal static void Add(Registry to)
    {
        Describing.Of<KeepLook>(to, keep => keep.Unit, (reading, keep) => WhyNothingWaits(reading, keep.Unit, keep.Part), (change, keep) =>
        {
            change.PutPiece(keep.Unit, keep.Part, new(change.Now.PieceOf(keep.Unit, keep.Part)!.Waiting, null));
            if (keep.Part != DrawnPart.Figures) return;
            change.Hear(keep.Unit, Live);
            change.See(keep.Unit, seen => new(seen.Waiting ?? seen.Drawn, Waiting: null, seen.Written == seen.Waiting ? null : seen.Written));
        });
        Describing.Of<DropLook>(to, drop => drop.Unit, (reading, drop) => WhyNothingWaits(reading, drop.Unit, drop.Part), (change, drop) =>
        {
            change.PutPiece(drop.Unit, drop.Part, change.Now.PieceOf(drop.Unit, drop.Part)! with { Waiting = null });
            if (drop.Part != DrawnPart.Figures) return;
            change.Hear(drop.Unit, heard => heard with { Waiting = new() });
            change.See(drop.Unit, seen => seen with { Waiting = null });
        });
        Describing.Of<WearLook>(to, wear => wear.Unit,
            (reading, wear) => reading.PieceOf(wear.Unit, wear.Part)?.Kept is null ? Refusal.Because("units/nothing-drawn") : null,
            (change, wear) => change.SetAside(wear.Unit, wear.Part, !wear.TheirOwn));
    }

    /// <summary>The file that shows them, or lets them be heard. None: what the game has for them, also where the file is missing.</summary>
    public static int? DrawnOf(this Reading reading, Id<Unit> unit, DrawnPart part) => reading.PieceOf(unit, part) is { IsSetAside: false, Kept: { } file } ? file : null;

    /// <summary>What they have of their own, worn or not, and what waits beside it.</summary>
    public static DrawnPiece? PieceOf(this Reading reading, Id<Unit> unit, DrawnPart part) => reading.Row(UnitState.Drawn.Table, unit) is not { } own ? null : part switch
    {
        DrawnPart.Portrait => own.Portrait,
        DrawnPart.Figures => own.Figures,
        _ => own.Voice,
    };

    internal static void PutPiece(this Change change, Id<Unit> unit, DrawnPart part, DrawnPiece? piece)
    {
        DrawnPieces own = change.Now.Row(UnitState.Drawn.Table, unit) ?? new();
        if (piece is { Kept: null, Waiting: null }) piece = null;
        own = part switch
        {
            DrawnPart.Portrait => own with { Portrait = piece },
            DrawnPart.Figures => own with { Figures = piece },
            _ => own with { Voice = piece },
        };
        if (own == new DrawnPieces()) change.Drop(UnitState.Drawn, unit);
        else change.Put(UnitState.Drawn, unit, own);
    }

    internal static void SetAside(this Change change, Id<Unit> unit, DrawnPart part, bool isSetAside)
    {
        if (change.Now.PieceOf(unit, part) is { } piece) change.PutPiece(unit, part, piece with { IsSetAside = isSetAside });
    }

    /// <summary>For whoever is gone for good: their page still shows their face, but nobody draws them again.</summary>
    internal static void KeepOnlyThePortrait(this Change change, Id<Unit> unit)
    {
        change.PutPiece(unit, DrawnPart.Figures, null);
        change.PutPiece(unit, DrawnPart.Voice, null);
        change.PutPiece(unit, DrawnPart.Portrait, change.Now.PieceOf(unit, DrawnPart.Portrait) is { } portrait ? portrait with { Waiting = null } : null);
        OwnWords own = change.Now.OwnWordsOf(unit);
        change.PutWords(unit, new(own.Texts.RemoveRange(own.Texts.Keys.Where(text => change.Now.Def(text).IsToDrawFrom)), own.Lines) { Colours = own.Colours });
    }

    // A figure whose pose is new brings its sound; where it was drawn again from the same words, the player's own pick stays.
    private static HeardFigures Live(HeardFigures heard) => new(
        Picked: heard.Picked.Only(figure => IsNone(heard.Waiting, figure)),
        Drawn: heard.Waiting.Over(heard.Drawn),
        Waiting: new(),
        Written: heard.Written.Only(figure => heard.Written.Only(one => one == figure) != heard.Waiting.Only(one => one == figure)));

    private static bool IsNone(OwnSounds sounds, Figure figure) => sounds.Only(one => one == figure) == new OwnSounds();

    private static Refusal? WhyNothingWaits(Reading reading, Id<Unit> unit, DrawnPart part) => reading.PieceOf(unit, part)?.Waiting is null ? Refusal.Because("units/nothing-waits") : null;
}
