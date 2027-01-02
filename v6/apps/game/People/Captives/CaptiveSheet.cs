using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Views;

namespace Misfits.Game.People.Captives;

/// <summary>The captive picked in the list, large: every fact, and under them what can become of them.</summary>
internal sealed partial class CaptiveSheet : LargePaper
{
    private const float Gap = 10, Shape = 4 / 3f, FactsHigh = 218;
    private readonly CaptiveDeeds _deeds;
    private CaptiveDeedsView? _of;

    /// <param name="teaches">To the teaching screen, with this lesson.</param>
    public CaptiveSheet(KitTools kit, Action<Command> does, Action<LessonAsked> teaches) : base(kit) => AddChild(_deeds = new(kit, does, teaches));

    public void Show(CaptiveDeedsView of)
    {
        if (of == _of) return;
        _of = of;
        _deeds.Show(of);
        Show(of.Of.Who, SortBy.Level, isPicked: false, isOther: true);
    }

    protected override void Lay(PersonView person)
    {
        float deeds = Size.Y - CaptiveDeeds.High - Gap, facts = deeds - Gap - FactsHigh, x = Broad + 18, wide = Size.X - Broad - 36;
        Head(person, new(Broad, 0, Size.X - Broad, Math.Min((Size.X - Broad) * Shape, facts - Gap)));
        Facts(person, new(x, facts, wide, FactsHigh));
        (_deeds.Position, _deeds.Size) = (new(x, deeds), new(wide, CaptiveDeeds.High));
    }
}
