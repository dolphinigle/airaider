using Godot;
using Misfits.Media;

namespace Misfits.Game.Pictures;

/// <summary>
/// The one loader of pictures. A screen names a key and how large it draws it; reading, opening and handing over to the graphics card happen beside the game, and only
/// a few megabytes a frame are taken in. All open pictures share one limit.
/// </summary>
public sealed partial class PictureLoader(IMediaSource files, PictureLimits limits) : Node
{
    private readonly Opener _opener = new(files, Math.Max(1, System.Environment.ProcessorCount - 2), limits.Opening);
    private readonly Shelf _shelf = new();
    private readonly List<Picture> _held = [];
    private readonly List<Ahead> _ahead = [];
    private readonly HashSet<Copy> _broken = [];
    private HashSet<Copy> _needed = [];
    private Texture2D? _standIn;
    private bool _plan;

    /// <summary>What all open pictures take now.</summary>
    public long Bytes => _shelf.Bytes;

    /// <summary>Whether everything on the screen is as sharp as it should be.</summary>
    public bool IsComplete => !_plan && _held.TrueForAll(p => _shelf.Has(new Copy(p.Key, p.Shrink)) || _broken.Contains(new Copy(p.Key, p.Shrink)));

    public bool Has(string key) => files.Find(key) is not null;

    /// <summary>Lets go of everything that isn't on the screen, for tests that want to see it opened anew.</summary>
    internal void Forget() => _shelf.Fit(0, _held.Select(p => p.Shown).ToHashSet());

    /// <summary>A picture to be drawn at once, or as soon as it is open.</summary>
    public Picture Show(string key, float drawn) => Hold(key, drawn, kept: false);

    /// <summary>A picture that must be there whenever it is wanted: the pieces the interface is made of.</summary>
    public Picture Keep(string key, float drawn) => Hold(key, drawn, kept: true);

    /// <summary>Opens pictures before they are wanted, after everything that is on the screen.</summary>
    public Ahead Fetch(IEnumerable<string> keys, float drawn)
    {
        var shrink = Copy.ShrinkFor(drawn);
        var copies = new Dictionary<Copy, long>();
        foreach (var key in keys)
            if (files.Find(key) is { } file)
                copies.TryAdd(new Copy(key, shrink), Copy.Bytes(file.Width, file.Height, shrink));
        var ahead = new Ahead(this, copies);
        _ahead.Add(ahead);
        Plan();
        return ahead;
    }

    public override void _Process(double delta)
    {
        if (_plan)
            MakePlan();
        for (var handed = 0L; handed < limits.Frame && _opener.TryTake(out var opened);)
            handed += Take(opened);
        if (_shelf.Bytes > limits.Open)
            _shelf.Fit(limits.Open, _needed.Concat(_held.Select(p => p.Shown)).ToHashSet());
    }

    public override void _ExitTree()
    {
        _opener.Want([]);
        _shelf.Fit(0, new HashSet<Copy>());
    }

    internal void Plan() => _plan = true;

    internal bool IsOpen(Copy copy) => _shelf.Has(copy) || _broken.Contains(copy);

    internal void LetGo(Picture picture)
    {
        _held.Remove(picture);
        Plan();
    }

    internal void LetGo(Ahead ahead)
    {
        _ahead.Remove(ahead);
        Plan();
    }

    private Picture Hold(string key, float drawn, bool kept)
    {
        if (files.Find(key) is not { } file)
        {
            GD.PushError($"There is no picture {key}.");
            var missing = new Picture(this, key, Vector2I.One, drawn, kept);
            missing.Show(default, StandIn());
            return missing;
        }
        var picture = new Picture(this, key, new Vector2I(file.Width, file.Height), drawn, kept);
        ShowNearest(picture);
        _held.Add(picture);
        Plan();
        return picture;
    }

    /// <summary>Decides anew what should be open and in which order it is opened: the largest on the screen first, then what was asked for ahead.</summary>
    private void MakePlan()
    {
        _plan = false;
        var shrinks = Budget.Shrinks([.. _held.Select(p => new Wish(p.Key, p.Size.X, p.Size.Y, p.Drawn, p.Kept))], limits.Open);
        for (var i = 0; i < shrinks.Length; i++)
            _held[i].Allow(shrinks[i]);
        var seen = _held.OrderByDescending(p => p.Size.X * p.Size.Y * p.Drawn * p.Drawn).ToList();
        _needed = [.. seen.Select(p => new Copy(p.Key, p.Shrink))];
        foreach (var copy in _needed)
            _shelf.Use(copy);
        foreach (var picture in seen)
            ShowNearest(picture);
        _opener.Want(First(seen).Concat(_needed).Concat(Room()).Where(copy => !IsOpen(copy)).Distinct());
    }

    /// <summary>For whatever shows nothing yet, its small copy: it is there in a few thousandths of a second.</summary>
    private IEnumerable<Copy> First(List<Picture> seen) => seen
        .Where(p => p.Texture is null && p.Shrink < 4 && files.Find(Keys.Small + p.Key) is not null)
        .Select(p => new Copy(p.Key, 4));

    /// <summary>What was asked for ahead, as far as it fits beside what is on the screen.</summary>
    private IEnumerable<Copy> Room()
    {
        var room = limits.Open - _held.DistinctBy(p => new Copy(p.Key, p.Shrink)).Sum(p => Copy.Bytes(p.Size.X, p.Size.Y, p.Shrink));
        foreach (var (copy, bytes) in _ahead.SelectMany(a => a.Copies))
        {
            if (_needed.Contains(copy))
                continue;
            if ((room -= bytes) < 0)
                yield break;
            _shelf.Use(copy);
            yield return copy;
        }
    }

    private void ShowNearest(Picture picture)
    {
        if (_shelf.Nearest(new Copy(picture.Key, picture.Shrink)) is var (copy, texture))
            picture.Show(copy, texture);
    }

    /// <summary>Hands an opened picture to the graphics card, unless nobody waits for it any more; returns the bytes it took.</summary>
    private long Take(Opened opened)
    {
        if (opened.Texture is null)
            _broken.Add(opened.Copy);
        else if (!_shelf.Has(opened.Copy) && IsWanted(opened.Copy))
            _shelf.Put(opened.Copy, opened.Texture, opened.Bytes);
        else
        {
            opened.Texture.Dispose();
            return 0;
        }
        foreach (var picture in _held.Where(p => p.Key == opened.Copy.Key))
            if (opened.Texture is not null)
                ShowNearest(picture);
            else if (picture.Texture is null)
                picture.Show(default, StandIn());
        return opened.Bytes;
    }

    private bool IsWanted(Copy copy) =>
        _needed.Contains(copy) || _held.Exists(p => p.Key == copy.Key && p.Texture is null) || _ahead.Exists(a => a.Copies.ContainsKey(copy));

    /// <summary>A plain grey field, for a picture that is missing or broken.</summary>
    private Texture2D StandIn()
    {
        if (_standIn is null)
        {
            using var grey = Image.CreateEmpty(1, 1, false, Image.Format.Rgba8);
            grey.Fill(Colors.Gray);
            _standIn = ImageTexture.CreateFromImage(grey);
        }
        return _standIn;
    }
}
