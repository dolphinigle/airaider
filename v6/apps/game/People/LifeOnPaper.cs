using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;

namespace Misfits.Game.People;

/// <summary>At the foot of somebody's own paper: how they lived before, and at its right end what they are like. Both only tell, so they are small and grey (concept-art.md).</summary>
internal sealed partial class LifeOnPaper : Control
{
    private const float LikeHigh = 32, LikeWide = 300;
    private readonly KitTools _kit;
    private readonly Words _life = new("", TextSize.Plain) { Wraps = true, Ink = Colours.Faint, Glow = Colours.Paper }, _like = new("", TextSize.Plain) { Ink = Colours.Faint, GivesWay = true, Align = HorizontalAlignment.Right, Glow = Colours.Paper };

    public LifeOnPaper(KitTools kit)
    {
        (_kit, MouseFilter) = (kit, MouseFilterEnum.Ignore);
        foreach (Words words in new[] { _life, _like }) AddChild(words);
        Resized += Lay;
    }

    public override void _Ready() => Lay();

    public void Show(string life, Line like) => (_life.Text, _like.Text) = (life, _kit.Book.Say(like));

    private void Lay()
    {
        _life.Size = new(Size.X, Size.Y - LikeHigh);
        (_like.Position, _like.Size) = (new(Size.X - LikeWide, Size.Y - LikeHigh), new(LikeWide, LikeHigh));
    }
}
