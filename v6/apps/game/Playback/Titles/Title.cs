using Godot;
using Misfits.Game.Battle;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.Pictures;
using Type = Misfits.Game.Kit.Type;

namespace Misfits.Game.Playback.Titles;

/// <summary>A word or two under a title, with its sign: "Enemies +40%".</summary>
internal sealed record Under(string Icon, string Says);

/// <summary>
/// Plays any title from its row. Nothing behind it gets darker and nothing waits for it; the plate and its words stand still while the figures move, and all of
/// it fades as one sheet (D-1103 points 4337, 4342).
/// </summary>
internal sealed partial class Title : CanvasGroup
{
    private const float Large = BattleStage.Wide / 1600f;
    private readonly TitleRow _row;
    private readonly Sheet _sheet;

    private Title(KitTools kit, string name, string says, IReadOnlyList<Under> under, IReadOnlyDictionary<string, string[]> own)
    {
        Dictionary<string, TitleRow> rows = kit.Tables.Read<Dictionary<string, TitleRow>>("quest-ui/titles");
        // One drawn for that country, or for any; nobody has drawn it yet: a plate with its words alone.
        string key = new[] { name, name.Split('/')[0], "plain" }.First(rows.ContainsKey);
        _row = rows[key];
        Plate plate = kit.Tables.Read<Dictionary<string, Plate>>("quest-ui/plates")[key];
        (Visible, FitMargin, ClearMargin) = (false, 40, 40);
        AddChild(_sheet = new(kit, _row, plate, says, under, own));
    }


    /// <summary>Lays it down on the clock, over the stage and under what is read.</summary>
    /// <param name="stays">How long it stands at least, if it doesn't end by itself: then it is there until its scene is over.</param>
    /// <param name="own">What is there this time in place of what it deals: "hoard", "treasures/skull-island-1". If there are fewer than places, the others stay empty.</param>
    /// <returns>When it has been seen: as it begins to fade, the next thing may begin.</returns>
    public static double Play(PlayTools tools, Timeline time, Control front, double at, string name, string says, IReadOnlyList<Under>? under = null, double stays = 4.5, IReadOnlyDictionary<string, string[]>? own = null)
    {
        Title one = new(tools.Kit, name, says, under ?? [], own ?? new Dictionary<string, string[]>());
        TitleRow row = one._row;
        // It is there from the beginning, so that its pictures are open when it comes.
        front.AddChild(one);
        foreach (Cue cue in row.Sounds ?? []) time.At(at + cue.At, () => tools.Heard?.Play($"title/{cue.Sound}", cue.Loud, cue.Pitch));
        double lasts = row.Lasts ?? stays, seen = at + (row.Fades ?? lasts);
        time.At(at, () => one.Visible = true);
        if (row.Lasts is not null) time.Over(at, lasts, share => one.Goes((float)(share * lasts), isOver: share >= 1));
        else time.At(at, () => one._runs = true);
        time.Step(at, seen);
        return seen;
    }

    private bool _runs;
    private float _now;

    public override void _Process(double delta)
    {
        // What stays goes on moving as long as it is looked at.
        if (_runs) Goes(_now + (float)delta, isOver: false);
    }

    private void Goes(float now, bool isOver)
    {
        _now = now;
        if (_row is { Fades: { } fades, Lasts: { } lasts }) SelfModulate = new(1, 1, 1, 1 - Math.Clamp((now - fades) / (lasts - fades), 0, 1));
        _sheet.Now = now;
        if (isOver) QueueFree();
    }

    /// <summary>All of it, drawn anew for each moment.</summary>
    private sealed partial class Sheet : Node2D
    {
        private const float Opens = .19f;
        private static readonly Color Shadow = new(.08f, .04f, .02f, .36f);
        private static readonly Vector2 Falls = new(6, 8);
        private readonly KitTools _kit;
        private readonly TitleRow _row;
        private readonly Plate _plate;
        private readonly string _says;
        private readonly IReadOnlyList<Under> _under;
        private readonly Dictionary<string, Picture> _pictures = [];
        private readonly Dictionary<string, Lot[]> _dealt;

        public Sheet(KitTools kit, TitleRow row, Plate plate, string says, IReadOnlyList<Under> under, IReadOnlyDictionary<string, string[]> own)
        {
            (_kit, _row, _plate, _says, _under, TextureFilter) = (kit, row, plate, says, under, TextureFilterEnum.LinearWithMipmaps);
            _dealt = (row.Deals ?? []).ToDictionary(deal => deal.Key, deal => deal.Value.Drawn(Random.Shared));
            // What flies out of it stays as it was dealt.
            foreach ((string deal, string[] pictures) in own) _dealt[deal] = [.. pictures.Select((picture, number) => new Lot(picture, _dealt.GetValueOrDefault(deal)?.ElementAtOrDefault(number)?.Throws))];
            string[] all = [.. row.Pieces.Where(IsThere).Select(piece => NameOf(piece.Picture)), .. row.Pieces.Select(piece => piece.Or).OfType<string>(), .. (row.Throws ?? []).SelectMany(PicturesOf), _plate.Picture];
            foreach (string name in all.Distinct()) Hold(KeyOf(name));
            foreach (Under one in under) Hold($"icons/{one.Icon}");
        }

