using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Type = Misfits.Game.Kit.Type;

namespace Misfits.Game.Board;

/// <summary>A chance as a ring that fills from the top (picture quest-2-assignment), its number in the middle, and under it a word or a sign.</summary>
internal sealed partial class Gauge : Control
{
    public const float Wide = 156;
    // Its groove is what fills.
    private const float Round = Wide * 142 / 360, Thick = 11, Swings = .6f;
    private static readonly Color Green = new("#6fc22c"), Amber = new("#fb851c"), Red = new("#f54632");
    // As in v5: from which chance to win on each is said.
    private static readonly (float From, string Says, Color Colour)[] Odds = [(.9f, "board/odds/sure", Green), (.7f, "board/odds/good", Green), (.4f, "board/odds/risky", Amber), (0, "board/odds/deadly", Red)];
    private readonly KitTools _kit;
    private readonly bool _isToWin;
    private float _stands = -1;
    private float? _goes;
    private bool _isKnown;

    /// <param name="sign">Under the number. None: how good the chance to win is, in a word.</param>
    public Gauge(KitTools kit, string? sign, Line name)
    {
        (_kit, _isToWin) = (kit, sign is null);
        (Size, CustomMinimumSize, MouseFilter) = (new(Wide, Wide), new(Wide, Wide), MouseFilterEnum.Pass);
        AddChild(new Ornament(kit, "ring-gauge") { Size = Size, ShowBehindParent = true });
        if (sign is not null) AddChild(new Icon(kit, sign, null) { CustomMinimumSize = Vector2.Zero, Position = new(Wide / 2 - 20, Wide / 2 + 8), Size = new(40, 40) });
        this.Tells(kit, new Tip(name));
    }

    /// <param name="chance">None: it is still being worked out.</param>
    /// <param name="isKnown">No: the last one stands on, paler.</param>
    public void Show(Share? chance, bool isKnown)
    {
        (_goes, _isKnown) = (chance is { } known ? (float)known.Parts / Share.Whole : null, isKnown);
        if (_stands < 0 && _goes is { } first) _stands = first;
        QueueRedraw();
    }

    public override void _Process(double delta)
    {
        if (_goes is not { } to || Mathf.IsEqualApprox(_stands, to)) return;
        _stands = Mathf.MoveToward(_stands, to, (float)delta / Swings);
        QueueRedraw();
    }

    public override void _Draw()
    {
        float pale = _isKnown ? 1 : .55f;
        if (_goes is not { } goes)
        {
            Write("…", TextSize.Title, 6);
            return;
        }
        (_, string says, Color colour) = Odds.First(one => goes >= one.From);
        if (!_isToWin) colour = Red;
        if (_stands > 0) DrawArc(Size / 2, Round, -MathF.PI / 2, -MathF.PI / 2 + MathF.Tau * _stands, 72, colour with { A = pale }, Thick, antialiased: true);
        Write(NoticeCard.Percent(new((int)MathF.Round(Share.Whole * _stands))), TextSize.Heading, 6);
        if (_isToWin) Write(_kit.Book.Say(Line.Of(says)), TextSize.Small, 30);

        void Write(string text, TextSize size, float down) => DrawString(Type.Of(Weight.Heavy), new(0, Size.Y / 2 + down), text, HorizontalAlignment.Center, Size.X, (int)size, Colours.OnDark with { A = pale });
    }
}
