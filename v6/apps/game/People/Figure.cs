using Godot;
using Misfits.Game.Fort;
using Misfits.Game.Kit;
using Misfits.Game.Pictures;

namespace Misfits.Game.People;

/// <summary>
/// Somebody's drawing, alive: they breathe, and standing they have hair, tail and cloth that sway. The graphics card does all of it, so a figure costs the
/// game nothing once it is there.
/// </summary>
public sealed partial class Figure : Control
{
    private const string Standing = "idle";
    private const float Around = .06f;
    /// <summary>Indoors there is hardly any wind (point 3901).</summary>
    private const float Wind = .35f;

    private sealed record Loose(Piece[] Pieces);
    private sealed record Piece(float[] Box, float[] Root, float Reach, float Seconds, float Lag, bool Behind);

    private readonly KitTools _kit;
    private readonly List<Layer> _layers = [];

    public Figure(KitTools kit) => (_kit, MouseFilter) = (kit, MouseFilterEnum.Ignore);

    /// <summary>Cut out of paper: a pale line of so many pixels round them. 0: none.</summary>
    public float Outline { get; init; }

    /// <param name="number">Theirs. No two breathe in step.</param>
    /// <param name="centimetre">How long one is here.</param>
    /// <param name="feet">Where they stand.</param>
    public void Show(FigureView who, long number, float centimetre, Vector2 feet)
    {
        Figures figures = new(_kit.Tables);
        Pose pose = figures.Of(who);
        string look = figures.DrawnAs(who.Look);
        float scale = centimetre / pose.PerCentimetre;
        Vector2 at = feet - pose.Box.Size * pose.Feet * scale;
        Loose? loose = who.Pose == Standing ? _kit.Tables.Find<Loose>($"marks/sway/people/{look}") : null;
        Piece[] pieces = loose?.Pieces ?? [];
        int used = 0;
        // The line lies behind all pieces, or that of the hair would be seen on the body.
        if (Outline > 0) All(Outline / scale);
        All(outline: 0);
        for (int i = used; i < _layers.Count; i++) _layers[i].Visible = false;

        void All(float outline)
        {
            for (int i = 0; i < pieces.Length; i++) if (pieces[i].Behind) Add(i, outline);
            // Where pieces sway by themselves, the body is a drawing of its own without them.
            Next().Show(pieces.Length > 0 ? new($"sway/people/{look}") : new(pose.Key, pose.Box), new(Vector2.Zero, pose.Box.Size), scale, at, Breath(pose, number, outline));
            for (int i = 0; i < pieces.Length; i++) if (!pieces[i].Behind) Add(i, outline);
        }

        void Add(int i, float outline)
        {
            Piece piece = pieces[i];
            ShaderMaterial material = Breath(pose, number, outline);
            material.SetShaderParameter("is_loose", true);
            material.SetShaderParameter("root", new Vector2(piece.Root[0], piece.Root[1]));
            material.SetShaderParameter("reach", piece.Reach * Wind);
            material.SetShaderParameter("swing_seconds", piece.Seconds);
            material.SetShaderParameter("lag", piece.Lag);
            material.SetShaderParameter("swing_phase", number * 1.7f + i * 2.1f);
            string key = $"sway/people/{look}-{i + 1}";
            Next().Show(new(key) { Follows = key + "-move" }, new(piece.Box[0], piece.Box[1], piece.Box[2] - piece.Box[0], piece.Box[3] - piece.Box[1]), scale, at, material);
        }

        Layer Next()
        {
            if (used == _layers.Count)
            {
                _layers.Add(new(_kit));
                AddChild(_layers[^1]);
            }
            return _layers[used++];
        }
    }

    private static ShaderMaterial Breath(Pose pose, long number, float outline)
    {
        ShaderMaterial material = new() { Shader = Shaders.Figure };
        material.SetShaderParameter("outline", outline);
        Breathing.Dress(material, pose, number);
        return material;
    }

    /// <summary>One drawing of a figure with its own place on it.</summary>
    /// <param name="Cell">Which part of its sheet. None: all of it.</param>
    private sealed record Drawing(string Key, Rect2? Cell = null)
    {
        public string? Follows { get; init; }
    }

    private sealed partial class Layer : Control
    {
        private readonly KitTools _kit;
        private Drawing? _of;
        private Rect2 _area;
        private float _scale;
        private Picture? _picture, _follows;

        public Layer(KitTools kit) => (_kit, MouseFilter, TextureFilter) = (kit, MouseFilterEnum.Ignore, TextureFilterEnum.LinearWithMipmaps);

        public void Show(Drawing of, Rect2 box, float scale, Vector2 at, ShaderMaterial material)
        {
            _area = box.Grow(Math.Max(box.Size.X, box.Size.Y) * Around);
            (_scale, Position, Scale, Material, Visible) = (scale, at, new(scale, scale), material, true);
            material.SetShaderParameter("box", new Vector4(box.Position.X, box.Position.Y, box.Size.X, box.Size.Y));
            material.SetShaderParameter("area", new Vector4(_area.Position.X, _area.Position.Y, _area.Size.X, _area.Size.Y));
            bool isAnother = _of != of;
            _of = of;
            if (IsInsideTree()) Look(isAnother);
            Fill();
        }

        public override void _EnterTree() => Take();
        public override void _ExitTree() => LetGo();

        public override void _Draw()
        {
            if (_picture?.Texture is { } open && _follows is not { Texture: null }) DrawTextureRect(open, _area, false);
        }

        private void Take()
        {
            LetGo();
            // Whoever has no size yet takes none, or a copy that is far too small is fetched for nothing.
            if (_of is null || _scale <= 0) return;
            _picture = Hold(_of.Key);
            _follows = _of.Follows is { } follows ? Hold(follows) : null;
            Fill();
        }

        /// <summary>The same drawing larger than before needs a sharper copy of its picture.</summary>
        private void Look(bool isAnother)
        {
            if (isAnother || _picture is null) Take();
            else foreach (Picture held in new[] { _picture, _follows }.OfType<Picture>()) held.Drawn = OnTheScreen;
        }

        private float OnTheScreen => _scale * GetViewport().GetStretchTransform().Scale.X;

        private Picture Hold(string key)
        {
            Picture held = _kit.Pictures.Show(key, OnTheScreen);
            held.Changed += Fill;
            return held;
        }

        private void LetGo()
        {
            foreach (Picture held in new[] { _picture, _follows }.OfType<Picture>())
            {
                held.Changed -= Fill;
                held.Dispose();
            }
            (_picture, _follows) = (null, null);
        }

        private void Fill()
        {
            if (_picture is null || Material is not ShaderMaterial material) return;
            Rect2 cell = _of!.Cell ?? new(Vector2.Zero, _picture.Size);
            Vector2 whole = _picture.Size;
            material.SetShaderParameter("cell", new Vector4(cell.Position.X / whole.X, cell.Position.Y / whole.Y, cell.Size.X / whole.X, cell.Size.Y / whole.Y));
            if (_follows?.Texture is { } follows) material.SetShaderParameter("follows", follows);
            QueueRedraw();
        }
    }
}
