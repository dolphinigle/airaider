using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.People.Captives;

/// <summary>How far a captive obeys, with the two buttons for it, and the four things that can become of them: the same beside the list and on their own page.</summary>
internal sealed partial class CaptiveDeeds : Control
{
    private const float ButtonHigh = 78, Gap = 10, BarHigh = 46;
    public const float High = BarHigh + 2 * (ButtonHigh + Gap);

    private readonly KitTools _kit;
    private readonly Printing _print = new();
    private readonly Icon _obedience;
    private readonly Toggle _first, _rests;
    private readonly DeedButton _sells, _free, _thrall, _merc;
    private CaptiveDeedsView? _of;

    /// <param name="teaches">To the teaching screen, with this lesson.</param>
    public CaptiveDeeds(KitTools kit, Action<Command> does, Action<LessonAsked> teaches)
    {
        (_kit, MouseFilter) = (kit, MouseFilterEnum.Ignore);
        _obedience = Icon.OfPicture(kit, $"icons/{Signs.Numbers}obedience", Line.Of("people/obedience"), new(0, 0, BarHigh, BarHigh));
        _first = new(kit, "buttons/train-first", Line.Of("people/train-first"), () => does(_of!.Of.First)) { HasEdge = true };
        _rests = new(kit, "buttons/keep-no-training", Line.Of("people/no-training"), () => { if (_of!.Of.Rest is { } rest) does(rest); }) { HasEdge = true };
        _sells = new(kit, () => does(_of!.Of.Sale.Does));
        _free = new(kit, () => does(_of!.Free));
        _thrall = new(kit, () => teaches(new(_of!.Of.Who.Unit, new LessonWish.Become(Units.Standing.Thrall))));
        _merc = new(kit, () => teaches(new(_of!.Of.Who.Unit, new LessonWish.Become(Units.Standing.Merc))));
        foreach (Control part in new Control[] { _print, _obedience, _first, _rests, _sells, _free, _thrall, _merc }) AddChild(part);
        Resized += Lay;
    }

    public void Show(CaptiveDeedsView of)
    {
        if (of == _of) return;
        _of = of;
        _sells.Show(SaleButton.Of(of.Of, "buttons/sell"), of.Of.Sale.WhyNot);
        _free.Show(new(of.GoesFree ? Line.Of("people/goes-free") : Line.Of("people/let-go"), "buttons/let-go", null, null, Deed.Plain, of.GoesFree), of.WhyNotFree);
        _thrall.Show(Becoming(of.Thrall, Line.Of("teaching/make-a-thrall"), "buttons/make-a-thrall"), of.Thrall.WhyNot);
        _merc.Show(Becoming(of.Merc, Line.Of("teaching/win-over"), "buttons/win-over"), of.Merc.WhyNot);
        Lay();
    }

    private void Lay()
    {
        if (_of is not { } of || Size.X <= 0) return;
        Obeying(of.Of);
        DeedButton[] all = [_sells, _free, _thrall, _merc];
        float each = (Size.X - Gap) / 2;
        for (int i = 0; i < all.Length; i++) (all[i].Position, all[i].Size) = (new(i % 2 * (each + Gap), BarHigh + Gap + i / 2 * (ButtonHigh + Gap)), new(each, ButtonHigh));
    }

    private void Obeying(ObeyingView of)
    {
        bool isTrained = of.IsTrained;
        float buttons = isTrained ? 0 : 2 * (BarHigh + 6);
        Rect2 bar = new(BarHigh + 8, 7, Size.X - BarHigh - 8 - buttons, BarHigh - 14);
        _print.Clear();
        _print.Ruler(bar, (of.Has / of.Needs).AsShare(), Colours.Good, (of.ThisWeek / of.Needs).AsShare());
        Line says = isTrained ? Line.Of("people/obeys") : of.Weeks is { } weeks ? Line.Of("people/trained-in", ("weeks", Amount.Of(weeks))) : Line.Of("people/waits");
        _print.Text(_kit.Book.Say(says), bar, 19, isTrained ? Colours.Card : Colours.Ink, Weight.Bold, HorizontalAlignment.Center);
        (_first.Visible, _rests.Visible) = (!isTrained, !isTrained);
        (_first.IsOn, _rests.IsOn) = (of.IsFirst, of.Rests);
        _first.WhyNot = _rests.WhyNot = of.WhyNot is { } why ? [why] : [];
        (_first.Position, _first.Size) = (new(Size.X - buttons + 6, 0), new(BarHigh, BarHigh));
        (_rests.Position, _rests.Size) = (new(Size.X - BarHigh, 0), new(BarHigh, BarHigh));
    }

    private static DeedButton.Says Becoming(BecomeView becomes, Line deed, string sign) =>
        new(deed, sign, becomes.Weeks is null ? null : "time/weeks-left", becomes.Weeks is { } weeks ? Line.Of("people/recovers-in", ("weeks", Amount.Of(weeks))) : null, Deed.Plain);
}
