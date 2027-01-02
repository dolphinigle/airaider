using Godot;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Tree;

/// <summary>The company's flag on its pole in the middle of the tree, from which everything starts: a woodcut, its white cloth printed with the company's design (points 4620, 4622).</summary>
internal sealed partial class TreeFlag : Control
{
    /// <summary>The flag's picture with its pole: 1017 x 680.</summary>
    public static readonly Vector2 Whole = new(170 * 1017 / 680f, 170);
    /// <summary>It is drawn so much smaller than its pictures are.</summary>
    private const float Detail = .3f;
    private readonly LargeFlag _cloth;

    /// <param name="Lies">Where the cloth lies, in shares of the whole picture.</param>
    /// <param name="High">The cloth's picture, its height for its width.</param>
    /// <param name="Edges">The cloth's upper and lower edge.</param>
    private sealed record Cloth(float[] Lies, float High, float[][] Edges);

    public TreeFlag(KitTools kit)
    {
        Cloth cloth = kit.Tables.Read<Cloth>("tree/flag-cloth");
        (Size, MouseFilter) = (Whole, MouseFilterEnum.Ignore);
        AddChild(new PictureBox(kit, "tree/flag") { Size = Whole });
        _cloth = new(kit, new("tree/cloth", cloth.Edges, cloth.High), Whole.X * cloth.Lies[2], Detail);
        _cloth.Position = Whole * new Vector2(cloth.Lies[0], cloth.Lies[1]) - _cloth.Corner;
        AddChild(_cloth);
    }

    public void Show(FlagView flag) => _cloth.Show(flag);
}
