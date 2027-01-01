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
    private (RoomView Room, Key<Season> Season, Vector2 Size)? _shown;
    private RoomView? _room;
    private Key<Season> _season;

    public RoomStage(KitTools kit)
    {
        (_kit, _furnishing, _figures, ClipContents, MouseFilter) = (kit, new(kit.Tables), new(kit.Tables), true, MouseFilterEnum.Ignore);
        Resized += Fill;
    }

    public void Show(RoomView room, Key<Season> season)
    {
        (_room, _season) = (room, season);
        Fill();
    }

    private void Fill()
    {
        if (_room is not { } room || Size.X <= 0 || Size.Y <= 0 || !IsInsideTree() || _shown == (room, _season, Size)) return;
        _shown = (room, _season, Size);
        _scene?.QueueFree();
        float scale = Math.Max(Size.X / Frame.Size.X, Size.Y / Frame.Size.Y), wide = Size.X / scale / Frame.Size.X;
        // Its sides may be cut off: everybody stands in what is seen, with what they work at.
        const float Beside = .03f;
        Furnished inside = _furnishing.Of(room, _season, Frame, ((1 - wide) / 2 + Beside, (1 + wide) / 2 - Beside));
        _scene = new(_kit, _figures, inside, _season) { Scale = new(scale, scale), Position = Size / 2 - Frame.GetCenter() * scale };
        AddChild(_scene);
        _scene.Look(Size, scale, GetViewport().GetStretchTransform().Scale.X);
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
