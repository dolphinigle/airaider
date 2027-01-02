using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Quests;
using Misfits.Views;

namespace Misfits.Game.Board;

/// <summary>All the week's quests in one row, each large enough to be read. Where there are more than fit, the wheel and two arrows at the right end move them.</summary>
internal sealed partial class QuestTabs : Control
{
    private const float Gap = 10, Glow = 12, Arrow = 42, Each = QuestTab.Wide + Gap;
    private const double Moves = .15;
    private readonly KitTools _kit;
    private readonly Action<Id<Quest>> _picks;
    private readonly Control _sight = new() { ClipContents = true, MouseFilter = MouseFilterEnum.Pass }, _row = new() { MouseFilter = MouseFilterEnum.Pass };
    private readonly SignButton _back, _on;
    private Seq<(QuestNotice Notice, QuestChance? Chance)> _all = [];
    private Id<Quest>? _picked;
    private float _place;

    public QuestTabs(KitTools kit, Action<Id<Quest>> picks)
    {
        (_kit, _picks, MouseFilter) = (kit, picks, MouseFilterEnum.Pass);
        _back = new(kit, "arrow", Line.Of("board/tabs/back"), () => GoTo(_place - Fits * Each), Arrow);
        _on = new(kit, "arrow", Line.Of("board/tabs/on"), () => GoTo(_place + Fits * Each), Arrow) { IsMirrored = true };
        _sight.AddChild(_row);
        foreach (Control part in new Control[] { _sight, _back, _on }) AddChild(part);
        Resized += Place;
    }

    public void Show(Seq<(QuestNotice Notice, QuestChance? Chance)> all, Id<Quest> picked)
    {
        bool isOther = _picked != picked;
        if (!isOther && _all == all) return;
        (_all, _picked) = (all, picked);
        foreach (Node old in _row.GetChildren()) old.QueueFree();
        foreach ((int at, (QuestNotice notice, QuestChance? chance)) in all.AsEnumerable().Index())
            _row.AddChild(new QuestTab(_kit, notice, chance, notice.Id == picked, () => _picks(notice.Id)) { Position = new(Glow + at * Each, Glow) });
        Place();
        if (isOther) Reveal(all.AsEnumerable().Index().FirstOrDefault(one => one.Item.Notice.Id == picked).Index);
    }

    public override void _GuiInput(InputEvent happened)
    {
        if (happened is not InputEventMouseButton { Pressed: true } button || Farthest <= 0) return;
        float by = button.ButtonIndex switch { MouseButton.WheelUp or MouseButton.WheelLeft => -Each, MouseButton.WheelDown or MouseButton.WheelRight => Each, _ => 0 };
        if (by == 0) return;
        GoTo(_place + by);
        AcceptEvent();
    }

    private int Fits => Math.Max(1, (int)((_sight.Size.X - 2 * Glow) / Each));
    private float Farthest => Math.Max(0, _all.Count * Each - Gap + 2 * Glow - _sight.Size.X);

    private void Reveal(int at) => GoTo(Math.Clamp(_place, (at + 1) * Each - Gap + 2 * Glow - _sight.Size.X, at * Each));

    private void GoTo(float place)
    {
        _place = Math.Clamp(place, 0, Farthest);
        if (IsInsideTree()) _row.CreateTween().TweenProperty(_row, "position:x", -_place, Moves).SetTrans(Tween.TransitionType.Cubic).SetEase(Tween.EaseType.Out);
        else _row.Position = new(-_place, 0);
        (_back.WhyNot, _on.WhyNot) = (_place <= 0 ? [Line.Of("board/tabs/first")] : [], _place >= Farthest ? [Line.Of("board/tabs/last")] : []);
    }

    private void Place()
    {
        bool isMore = _all.Count * Each - Gap + 2 * Glow > Size.X;
        (_back.Visible, _on.Visible) = (isMore, isMore);
        _sight.Size = new(Size.X - (isMore ? Arrow + Gap : 0), Size.Y);
        _row.Size = new(_all.Count * Each + 2 * Glow, Size.Y);
        (_back.Position, _back.Size) = (new(Size.X - Arrow, Glow + 6), new(Arrow, Arrow));
        (_on.Position, _on.Size) = (new(Size.X - Arrow, Glow + 14 + Arrow), new(Arrow, Arrow));
        GoTo(_place);
    }
}
