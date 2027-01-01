using Godot;

namespace Misfits.Game.Fort.Page.Inside;

/// <summary>Where everything lies on the sheet of a building that makes goods. It never scrolls: with more tiles and goods each gets smaller, and only past that the tiles have pages.</summary>
internal sealed class TilesPlan
{
    public const float SumHigh = 58, TogglesHigh = 84, FootHigh = 98, Gap = 10;
    private const float BetweenTiles = 7, BetweenGoods = 6, LeastGood = 52, MostGood = 80;
    private const int FewGoods = 8;
    /// <summary>Four in a row up to twelve tiles, then eight (point 2649); more only where there would be no room.</summary>
    private static readonly (int InARow, int Most)[] Rows = [(4, 12), (5, 15), (6, 18), (8, int.MaxValue), (10, int.MaxValue)];

    private readonly float _tileTop, _tile;
    private readonly int _inARow, _goodsInARow;
    private readonly float _goodsTop, _goodHigh, _goodWide;

    /// <param name="tiles">With those for sale.</param>
    public TilesPlan(int tiles, int goods, bool hasToggles, Vector2 size)
    {
        Toggles = new(0, SumHigh, size.X, hasToggles ? TogglesHigh : 0);
        Foot = new(0, size.Y - FootHigh, size.X, FootHigh);
        _tileTop = Toggles.End.Y + Gap;
        _goodsInARow = goods <= FewGoods ? 2 : 3;
        int rows = (goods + _goodsInARow - 1) / _goodsInARow;
        float free = Foot.Position.Y - Gap - _tileTop, least = rows * LeastGood + Gap;
        foreach ((int inARow, int most) in Rows)
        {
            if (tiles > most) continue;
            (_inARow, _tile) = (inARow, (size.X - (inARow - 1) * BetweenTiles) / inARow);
            if (RowsOf(tiles) * (_tile + BetweenTiles) + least <= free) break;
        }
        int fit = Math.Max(1, (int)((free - least) / (_tile + BetweenTiles)));
        OnAPage = Math.Min(RowsOf(tiles), fit) * _inARow;
        _goodsTop = _tileTop + Math.Min(RowsOf(tiles), fit) * (_tile + BetweenTiles) + Gap - BetweenTiles;
        _goodHigh = Math.Min(MostGood, (Foot.Position.Y - Gap - _goodsTop) / Math.Max(1, rows));
        _goodWide = (size.X - (_goodsInARow - 1) * BetweenGoods) / _goodsInARow;
    }

    public Rect2 Toggles { get; }
    /// <summary>What the goods are made of; in its place the wishes for the good that is picked.</summary>
    public Rect2 Foot { get; }
    /// <summary>How many tiles are seen at once.</summary>
    public int OnAPage { get; }
    public int InARow => _inARow;
    public Rect2 Tiles => new(0, _tileTop, (_tile + BetweenTiles) * _inARow - BetweenTiles, _goodsTop - _tileTop);

    public Rect2 Tile(int at) => new(at % _inARow * (_tile + BetweenTiles), at / _inARow * (_tile + BetweenTiles), _tile, _tile);

    /// <summary>Which place lies there, of those seen. None: a gap.</summary>
    public int? TileAt(Vector2 at)
    {
        (int column, int row) = ((int)MathF.Floor(at.X / (_tile + BetweenTiles)), (int)MathF.Floor(at.Y / (_tile + BetweenTiles)));
        int place = row * _inARow + column;
        return column < 0 || row < 0 || column >= _inARow || place >= OnAPage || !Tile(place).HasPoint(at) ? null : place;
    }

    public Rect2 Good(int at) => new(at % _goodsInARow * (_goodWide + BetweenGoods), _goodsTop + at / _goodsInARow * _goodHigh, _goodWide, _goodHigh - 3);

    private int RowsOf(int tiles) => (tiles + _inARow - 1) / _inARow;
}
