using Godot;
using Misfits.Game.Battle;
using Misfits.Game.Kit;
using Misfits.Game.Pictures;
using Type = Misfits.Game.Kit.Type;

namespace Misfits.Game.Playback.Titles;

/// <summary>A word or two under a title, with its sign: "Enemies +40%".</summary>
internal sealed record Under(string Icon, string Says);

/// <summary>
/// Plays any title from its row. Nothing behind it gets darker and nothing waits for it; the strip and its words stand still while the figures move, and all of
/// it fades as one sheet (D-1103 points 4337, 4342).
/// </summary>
internal sealed partial class Title : CanvasGroup
{
    private const float Large = BattleStage.Wide / 1600f;
    private readonly TitleRow _row;
    private readonly Sheet _sheet;

    private Title(KitTools kit, string name, string says, IReadOnlyList<Under> under)
    {
        Dictionary<string, TitleRow> rows = kit.Tables.Read<Dictionary<string, TitleRow>>("quest-ui/titles");
        // One drawn for that country, or for any; nobody has drawn it yet: the strip with its words alone.
        _row = rows.GetValueOrDefault(name) ?? rows.GetValueOrDefault(name.Split('/')[0]) ?? rows["plain"];
        (Visible, FitMargin, ClearMargin) = (false, 40, 40);
        AddChild(_sheet = new(kit, _row, says, under));
    }


