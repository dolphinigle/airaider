using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.People.Captives;

/// <summary>The captive picked in the list, large: every fact, how far they obey with the two buttons for it, and the four things that can become of them.</summary>
internal sealed partial class CaptiveSheet : LargePaper
{
    private const float ButtonHigh = 78, Gap = 10, BarHigh = 46, Shape = 4 / 3f, FactsHigh = 218;
    private readonly Toggle _first, _rests;
    private readonly DeedButton _sells, _free, _thrall, _merc;
    private CaptiveDeedsView? _of;

    /// <param name="teaches">To the teaching screen, with this lesson.</param>
    public CaptiveSheet(KitTools kit, Action<Command> does, Action<LessonAsked> teaches) : base(kit)
    {
        _first = new(kit, "buttons/train-first", Line.Of("people/train-first"), () => does(_of!.Of.First)) { HasEdge = true };
        _rests = new(kit, "buttons/keep-no-training", Line.Of("people/no-training"), () => { if (_of!.Of.Rest is { } rest) does(rest); }) { HasEdge = true };
        _sells = new(kit, () => does(_of!.Of.Sale.Does));
        _free = new(kit, () => does(_of!.Free));
        _thrall = new(kit, () => teaches(new(Person!.Unit, new LessonWish.Become(Units.Standing.Thrall))));
        _merc = new(kit, () => teaches(new(Person!.Unit, new LessonWish.Become(Units.Standing.Merc))));
        foreach (Control part in new Control[] { _first, _rests, _sells, _free, _thrall, _merc }) AddChild(part);
    }

    public void Show(CaptiveDeedsView of)
    {
        if (of == _of) return;
        _of = of;
        Show(of.Of.Who, SortBy.Level, isPicked: false);
        Again();
    }

    protected override void Lay(PersonView person)
    {
        CaptiveDeedsView of = _of!;
        float foot = Size.Y - 2 * ButtonHigh - 2 * Gap, facts = foot - BarHigh - 2 * Gap - FactsHigh, x = Broad + 18, wide = Size.X - Broad - 36;
        Head(person, new(Broad, 0, Size.X - Broad, Math.Min((Size.X - Broad) * Shape, facts - Gap)));
        Facts(person, new(x, facts, wide, FactsHigh));
        LayObeying(of.Of, new(x, foot - BarHigh - Gap, wide, BarHigh));

        _sells.Show(SaleButton.Of(of.Of, "buttons/sell"), of.Of.Sale.WhyNot);
        _free.Show(new(of.GoesFree ? Line.Of("people/goes-free") : Line.Of("people/let-go"), "buttons/let-go", null, null, Deed.Plain, of.GoesFree), of.WhyNotFree);
        _thrall.Show(Becoming(of.Thrall, Line.Of("teaching/make-a-thrall"), "buttons/make-a-thrall"), of.Thrall.WhyNot);
        _merc.Show(Becoming(of.Merc, Line.Of("teaching/win-over"), "buttons/win-over"), of.Merc.WhyNot);
        DeedButton[] all = [_sells, _free, _thrall, _merc];
        float each = (wide - Gap) / 2;
        for (int i = 0; i < all.Length; i++) (all[i].Position, all[i].Size) = (new(x + i % 2 * (each + Gap), foot + i / 2 * (ButtonHigh + Gap)), new(each, ButtonHigh));
    }

    private void LayObeying(ObeyingView of, Rect2 where)
    {
        bool isTrained = of.IsTrained;
        float buttons = isTrained ? 0 : 2 * (where.Size.Y + 6), high = where.Size.Y;
        Sign(Signs.Numbers + "obedience", Line.Of("people/obedience"), new(where.Position, high, high));
        Rect2 bar = new(where.Position.X + high + 8, where.Position.Y + 7, where.Size.X - high - 8 - buttons, high - 14);
        Under.Ruler(bar, (of.Has / of.Needs).AsShare(), Colours.Good, (of.ThisWeek / of.Needs).AsShare());
        Line says = isTrained ? Line.Of("people/obeys") : of.Weeks is { } weeks ? Line.Of("people/trained-in", ("weeks", Amount.Of(weeks))) : Line.Of("people/waits");
        Under.Text(Say(says), bar, 19, isTrained ? Colours.Card : Colours.Ink, Weight.Bold, HorizontalAlignment.Center);
        (_first.Visible, _rests.Visible) = (!isTrained, !isTrained);
        (_first.IsOn, _rests.IsOn) = (of.IsFirst, of.Rests);
        _first.WhyNot = _rests.WhyNot = of.WhyNot is { } why ? [why] : [];
        (_first.Position, _first.Size) = (new(where.End.X - buttons + 6, where.Position.Y), new(high, high));
        (_rests.Position, _rests.Size) = (new(where.End.X - high, where.Position.Y), new(high, high));
    }

    private static DeedButton.Says Becoming(BecomeView becomes, Line deed, string sign) =>
        new(deed, sign, becomes.Weeks is null ? null : "time/weeks-left", becomes.Weeks is { } weeks ? Line.Of("people/recovers-in", ("weeks", Amount.Of(weeks))) : null, Deed.Plain);
}
