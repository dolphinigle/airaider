using Godot;
using Misfits.Calendar;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Inside;

/// <summary>A building's room as large as its place allows, with everybody in it at their work. They are the fort's people, but none of them goes for a walk.</summary>
internal sealed partial class RoomStage : Control
{
    private static readonly Rect2 Frame = new(0, 0, FortLayout.RoomWide, FortLayout.RoomHigh);
    private readonly KitTools _kit;
    private readonly Furnishing _furnishing;
    private readonly Figures _figures;
    private Scene? _scene;
    private (RoomView Room, Key<Season> Season, bool IsClose, Vector2 Size)? _shown;
    private RoomView? _room;
    private Key<Season> _season;
    private bool _isClose;

    public RoomStage(KitTools kit)
    {
        (_kit, _furnishing, _figures, ClipContents, MouseFilter) = (kit, new(kit.Tables), new(kit.Tables), true, MouseFilterEnum.Ignore);
        Resized += Fill;
    }

    /// <param name="isClose">The people in it are what the page is about: they stand large before the room, not at its furniture.</param>
    public void Show(RoomView room, Key<Season> season, bool isClose)
    {
        (_room, _season, _isClose) = (room, season, isClose);
        Fill();
    }

    private void Fill()
    {
        if (_room is not { } room || Size.X <= 0 || Size.Y <= 0 || !IsInsideTree() || _shown == (room, _season, _isClose, Size)) return;
        _shown = (room, _season, _isClose, Size);
        _scene?.QueueFree();
        float scale = Math.Max(Size.X / Frame.Size.X, Size.Y / Frame.Size.Y), wide = Size.X / scale / Frame.Size.X;
        // Its sides may be cut off: everybody stands in what is seen, with what they work at.
        const float Beside = .03f;
        Furnished inside = _furnishing.Of(room, _season, Frame, ((1 - wide) / 2 + Beside, (1 + wide) / 2 - Beside));
        if (_isClose) inside = inside with { People = Close(room, Size / scale) };
        _scene = new(_kit, _figures, inside, _season) { Scale = new(scale, scale), Position = Size / 2 - Frame.GetCenter() * scale };
        AddChild(_scene);
        _scene.Look(Size, scale, GetViewport().GetStretchTransform().Scale.X);
    }

    /// <summary>In a row along the front, every other one a step further back (the sizes of the accepted mock, E-0776).</summary>
    private static IReadOnlyList<FortPerson> Close(RoomView room, Vector2 seen)
    {
        const float OfTheRoom = .7f, Tall = 190, Apart = .98f, MostApart = .41f, InFront = .955f, Behind = .905f;
        float step = Math.Min(MostApart, Apart / (room.People.Count + .3f));
        Vector2 from = Frame.GetCenter() - seen / 2;
        return [.. room.People.Index().OrderByDescending(one => one.Index % 2).Select(one => new FortPerson(one.Item, room.Where,
            from + seen * new Vector2(.5f + (one.Index - (room.People.Count - 1) / 2f) * step, one.Index % 2 == 0 ? InFront : Behind), OfTheRoom * seen.Y / Tall, IsMirrored: false))];
    }

    public override void _EnterTree() => Callable.From(Fill).CallDeferred();

    private sealed partial class Scene : Node2D
    {
        private readonly List<Pass> _passes = [];
        private readonly List<Dweller> _people = [];
        private readonly SkyPicture _sky;
        private double _time;

        public Scene(KitTools kit, Figures figures, Furnished inside, Key<Season> season)
        {
            AddChild(_sky = new(kit.Pictures, kit.Tables, season));
            RoomPicture picture = inside.Picture!;
            Lay([new(picture.Key, Furnishing.PictureOf(Frame), false, Colors.White)], "print");
            if (inside.Thing is { } thing) Lay([.. FortDrawing.Shown(new(thing))], "thing");
            foreach (FortPerson person in inside.People) _people.Add(new(kit.Pictures, figures, person));
            foreach (Dweller one in _people) AddChild(one.Shadow);
            foreach (Dweller one in _people) AddChild(one);
            if (picture.Front is { } front) Lay([new(front, Furnishing.PictureOf(Frame), false, Colors.White)], "print");
            Pose(0);

            void Lay(IReadOnlyList<Stroke> strokes, string look)
            {
                Pass pass = FortDrawing.Printed(kit.Pictures, strokes, look);
                _passes.Add(pass);
                AddChild(pass);
            }
        }

        public void Look(Vector2 page, float scale, float sharpness)
        {
            (_sky.Scale, _sky.Position) = (Vector2.One / Scale, -Position / Scale);
            _sky.Look(page, sharpness);
            Rect2 view = new(-Position / Scale, page / Scale);
            foreach (Pass pass in _passes) pass.Look(view, scale * sharpness);
            foreach (Dweller one in _people) one.Look(view, scale * sharpness);
        }

        public override void _Process(double delta)
        {
            _time += delta;
            Pose((float)delta);
        }

        private void Pose(float delta)
        {
            foreach (Dweller one in _people)
            {
                one.Stand(one.Person.Feet, one.Person.Centimetre, one.Person.IsMirrored);
                one.Do(Rhythm.PoseOf(one.Person.Who, _time));
                one.Pass(delta);
            }
        }
    }
}