    /// <summary>Lays it down on the clock, over the stage and under what is read.</summary>
    /// <param name="stays">How long it stands at least, if it doesn't end by itself: then it is there until its scene is over.</param>
    /// <returns>When it has been seen: as it begins to fade, the next thing may begin.</returns>
    public static double Play(PlayTools tools, Timeline time, Control front, double at, string name, string says, IReadOnlyList<Under>? under = null, double stays = 4.5)
    {
        Title one = new(tools.Kit, name, says, under ?? []);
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
        private const float Letters = 62, LettersOverMore = 56, Small = 25, SignWide = 34, Beside = 34, Opens = .19f, Room = .8f;
        private static readonly Color Ink = new("#2a1710"), Shadow = new(.08f, .04f, .02f, .36f);
        private static readonly Vector2 Falls = new(6, 8);
        private readonly KitTools _kit;
        private readonly TitleRow _row;
        private readonly string _says;
        private readonly IReadOnlyList<Under> _under;
        private readonly Dictionary<string, Picture> _pictures = [];
        private readonly Dictionary<string, Lot[]> _dealt;

        public Sheet(KitTools kit, TitleRow row, string says, IReadOnlyList<Under> under)
        {
            (_kit, _row, _says, _under, TextureFilter) = (kit, row, says, under, TextureFilterEnum.LinearWithMipmaps);
            _dealt = (row.Deals ?? []).ToDictionary(deal => deal.Key, deal => Drawn(deal.Value));
            string[] all = [.. row.Pieces.Select(piece => NameOf(piece.Picture)), .. row.Pieces.Select(piece => piece.Or).OfType<string>(), .. (row.Throws ?? []).SelectMany(PicturesOf), "w-strip"];
            foreach (string name in all.Distinct()) Hold($"quest-ui/titles/{name}");
            foreach (Under one in under) Hold($"icons/{one.Icon}");
        }

        public float Now { private get; set { field = value; QueueRedraw(); } }

        public override void _ExitTree()
        {
            foreach (Picture one in _pictures.Values) one.Dispose();
        }

        private void Hold(string key) => (_pictures[key] = _kit.Pictures.Show(key, Large)).Changed += QueueRedraw;

        /// <summary>By lot, no two of one group. Dice for what is only seen, never the rules'.</summary>
        private static Lot[] Drawn(Deal deal)
        {
            Lot[] mixed = [.. deal.Of];
            Random.Shared.Shuffle(mixed);
            return [.. mixed.DistinctBy(lot => lot.Group ?? lot.Picture).Take(deal.Take)];
        }

        private Lot? LotOf(string name) => name.Split(':') is [var deal, var number] ? _dealt[deal][int.Parse(number, System.Globalization.CultureInfo.InvariantCulture)] : null;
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
            if (Now <= piece.From || Now >= (piece.Until ?? float.MaxValue)) return;
            string name = piece.Or is { } other && (int)MathF.Floor(Now * piece.Flaps + piece.Flap) % 2 == 0 ? other : NameOf(piece.Picture);
            Vector2 whole = _pictures[$"quest-ui/titles/{name}"].Size;
            float large = piece.Wide / whole.X ?? Math.Min(piece.Scale, piece.Most is [var most, var high] ? Math.Min(most / whole.X, high / whole.Y) : piece.Scale), size = Of(What.Size, 1);
            (Vector2 jolt, float turn, float grows) = JoltOf(piece.Shaken);
            Vector2 at = new(piece.X + Of(What.X, 0), piece.Y + Of(What.Y, 0) - (piece.IsOnFoot ? whole.Y * large * size / 2 : 0));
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
                Put(name, new(all.X + way * (all.Out + number * all.More) * age, all.Y - all.Up * age + all.Falls * age * age), all.Wide / _pictures[$"quest-ui/titles/{name}"].Size.X, age * all.Turns + number, Math.Clamp((1 - age) * 5, 0, 1), new(.5f, .5f), false, 1);
            }
        }

        /// <summary>A cut-out and its shadow. Its middle lies there; it turns round a point of itself.</summary>
        private void Put(string name, Vector2 at, float large, float turn, float clear, Vector2 pivot, bool isTurnedRound, float high)
        {
            if (clear <= 0 || large <= .002f || _pictures[$"quest-ui/titles/{name}"] is not { Texture: { } open } picture) return;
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

        private void Words()
        {
            Strip strip = _row.Strip;
            float open = Curves.Springs(Math.Clamp((Now - strip.At) / Opens, 0, 1)), usual = 820 / strip.Wide;
            if (Now <= strip.At || open < .01f || _pictures["quest-ui/titles/w-strip"] is not { Texture: { } paper } picture) return;
            Vector2 whole = picture.Size, size = new(strip.Wide, whole.Y * strip.Wide / whole.X * usual * (_under.Count > 0 ? 1.13f : 1));
            DrawSetTransform(new Vector2(800, strip.Y + (strip.Dips is { } dips ? Moved(dips, Now) : 0)) * Large, 0, new Vector2(open, 1) * Large);
            DrawTextureRect(paper, new(-size / 2 + Falls, size), false, new(0, 0, 0, Shadow.A));
            DrawTextureRect(paper, new(-size / 2, size), false);
            Font heavy = Type.Of(Weight.Heavy), bold = Type.Of(Weight.Bold);
            float room = strip.Wide * Room;
            int tall = Fitting(heavy, _says, (int)(_under.Count > 0 ? LettersOverMore : Letters), room);
            DrawString(heavy, new(-room / 2, (_under.Count > 0 ? -17 : 3) + tall * .35f), _says, HorizontalAlignment.Center, room, tall, Ink);
            if (_under.Count == 0) return;
            float all = _under.Sum(WideOf) + Beside * (_under.Count - 1), fits = Math.Min(1, room / all), left = -all / 2;
            DrawSetTransform(new Vector2(800, strip.Y + 31) * Large, 0, new Vector2(open, 1) * Large * fits);
            foreach (Under one in _under)
            {
                if (_pictures[$"icons/{one.Icon}"].Texture is { } sign) DrawTextureRect(sign, new(left, -SignWide / 2, SignWide, SignWide), false);
                DrawString(bold, new(left + SignWide + 8, Small * .35f), one.Says, fontSize: (int)Small, modulate: Ink);
                left += WideOf(one) + Beside;
            }
            DrawSetTransform(Vector2.Zero);

            float WideOf(Under one) => SignWide + 8 + bold.GetStringSize(one.Says, fontSize: (int)Small).X;
        }

        private static int Fitting(Font font, string text, int size, float room)
        {
            while (size > 20 && font.GetStringSize(text, fontSize: size).X > room) size--;
            return size;
        }
    }
}
