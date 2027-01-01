using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.People.Captives;

/// <summary>A captive in rows: skills, how far they obey with the weeks under it, and the price, which is the button (point 3459). Who ran away has the way to the quest there.</summary>
internal sealed partial class CaptiveRow : ListRow
{
    private const float ButtonWide = 168, BarWide = 104, Gap = 10;
    private readonly Func<Id<Unit>, ObeyingView?> _of;
    private readonly DeedButton _button;

    /// <param name="of">What is known of them as a captive.</param>
    /// <param name="catches">To the quest for whoever ran away.</param>
    public CaptiveRow(KitTools kit, Action<PersonView> picks, Func<Id<Unit>, ObeyingView?> of, Action<Command> does, Action catches) : base(kit, picks)
    {
        _of = of;
        _button = new(kit, () =>
        {
            if (of(Person!.Unit) is not { } captive) return;
            if (captive.Who.Stamp?.Kind == StampKind.Away) catches();
            else does(captive.Sale.Does);
        });
        AddChild(_button);
    }

    protected override void LayOwn(PersonView person)
    {
        float button = Size.X - Inset - ButtonWide, bar = button - Gap - BarWide, high = High - 2 * Inset;
        Skills(person, new(From, Inset, bar - Gap - From, high), 74);
        (_button.Position, _button.Size) = (new(button, Inset), new(ButtonWide, high));
        if (_of(person.Unit) is not { } captive) return;
        bool isAway = person.Stamp?.Kind == StampKind.Away;
        if (isAway) _button.Show(new(Line.Of("people/catch"), null, person.Stamp!.Weeks is null ? null : "time/weeks-left", person.Stamp.Weeks is { } left ? RecoveryBlock.WeeksOf(left) : null, Deed.Loss), whyNot: null);
        else _button.Show(SaleButton.Of(captive, sign: null), captive.Sale.WhyNot);
        Under.Ruler(new(bar, Inset + 14, BarWide, 22), (captive.Has / captive.Needs).AsShare(), isAway ? Colours.Faint : Colours.Good, (captive.ThisWeek / captive.Needs).AsShare());
        if (captive.Weeks is not { } weeks) return;
        Sign("time/weeks-left", Line.Of("people/until-obeys"), new(bar + 20, Inset + 42, 30, 30));
        Under.Text($"{weeks}", new(bar + 56, Inset + 42, 40, 30), 22, Colours.Ink);
    }
}