        public float Now { private get; set { field = value; QueueRedraw(); } }

        public override void _ExitTree()
        {
            foreach (Picture one in _pictures.Values) one.Dispose();
        }

        private void Hold(string key) => (_pictures[key] = _kit.Pictures.Show(key, Large)).Changed += QueueRedraw;

        /// <summary>A title's pictures lie in its own folder, whatever names another is from there.</summary>
        private static string KeyOf(string name) => name.Contains('/') ? $"quest-ui/{name}" : $"quest-ui/titles/{name}";
        private Lot? LotOf(string name) => name.Split(':') is [var deal, var number] ? _dealt[deal].ElementAtOrDefault(int.Parse(number, System.Globalization.CultureInfo.InvariantCulture)) : null;
        /// <summary>Fewer than it has places for stand in the middle of them.</summary>
        private float ToTheMiddle(Piece piece)
        {
            if (piece.Picture.Split(':') is not [var deal, _]) return 0;
            Piece[] all = [.. _row.Pieces.Where(one => one.Picture.StartsWith(deal + ':', StringComparison.Ordinal))];
            return all.Average(one => one.X) - all.Where(IsThere).Average(one => one.X);
        }

        private bool IsThere(Piece piece) => !piece.Picture.Contains(':') || LotOf(piece.Picture) is not null;
        private string NameOf(string name) => LotOf(name)?.Picture ?? name;
        private IEnumerable<string> PicturesOf(Throw all) => all.Pictures.SelectMany(name => LotOf(name) is { } lot ? lot.Throws ?? [] : [name]);

        public override void _Draw()
        {
            float stepped = MathF.Floor(Now * _row.Steps) / _row.Steps;
            foreach (Piece piece in _row.Pieces.Where(piece => !piece.IsBefore)) Put(piece, stepped);
            foreach (Throw all in _row.Throws ?? []) Put(all, stepped);
            Words();
            foreach (Piece piece in _row.Pieces.Where(piece => piece.IsBefore)) Put(piece, stepped);
        }

        private void Put(Piece piece, float stepped)
        {
            if (Now <= piece.From || Now >= (piece.Until ?? float.MaxValue) || !IsThere(piece)) return;
            string name = piece.Or is { } other && (int)MathF.Floor(Now * piece.Flaps + piece.Flap) % 2 == 0 ? other : NameOf(piece.Picture);
            Vector2 whole = _pictures[KeyOf(name)].Size;
            float large = piece.Wide / whole.X ?? Math.Min(piece.Scale, piece.Most is [var most, var high] ? Math.Min(most / whole.X, high / whole.Y) : piece.Scale), size = Of(What.Size, 1);
            (Vector2 jolt, float turn, float grows) = JoltOf(piece.Shaken);
            Vector2 at = new(piece.X + ToTheMiddle(piece) + Of(What.X, 0), piece.Y + Of(What.Y, 0) - (piece.IsOnFoot ? whole.Y * large * size / 2 : 0));
            Put(name, at + jolt, large * size * (1 + grows), Of(What.Turn, 0) + turn, Of(What.Clear, 1), piece.Pivot is [var x, var y] ? new(x, y) : new(.5f, .5f), piece.IsTurnedRound, Of(What.High, 1));

            float Of(What what, float usual)
            {
                float value = piece.Starts?.TryGetValue(what, out float starts) == true ? starts : usual;
                foreach (Move move in piece.Moves ?? []) if (move.What == what) value += Moved(move, stepped);
                foreach (Wave wave in piece.Waves ?? []) if (wave.What == what && Now > (wave.From ?? 0) && Now < (wave.Until ?? float.MaxValue)) value += Waved(wave, stepped);
                return value;
            }
        }

        private float Moved(Move move, float stepped)
        {
            float share = Math.Clamp(((move.IsStepped ? stepped : Now) - move.At) / move.Lasts, 0, 1);
            return move.By * (move.How switch
            {
                How.Out => Curves.Lands(share),
                How.Back => Curves.Springs(share),
                How.Gallop => MathF.Pow(share, 1.25f),
                How.Pulse => MathF.Sin(share * MathF.PI),
                _ => share,
            });
        }

        private static float Waved(Wave wave, float stepped)
        {
            float swings = MathF.Sin(stepped * wave.Speed + wave.Phase);
            return wave.By * (wave.Beat switch { Beat.Hops => -Math.Abs(swings), Beat.Nods => Math.Max(0, swings), _ => swings });
        }

        private (Vector2 By, float Turn, float Grows) JoltOf(Shaken? shaken)
        {
            if (shaken is null || _row.Blow is not { } blow || Now <= blow.At || Now >= blow.At + blow.Lasts) return default;
            float strong = MathF.Pow(1 - (Now - blow.At) / blow.Lasts, 1.6f);
            int step = (int)((Now - blow.At) * 30), side = step % 2 == 0 ? -1 : 1;
            ReadOnlySpan<float> down = [1, -1, -.5f, .7f];
            return (new(strong * blow.X * side * shaken.X, strong * blow.Y * down[step % 4] * shaken.Y), strong * shaken.Turn * side, strong * shaken.Size);
        }

