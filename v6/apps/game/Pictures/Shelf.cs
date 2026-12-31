using Godot;

namespace Misfits.Game.Pictures;

/// <summary>The open pictures. Those nobody needs now stay as long as there is room; the one unused longest goes first.</summary>
internal sealed class Shelf
{
    private sealed record Place(Copy Copy, Texture2D Texture, long Bytes);

    private readonly Dictionary<Copy, LinkedListNode<Place>> _places = [];
    private readonly LinkedList<Place> _longestUnusedFirst = new();

    public long Bytes { get; private set; }

    public int Count => _places.Count;

    public bool Has(Copy copy) => _places.ContainsKey(copy);

    public void Put(Copy copy, Texture2D texture, long bytes)
    {
        _places.Add(copy, _longestUnusedFirst.AddLast(new Place(copy, texture, bytes)));
        Bytes += bytes;
    }

    /// <summary>The wished copy, or else the one nearest to it: rather too large than too small.</summary>
    public (Copy Copy, Texture2D Texture)? Nearest(Copy wished)
    {
        for (var shrink = wished.Shrink; shrink >= 1; shrink /= 2)
            if (_places.TryGetValue(wished with { Shrink = shrink }, out var sharp))
                return (sharp.Value.Copy, sharp.Value.Texture);
        for (var shrink = wished.Shrink * 2; shrink <= Copy.Smallest; shrink *= 2)
            if (_places.TryGetValue(wished with { Shrink = shrink }, out var coarse))
                return (coarse.Value.Copy, coarse.Value.Texture);
        return null;
    }

    public void Use(Copy copy)
    {
        if (!_places.TryGetValue(copy, out var place))
            return;
        _longestUnusedFirst.Remove(place);
        _longestUnusedFirst.AddLast(place);
    }

    /// <summary>Lets go of what isn't in use until everything fits.</summary>
    public void Fit(long most, IReadOnlySet<Copy> inUse)
    {
        for (var place = _longestUnusedFirst.First; Bytes > most && place is not null;)
        {
            var next = place.Next;
            if (!inUse.Contains(place.Value.Copy))
            {
                _longestUnusedFirst.Remove(place);
                _places.Remove(place.Value.Copy);
                Bytes -= place.Value.Bytes;
                place.Value.Texture.Dispose();
            }
            place = next;
        }
    }
}