        private void Put(Throw all, float stepped)
        {
            string[] pictures = [.. PicturesOf(all)];
            for (int number = 0; number < all.Many; number++)
            {
                float age = (stepped - all.First - number * all.Each) / all.Lasts;
                if (age is < 0 or > 1) continue;
                string name = pictures[number % pictures.Length];
                float way = all.IsOneWay || number % 2 == 1 ? 1 : -1;
                Put(name, new(all.X + way * (all.Out + number * all.More) * age, all.Y - all.Up * age + all.Falls * age * age), all.Wide / _pictures[KeyOf(name)].Size.X, age * all.Turns + number, Math.Clamp((1 - age) * 5, 0, 1), new(.5f, .5f), false, 1);
            }
        }

        /// <summary>A cut-out and its shadow. Its middle lies there; it turns round a point of itself.</summary>
        private void Put(string name, Vector2 at, float large, float turn, float clear, Vector2 pivot, bool isTurnedRound, float high)
        {
            if (clear <= 0 || large <= .002f || _pictures[KeyOf(name)] is not { Texture: { } open } picture) return;
            Vector2 whole = picture.Size;
            foreach ((Vector2 beside, Color ink) in new[] { (Falls, Shadow with { A = Shadow.A * clear }), (Vector2.Zero, new Color(1, 1, 1, clear)) })
            {
                Vector2 round = (at + beside + (pivot - new Vector2(.5f, .5f)) * whole * large) * Large;
                DrawSetTransform(round, turn, new Vector2(isTurnedRound ? -large : large, large * high) * Large);
                // Black under the picture's own edge: the shadow has its shape.
                DrawTextureRect(open, new(-whole * pivot, whole), false, ink with { R = beside == Vector2.Zero ? 1 : 0, G = beside == Vector2.Zero ? 1 : 0, B = beside == Vector2.Zero ? 1 : 0 });
            }
            DrawSetTransform(Vector2.Zero);
        }

        /// <summary>On the title's own plate: as large as fits in its calm part, by width and by height, and the whole block in the middle of that.</summary>
        private void Words()
        {
            const float CalmWide = .96f, CalmHigh = .94f, Lowest = 388, Beneath = 1.05f;
            float open = Curves.Springs(Math.Clamp((Now - _row.Strip.At) / Opens, 0, 1));
            if (Now <= _row.Strip.At || open < .01f || _pictures[$"quest-ui/titles/{_plate.Picture}"] is not { Texture: { } painted } picture) return;
            Vector2 size = new(_plate.Wide, picture.Size.Y * _plate.Wide / picture.Size.X);
            Calm calm = _plate.Calm;
            float middle = Math.Min(_row.Strip.Y, Lowest - size.Y / 2) + (_row.Strip.Dips is { } dips ? Moved(dips, Now) : 0);
            DrawSetTransform(new Vector2(800, middle) * Large, 0, new Vector2(open, 1) * Large);
            DrawTextureRect(painted, new(-size / 2 + Falls, size), false, new(0, 0, 0, Shadow.A));
            DrawTextureRect(painted, new(-size / 2, size), false);
            Font heavy = Type.Sign(), bold = Type.Of(Weight.Bold);
            WordsOnPlate fits = WordsOnPlate.In(new(size.X * calm.Wide * CalmWide, (calm.Low - calm.Top) * size.Y * CalmHigh), WideOf, _under.Count > 0 ? UnderWide : null);
            float line = ((calm.Top + calm.Low) / 2 - .5f) * size.Y - fits.High / 2 + fits.Says * WordsOnPlate.Capital;
            DrawString(heavy, new(-WideOf(fits.Says) / 2, line), _says, fontSize: fits.Says, modulate: new(_plate.Ink));
            if (_under.Count == 0) return;
            float small = fits.Under, left = -UnderWide(fits.Under) / 2, side = small * WordsOnPlate.Sign;
            line += fits.Says * WordsOnPlate.Hangs + small * Beneath;
            foreach (Under one in _under)
            {
                if (_pictures[$"icons/{one.Icon}"].Texture is { } sign) DrawTextureRect(sign, new(left, line - small * .36f - side / 2, side, side), false);
                DrawString(bold, new(left + small * WordsOnPlate.ToWords, line), one.Says, fontSize: fits.Under, modulate: new(_plate.Ink));
                left += OneWide(one, fits.Under) + side;
            }
            DrawSetTransform(Vector2.Zero);

            float WideOf(int letters) => heavy.GetStringSize(_says, fontSize: letters).X;
            float OneWide(Under one, int letters) => letters * WordsOnPlate.ToWords + bold.GetStringSize(one.Says, fontSize: letters).X;
            float UnderWide(int letters) => _under.Sum(one => OneWide(one, letters)) + letters * WordsOnPlate.Sign * (_under.Count - 1);
        }
    }
}
