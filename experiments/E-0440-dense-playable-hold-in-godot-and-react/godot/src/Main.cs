// E-0440 Ashen Hold: dense playable hold mock. Native Godot Controls, assembled in C#.
using Godot;
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;

namespace HoldGodot;

public partial class Main : Control
{
    // ---------------------------------------------------------------- palette (coal / teal / bone / brass)
    static readonly Color Coal = new("121516");
    static readonly Color Panel1 = new("1a2022");
    static readonly Color Panel2 = new("222a2c");
    static readonly Color Panel3 = new("2b3537");
    static readonly Color Line = new("3a4847");
    static readonly Color Teal = new("46b3a6");
    static readonly Color TealDeep = new("1d5953");
    static readonly Color TealDim = new("173f3b");
    static readonly Color Bone = new("eee5d0");
    static readonly Color BoneMuted = new("bcb39e");
    static readonly Color BoneDim = new("9d9686");
    static readonly Color Brass = new("d8ae5c");
    static readonly Color Good = new("8fd8a6");
    static readonly Color Bad = new("f2907a");

    Hold hold;
    string assetDir;
    string selRoom = "hunterslodge";
    string selPerson;          // null = none
    bool onlyAvailable;
    string query = "";
    string status = "";

    Font bold, titleFont;
    readonly Dictionary<string, Texture2D> texCache = new();

    // UI handles
    readonly Dictionary<string, (Label value, Label change, PanelContainer chip)> stockChips = new();
    Label weekLabel, staffLabel;
    readonly List<RoomTile> tiles = new();
    readonly List<Row> rows = new();
    TextureRect detailArt;
    Label detailName, detailGood, detailOcc, detailOut, detailNames;
    HBoxContainer detailPips;
    LineEdit search;
    Button allBtn, availBtn, assignBtn, releaseBtn, resetBtn;
    Label countLabel, emptyLabel, selLabel, hintLabel;
    ScrollContainer scroll;
    VBoxContainer list;
    double clock;

    class RoomTile
    {
        public RoomDef Def;
        public Button Btn;
        public Panel Frame, FocusRing;
        public Label Name, Occ, Out, Empty;
        public HBoxContainer Pips;
        public Control Layer;
        public List<string> Shown = new();
        public List<Bob> Sprites = new();
        public bool Hover, Focus;
    }
    class Bob { public TextureRect Rect; public float BaseY, Phase, Speed; public string Crew; }
    class Row { public CrewDef C; public Button Btn; public Label Posting; public Label Name; }

    // ---------------------------------------------------------------- boot

    public override void _Ready()
    {
        string fixturePath = OS.GetEnvironment("HOLD_FIXTURE");
        string proj = ProjectSettings.GlobalizePath("res://");
        if (string.IsNullOrEmpty(fixturePath)) fixturePath = Path.GetFullPath(Path.Combine(proj, "../fixture.json"));
        assetDir = OS.GetEnvironment("HOLD_ASSETS");
        if (string.IsNullOrEmpty(assetDir)) assetDir = Path.GetFullPath(Path.Combine(proj, "../raw/assets"));
        hold = new Hold(Fixture.Load(fixturePath));
        if (hold.Room(selRoom) == null) selRoom = hold.F.Rooms.FirstOrDefault()?.Id;
        DisplayServer.WindowSetTitle($"Ashen Hold - Week {hold.F.Week}");

        bold = new FontVariation { BaseFont = ThemeDB.FallbackFont, VariationEmbolden = 0.55f };
        titleFont = new SystemFont { FontNames = new[] { "Cinzel", "Noto Serif", "DejaVu Serif", "Liberation Serif", "serif" }, FontWeight = 700 };

        Theme = BuildTheme();
        BuildUi();
        Refresh();

        string smoke = OS.GetEnvironment("HOLD_SMOKE");
        if (!string.IsNullOrEmpty(smoke)) RunSmoke(smoke);
    }

    public override void _Process(double delta)
    {
        clock += delta;
        float t = (float)clock;
        foreach (var tile in tiles)
            foreach (var b in tile.Sprites)
            {
                // subtle, staggered idle/work motion: a small bob plus a slight working lean
                var r = b.Rect;
                r.Position = new Vector2(r.Position.X, b.BaseY - Mathf.Abs(Mathf.Sin(t * b.Speed + b.Phase)) * 2.5f);
                r.Rotation = Mathf.Sin(t * b.Speed * 0.5f + b.Phase * 1.7f) * 0.022f;
            }
    }

    public override void _UnhandledKeyInput(InputEvent e)
    {
        if (e is InputEventKey k && k.Pressed && !k.Echo)
        {
            if (k.Keycode == Key.F && k.CtrlPressed) { search.GrabFocus(); AcceptEvent(); }
            else if (k.Keycode == Key.Escape && selPerson != null) { selPerson = null; status = ""; Refresh(); AcceptEvent(); }
        }
    }

    // ---------------------------------------------------------------- theme

    static StyleBoxFlat Box(Color bg, Color border = default, int bw = 0, int radius = 6, float pad = 8)
    {
        var s = new StyleBoxFlat { BgColor = bg, BorderColor = border };
        s.SetBorderWidthAll(bw); s.SetCornerRadiusAll(radius); s.SetContentMarginAll(pad);
        return s;
    }
    static StyleBoxFlat Ring(Color c, int w = 2, int radius = 7, float expand = 2)
    {
        var s = new StyleBoxFlat { DrawCenter = false, BorderColor = c };
        s.SetBorderWidthAll(w); s.SetCornerRadiusAll(radius); s.SetExpandMarginAll(expand);
        return s;
    }

    Theme BuildTheme()
    {
        var th = new Theme { DefaultFontSize = 15 };
        th.SetColor("font_color", "Label", Bone);

        // action buttons
        th.SetStylebox("normal", "Button", Box(TealDim, TealDeep, 1, 6, 8));
        th.SetStylebox("hover", "Button", Box(TealDeep, Teal, 1, 6, 8));
        th.SetStylebox("pressed", "Button", Box(TealDeep, Brass, 2, 6, 8));
        th.SetStylebox("hover_pressed", "Button", Box(TealDeep, Brass, 2, 6, 8));
        th.SetStylebox("disabled", "Button", Box(Panel1, Line, 1, 6, 8));
        th.SetStylebox("focus", "Button", Ring(new Color("7fe3d6"), 2, 8, 2));
        th.SetColor("font_color", "Button", Bone);
        th.SetColor("font_hover_color", "Button", Bone);
        th.SetColor("font_pressed_color", "Button", Bone);
        th.SetColor("font_hover_pressed_color", "Button", Bone);
        th.SetColor("font_focus_color", "Button", Bone);
        th.SetColor("font_disabled_color", "Button", BoneDim);

        // search field
        th.SetStylebox("normal", "LineEdit", Box(Panel2, Line, 1, 6, 8));
        th.SetStylebox("focus", "LineEdit", Ring(new Color("7fe3d6"), 2, 8, 1));
        th.SetColor("font_color", "LineEdit", Bone);
        th.SetColor("font_placeholder_color", "LineEdit", BoneDim);
        th.SetColor("caret_color", "LineEdit", Brass);
        th.SetColor("selection_color", "LineEdit", TealDeep);
        th.SetColor("clear_button_color", "LineEdit", BoneMuted);
        th.SetColor("clear_button_color_pressed", "LineEdit", Brass);

        // tooltips (hover hints)
        th.SetStylebox("panel", "TooltipPanel", Box(Coal, Brass, 1, 4, 8));
        th.SetColor("font_color", "TooltipLabel", Bone);
        th.SetFontSize("font_size", "TooltipLabel", 14);

        // scroll bar
        var sb = Box(Panel1, default, 0, 4, 0); sb.SetContentMarginAll(2);
        th.SetStylebox("scroll", "VScrollBar", sb);
        th.SetStylebox("grabber", "VScrollBar", Box(Line, default, 0, 4, 4));
        th.SetStylebox("grabber_highlight", "VScrollBar", Box(TealDeep, default, 0, 4, 4));
        th.SetStylebox("grabber_pressed", "VScrollBar", Box(Teal, default, 0, 4, 4));
        th.SetStylebox("panel", "PanelContainer", Box(Panel1, Line, 1, 8, 10));
        return th;
    }

    // ---------------------------------------------------------------- helpers

    static Label L(string text, int size = 15, Color? color = null, Font font = null)
    {
        var l = new Label { Text = text, MouseFilter = MouseFilterEnum.Ignore, VerticalAlignment = VerticalAlignment.Center };
        l.AddThemeFontSizeOverride("font_size", size);
        if (color.HasValue) l.AddThemeColorOverride("font_color", color.Value);
        if (font != null) l.AddThemeFontOverride("font", font);
        return l;
    }

    static void IgnoreMouse(Control c)
    {
        c.MouseFilter = MouseFilterEnum.Ignore;
        foreach (var ch in c.GetChildren()) if (ch is Control cc) IgnoreMouse(cc);
    }

    Texture2D Tex(string rel)
    {
        if (string.IsNullOrEmpty(rel)) return null;
        if (texCache.TryGetValue(rel, out var t)) return t;
        string path = Path.Combine(assetDir, rel);
        Image img = File.Exists(path) ? Image.LoadFromFile(path) : null;
        if (img == null || img.IsEmpty())
        {
            GD.PushWarning($"missing asset {path}");
            img = Image.CreateEmpty(8, 8, false, Image.Format.Rgba8); img.Fill(Line);
        }
        else img.GenerateMipmaps();
        t = ImageTexture.CreateFromImage(img);
        texCache[rel] = t;
        return t;
    }

    static PanelContainer Card(Color bg, Color border, float pad = 10)
    {
        var p = new PanelContainer();
        p.AddThemeStyleboxOverride("panel", Box(bg, border, 1, 8, pad));
        return p;
    }

    // ---------------------------------------------------------------- layout

    void BuildUi()
    {
        var bg = new ColorRect { Color = Coal, MouseFilter = MouseFilterEnum.Ignore };
        bg.SetAnchorsAndOffsetsPreset(LayoutPreset.FullRect);
        AddChild(bg);

        var margin = new MarginContainer();
        margin.SetAnchorsAndOffsetsPreset(LayoutPreset.FullRect);
        foreach (var side in new[] { "left", "right", "top", "bottom" }) margin.AddThemeConstantOverride("margin_" + side, 12);
        AddChild(margin);

        var root = new VBoxContainer();
        root.AddThemeConstantOverride("separation", 10);
        margin.AddChild(root);

        root.AddChild(BuildHeader());

        var body = new HBoxContainer { SizeFlagsVertical = SizeFlags.ExpandFill };
        body.AddThemeConstantOverride("separation", 12);
        root.AddChild(body);
        body.AddChild(BuildGrid());
        body.AddChild(BuildSide());
    }

    Control BuildHeader()
    {
        var card = Card(Panel1, Line, 8);
        card.CustomMinimumSize = new Vector2(0, 62);
        var h = new HBoxContainer();
        h.AddThemeConstantOverride("separation", 10);
        card.AddChild(h);

        var titleBox = new VBoxContainer { SizeFlagsHorizontal = SizeFlags.ExpandFill };
        titleBox.AddThemeConstantOverride("separation", 0);
        titleBox.AddChild(L("Ashen Hold", 24, Brass, titleFont));
        var sub = new HBoxContainer();
        sub.AddThemeConstantOverride("separation", 14);
        weekLabel = L($"Week {hold.F.Week}", 15, Bone, bold);
        staffLabel = L("", 14, BoneMuted);
        sub.AddChild(weekLabel); sub.AddChild(staffLabel);
        titleBox.AddChild(sub);
        h.AddChild(titleBox);

        foreach (var g in hold.F.Goods)
        {
            var chip = Card(Panel2, Line, 6);
            chip.CustomMinimumSize = new Vector2(150, 0);
            chip.MouseFilter = MouseFilterEnum.Stop;   // carries the hover hint
            var row = new HBoxContainer();
            row.AddThemeConstantOverride("separation", 8);
            var left = new VBoxContainer { SizeFlagsHorizontal = SizeFlags.ExpandFill };
            left.AddThemeConstantOverride("separation", -2);
            left.AddChild(L(g, 13, BoneMuted));
            var value = L(hold.F.Stock[g].ToString(), 20, Bone, bold);
            left.AddChild(value);
            row.AddChild(left);
            var change = L("", 16, Good, bold);
            change.HorizontalAlignment = HorizontalAlignment.Right;
            row.AddChild(change);
            chip.AddChild(row);
            IgnoreMouse(row);
            h.AddChild(chip);
            stockChips[g] = (value, change, chip);
        }
        return card;
    }

    Control BuildGrid()
    {
        var grid = new GridContainer { Columns = 4, SizeFlagsHorizontal = SizeFlags.ExpandFill, SizeFlagsVertical = SizeFlags.ExpandFill };
        grid.AddThemeConstantOverride("h_separation", 8);
        grid.AddThemeConstantOverride("v_separation", 8);
        foreach (var r in hold.F.Rooms) grid.AddChild(BuildTile(r));
        return grid;
    }

    Control BuildTile(RoomDef r)
    {
        var t = new RoomTile { Def = r };
        var btn = new Button
        {
            FocusMode = FocusModeEnum.All, ClipContents = true,
            SizeFlagsHorizontal = SizeFlags.ExpandFill, SizeFlagsVertical = SizeFlags.ExpandFill,
            CustomMinimumSize = new Vector2(160, 150), MouseDefaultCursorShape = CursorShape.PointingHand,
        };
        foreach (var s in new[] { "normal", "hover", "pressed", "hover_pressed", "focus", "disabled" })
            btn.AddThemeStyleboxOverride(s, new StyleBoxEmpty());
        t.Btn = btn;

        var art = new TextureRect
        {
            Texture = Tex(r.Art), ExpandMode = TextureRect.ExpandModeEnum.IgnoreSize,
            StretchMode = TextureRect.StretchModeEnum.KeepAspectCovered,
        };
        art.SetAnchorsAndOffsetsPreset(LayoutPreset.FullRect);
        btn.AddChild(art);

        // worker layer sits between the two plates, so sprites never cover the text
        t.Layer = new Control { ClipContents = true };
        t.Layer.SetAnchorsAndOffsetsPreset(LayoutPreset.FullRect);
        t.Layer.OffsetTop = 32; t.Layer.OffsetBottom = -32;
        btn.AddChild(t.Layer);
        t.Empty = L("Unstaffed", 14, Bone, bold);
        t.Empty.SetAnchorsAndOffsetsPreset(LayoutPreset.Center);
        t.Empty.GrowHorizontal = GrowDirection.Both; t.Empty.GrowVertical = GrowDirection.Both;
        t.Empty.AddThemeColorOverride("font_outline_color", Coal);
        t.Empty.AddThemeConstantOverride("outline_size", 6);
        t.Layer.AddChild(t.Empty);

        var top = new PanelContainer();
        top.AddThemeStyleboxOverride("panel", Plate(true));
        top.SetAnchorsAndOffsetsPreset(LayoutPreset.TopWide);
        top.OffsetBottom = 32;
        var th = new HBoxContainer();
        t.Name = L(r.Name, 15, Bone, bold);
        t.Name.SizeFlagsHorizontal = SizeFlags.ExpandFill;
        t.Name.TextOverrunBehavior = TextServer.OverrunBehavior.TrimEllipsis;
        t.Occ = L("", 15, Bone, bold);
        th.AddChild(t.Name); th.AddChild(t.Occ);
        top.AddChild(th);
        btn.AddChild(top);

        var bottom = new PanelContainer();
        bottom.AddThemeStyleboxOverride("panel", Plate(false));
        bottom.SetAnchorsAndOffsetsPreset(LayoutPreset.BottomWide);
        bottom.OffsetTop = -32;
        var bh = new HBoxContainer();
        bh.AddThemeConstantOverride("separation", 6);
        t.Pips = new HBoxContainer { SizeFlagsHorizontal = SizeFlags.ExpandFill, Alignment = BoxContainer.AlignmentMode.Begin };
        t.Pips.AddThemeConstantOverride("separation", 4);
        t.Out = L("", 14, Bone);
        bh.AddChild(t.Pips); bh.AddChild(t.Out);
        bottom.AddChild(bh);
        btn.AddChild(bottom);

        t.Frame = new Panel();
        t.Frame.SetAnchorsAndOffsetsPreset(LayoutPreset.FullRect);
        btn.AddChild(t.Frame);
        t.FocusRing = new Panel { Visible = false };
        t.FocusRing.SetAnchorsAndOffsetsPreset(LayoutPreset.FullRect);
        foreach (var (side, v) in new[] { ("left", 5f), ("top", 5f), ("right", -5f), ("bottom", -5f) })
            t.FocusRing.Set("offset_" + side, v);
        t.FocusRing.AddThemeStyleboxOverride("panel", Ring(new Color("7fe3d6"), 2, 6, 0));
        btn.AddChild(t.FocusRing);

        // every decoration ignores the mouse: clicks land on the room button underneath
        foreach (var ch in btn.GetChildren()) if (ch is Control c) IgnoreMouse(c);

        btn.Pressed += () => { selRoom = r.Id; status = ""; Refresh(); };
        btn.MouseEntered += () => { t.Hover = true; PaintTile(t); };
        btn.MouseExited += () => { t.Hover = false; PaintTile(t); };
        btn.FocusEntered += () => { t.Focus = true; PaintTile(t); };
        btn.FocusExited += () => { t.Focus = false; PaintTile(t); };
        btn.Resized += () => LayoutSprites(t);
        tiles.Add(t);
        return btn;
    }

    static StyleBoxFlat Plate(bool top)
    {
        var s = new StyleBoxFlat { BgColor = new Color(0.06f, 0.075f, 0.08f, 0.86f) };
        s.ContentMarginLeft = 9; s.ContentMarginRight = 9; s.ContentMarginTop = 4; s.ContentMarginBottom = 4;
        if (top) { s.CornerRadiusTopLeft = 6; s.CornerRadiusTopRight = 6; } else { s.CornerRadiusBottomLeft = 6; s.CornerRadiusBottomRight = 6; }
        return s;
    }

    Control BuildSide()
    {
        var side = Card(Panel1, Line, 10);
        side.CustomMinimumSize = new Vector2(424, 0);
        var v = new VBoxContainer();
        v.AddThemeConstantOverride("separation", 8);
        side.AddChild(v);

        // selected room detail
        var det = Card(Panel2, Line, 8);
        var dh = new HBoxContainer();
        dh.AddThemeConstantOverride("separation", 10);
        detailArt = new TextureRect
        {
            CustomMinimumSize = new Vector2(96, 72), ExpandMode = TextureRect.ExpandModeEnum.IgnoreSize,
            StretchMode = TextureRect.StretchModeEnum.KeepAspectCovered,
        };
        dh.AddChild(detailArt);
        var dv = new VBoxContainer { SizeFlagsHorizontal = SizeFlags.ExpandFill };
        dv.AddThemeConstantOverride("separation", 1);
        var nameRow = new HBoxContainer();
        detailName = L("", 19, Brass, bold);
        detailName.SizeFlagsHorizontal = SizeFlags.ExpandFill;
        detailName.TextOverrunBehavior = TextServer.OverrunBehavior.TrimEllipsis;
        detailOut = L("", 16, Good, bold);
        nameRow.AddChild(detailName); nameRow.AddChild(detailOut);
        dv.AddChild(nameRow);
        detailGood = L("", 14, BoneMuted);
        dv.AddChild(detailGood);
        var occRow = new HBoxContainer();
        occRow.AddThemeConstantOverride("separation", 8);
        detailPips = new HBoxContainer();
        detailPips.AddThemeConstantOverride("separation", 4);
        detailOcc = L("", 15, Bone, bold);
        occRow.AddChild(detailPips); occRow.AddChild(detailOcc);
        dv.AddChild(occRow);
        detailNames = L("", 14, BoneMuted);
        detailNames.TextOverrunBehavior = TextServer.OverrunBehavior.TrimEllipsis;
        detailNames.SizeFlagsHorizontal = SizeFlags.ExpandFill;
        dv.AddChild(detailNames);
        dh.AddChild(dv);
        det.AddChild(dh);
        IgnoreMouse(dh);
        v.AddChild(det);

        // company header + search / filter
        var ch = new HBoxContainer();
        var compLabel = L("Company", 17, Bone, bold);
        compLabel.SizeFlagsHorizontal = SizeFlags.ExpandFill;
        countLabel = L("", 14, BoneMuted);
        ch.AddChild(compLabel); ch.AddChild(countLabel);
        v.AddChild(ch);

        var fr = new HBoxContainer();
        fr.AddThemeConstantOverride("separation", 6);
        search = new LineEdit
        {
            PlaceholderText = "Search name or role", ClearButtonEnabled = true,
            SizeFlagsHorizontal = SizeFlags.ExpandFill, CustomMinimumSize = new Vector2(0, 36),
            TooltipText = "Type to filter the company by name or role (Ctrl+F)",
        };
        search.TextChanged += s => { query = s; Refresh(); };
        fr.AddChild(search);
        var group = new ButtonGroup();
        allBtn = FilterButton("All", group, "Show everyone in the company");
        availBtn = FilterButton("Available", group, "Show only people without a posting");
        allBtn.ButtonPressed = true;
        allBtn.Pressed += () => { onlyAvailable = false; Refresh(); };
        availBtn.Pressed += () => { onlyAvailable = true; Refresh(); };
        fr.AddChild(allBtn); fr.AddChild(availBtn);
        v.AddChild(fr);

        // roster list
        var listCard = Card(Coal, Line, 4);
        listCard.SizeFlagsVertical = SizeFlags.ExpandFill;
        scroll = new ScrollContainer { HorizontalScrollMode = ScrollContainer.ScrollMode.Disabled, FollowFocus = true };
        listCard.AddChild(scroll);
        list = new VBoxContainer { SizeFlagsHorizontal = SizeFlags.ExpandFill };
        list.AddThemeConstantOverride("separation", 4);
        scroll.AddChild(list);
        foreach (var c in hold.F.Crew) list.AddChild(BuildRow(c));
        emptyLabel = L("No one matches this search.", 15, BoneMuted);
        emptyLabel.HorizontalAlignment = HorizontalAlignment.Center;
        emptyLabel.CustomMinimumSize = new Vector2(0, 60);
        list.AddChild(emptyLabel);
        v.AddChild(listCard);

        // selection + actions
        selLabel = L("", 15, Bone, bold);
        selLabel.TextOverrunBehavior = TextServer.OverrunBehavior.TrimEllipsis;
        v.AddChild(selLabel);
        hintLabel = L("", 14, BoneMuted);
        hintLabel.TextOverrunBehavior = TextServer.OverrunBehavior.TrimEllipsis;
        v.AddChild(hintLabel);
        var ab = new HBoxContainer();
        ab.AddThemeConstantOverride("separation", 8);
        assignBtn = ActionButton("Assign", "Post the selected person to the selected room (moves them if already posted)");
        releaseBtn = ActionButton("Release", "Take the selected person off their posting");
        resetBtn = ActionButton("Reset", "Restore every posting, the selection and the filters to the start of the week");
        assignBtn.SizeFlagsHorizontal = SizeFlags.ExpandFill;
        releaseBtn.SizeFlagsHorizontal = SizeFlags.ExpandFill;
        resetBtn.CustomMinimumSize = new Vector2(96, 40);
        assignBtn.Pressed += () => { var m = hold.Assign(selPerson, selRoom); if (m != null) status = m; Refresh(); };
        releaseBtn.Pressed += () => { var m = hold.Release(selPerson); if (m != null) status = m; Refresh(); };
        resetBtn.Pressed += DoReset;
        ab.AddChild(assignBtn); ab.AddChild(releaseBtn); ab.AddChild(resetBtn);
        v.AddChild(ab);
        return side;
    }

    Button FilterButton(string text, ButtonGroup g, string tip)
    {
        var b = new Button { Text = text, ToggleMode = true, ButtonGroup = g, TooltipText = tip, CustomMinimumSize = new Vector2(0, 36) };
        b.AddThemeStyleboxOverride("normal", Box(Panel2, Line, 1, 6, 10));
        b.AddThemeStyleboxOverride("hover", Box(Panel3, BoneMuted, 1, 6, 10));
        b.AddThemeStyleboxOverride("pressed", Box(TealDeep, Teal, 2, 6, 10));
        b.AddThemeStyleboxOverride("hover_pressed", Box(TealDeep, Teal, 2, 6, 10));
        b.AddThemeFontOverride("font", bold);
        return b;
    }

    Button ActionButton(string text, string tip)
    {
        var b = new Button { Text = text, TooltipText = tip, CustomMinimumSize = new Vector2(0, 40) };
        b.AddThemeFontOverride("font", bold);
        b.AddThemeFontSizeOverride("font_size", 16);
        return b;
    }

    Control BuildRow(CrewDef c)
    {
        var row = new Row { C = c };
        var b = new Button { FocusMode = FocusModeEnum.All, CustomMinimumSize = new Vector2(0, 54), SizeFlagsHorizontal = SizeFlags.ExpandFill };
        b.AddThemeStyleboxOverride("focus", Ring(new Color("7fe3d6"), 2, 7, 0));
        row.Btn = b;
        var h = new HBoxContainer();
        h.SetAnchorsAndOffsetsPreset(LayoutPreset.FullRect);
        h.OffsetLeft = 6; h.OffsetRight = -10; h.OffsetTop = 5; h.OffsetBottom = -5;
        h.AddThemeConstantOverride("separation", 10);
        var face = new TextureRect
        {
            Texture = Tex(c.Face), CustomMinimumSize = new Vector2(44, 44),
            ExpandMode = TextureRect.ExpandModeEnum.IgnoreSize, StretchMode = TextureRect.StretchModeEnum.KeepAspectCovered,
        };
        h.AddChild(face);
        var nv = new VBoxContainer { SizeFlagsHorizontal = SizeFlags.ExpandFill, Alignment = BoxContainer.AlignmentMode.Center };
        nv.AddThemeConstantOverride("separation", -2);
        row.Name = L(c.Name, 16, Bone, bold);
        nv.AddChild(row.Name);
        nv.AddChild(L(c.Role, 13, BoneMuted));
        h.AddChild(nv);
        row.Posting = L("", 14, BoneMuted);
        row.Posting.HorizontalAlignment = HorizontalAlignment.Right;
        row.Posting.CustomMinimumSize = new Vector2(120, 0);
        h.AddChild(row.Posting);
        b.AddChild(h);
        IgnoreMouse(h);
        b.Pressed += () => { selPerson = selPerson == c.Id ? null : c.Id; status = ""; Refresh(); };
        rows.Add(row);
        return b;
    }

    void DoReset()
    {
        hold.Reset();
        selRoom = hold.Room("hunterslodge") != null ? "hunterslodge" : hold.F.Rooms.FirstOrDefault()?.Id;
        selPerson = null; onlyAvailable = false; query = "";
        search.Text = "";
        allBtn.ButtonPressed = true;
        scroll.ScrollVertical = 0;
        status = "Hold restored to the start of the week.";
        Refresh();
    }

    // ---------------------------------------------------------------- refresh

    void Refresh()
    {
        // header
        int posted = hold.F.Crew.Count(c => !hold.IsFree(c.Id));
        staffLabel.Text = $"{posted} of {hold.F.Crew.Count} posted · {hold.F.Crew.Count - posted} available";
        foreach (var g in hold.F.Goods)
        {
            var (value, change, chip) = stockChips[g];
            int f = hold.Forecast(g);
            value.Text = hold.F.Stock[g].ToString();
            change.Text = $"{Hold.Signed(f)}/wk";
            change.AddThemeColorOverride("font_color", f > 0 ? Good : f < 0 ? Bad : BoneMuted);
            chip.TooltipText = $"{g}: {hold.F.Stock[g]} in store. Rooms make {hold.Produced(g)} a week, the hold eats {hold.F.Demand.GetValueOrDefault(g)}: {Hold.Signed(f)} a week.";
        }

        // rooms
        foreach (var t in tiles)
        {
            int n = hold.Count(t.Def.Id), cap = t.Def.Capacity;
            t.Occ.Text = $"{n}/{cap}";
            t.Occ.AddThemeColorOverride("font_color", n >= cap ? Brass : Bone);
            t.Out.Text = $"+{hold.Output(t.Def)} {t.Def.Good}";
            SetPips(t.Pips, n, cap);
            var names = hold.In(t.Def.Id).Select(c => c.Name).ToList();
            t.Btn.TooltipText = $"{t.Def.Name}: {t.Def.Rate} {t.Def.Good} per worker. {n}/{cap} posted" +
                (names.Count > 0 ? ": " + string.Join(", ", names) : "") + (n >= cap ? " (full)" : "") + ".\nClick to select this room.";
            var ids = hold.In(t.Def.Id).Select(c => c.Id).ToList();
            if (!ids.SequenceEqual(t.Shown) || ids.Contains(selPerson) != t.Shown.Contains(selPerson)) { t.Shown = ids; BuildSprites(t); }
            else foreach (var b in t.Sprites) b.Rect.Modulate = b.Crew == selPerson ? new Color(1.15f, 1.1f, 0.95f) : Colors.White;
            PaintTile(t);
        }

        // selected room detail
        var r = hold.Room(selRoom);
        detailArt.Texture = Tex(r.Art);
        detailName.Text = r.Name;
        int rn = hold.Count(r.Id);
        detailOut.Text = $"+{hold.Output(r)} {r.Good}/wk";
        detailGood.Text = $"Makes {r.Good}: {r.Rate} per worker each week";
        detailOcc.Text = $"{rn} of {r.Capacity} posted" + (rn >= r.Capacity ? " · full" : "");
        detailOcc.AddThemeColorOverride("font_color", rn >= r.Capacity ? Brass : Bone);
        SetPips(detailPips, rn, r.Capacity);
        var inRoom = hold.In(r.Id).Select(c => c.Name).ToList();
        detailNames.Text = inRoom.Count > 0 ? "Working: " + string.Join(", ", inRoom) : "No one works here yet.";

        // roster
        string q = query.Trim();
        int shown = 0;
        foreach (var row in rows)
        {
            bool vis = (!onlyAvailable || hold.IsFree(row.C.Id)) &&
                       (q == "" || row.C.Name.Contains(q, StringComparison.OrdinalIgnoreCase) || row.C.Role.Contains(q, StringComparison.OrdinalIgnoreCase));
            row.Btn.Visible = vis;
            if (vis) shown++;
            bool free = hold.IsFree(row.C.Id);
            row.Posting.Text = hold.PostingName(row.C.Id);
            row.Posting.AddThemeColorOverride("font_color", free ? Good : BoneMuted);
            bool sel = row.C.Id == selPerson;
            row.Btn.AddThemeStyleboxOverride("normal", sel ? Box(new Color("3a3320"), Brass, 2, 7, 0) : Box(Panel2, Panel3, 1, 7, 0));
            row.Btn.AddThemeStyleboxOverride("hover", sel ? Box(new Color("443b24"), Brass, 2, 7, 0) : Box(Panel3, BoneMuted, 1, 7, 0));
            row.Btn.AddThemeStyleboxOverride("pressed", Box(new Color("443b24"), Brass, 2, 7, 0));
            row.Btn.AddThemeStyleboxOverride("hover_pressed", Box(new Color("443b24"), Brass, 2, 7, 0));
            row.Btn.TooltipText = $"{row.C.Name}, {row.C.Role}: " + (free ? "available" : $"works in {hold.PostingName(row.C.Id)}") +
                                  (sel ? ". Click again to clear the selection." : ". Click to select.");
        }
        emptyLabel.Visible = shown == 0;
        countLabel.Text = shown == rows.Count ? $"{rows.Count} people" : $"Showing {shown} of {rows.Count}";

        // selection + actions
        var p = selPerson != null ? hold.Person(selPerson) : null;
        selLabel.Text = p == null ? "No one selected" : $"Selected: {p.Name}, {p.Role} · {hold.PostingName(p.Id)}";
        string block = hold.AssignBlock(selPerson, selRoom);
        assignBtn.Disabled = block != null;
        releaseBtn.Disabled = p == null || hold.IsFree(p.Id);
        assignBtn.TooltipText = block ?? (p != null && !hold.IsFree(p.Id) ? $"Move {p.Name} from {hold.PostingName(p.Id)} to {r.Name}" : $"Post {p?.Name} to {r.Name}");
        releaseBtn.TooltipText = p == null ? "Select a person first" : hold.IsFree(p.Id) ? $"{p.Name} has no posting" : $"Take {p.Name} off {hold.PostingName(p.Id)}";
        if (!string.IsNullOrEmpty(status)) { hintLabel.Text = status; hintLabel.AddThemeColorOverride("font_color", Good); }
        else
        {
            hintLabel.Text = block ?? (!hold.IsFree(p.Id) ? $"Assign moves {p.Name} to {r.Name}." : $"Assign posts {p.Name} to {r.Name}.");
            hintLabel.AddThemeColorOverride("font_color", block != null && p != null ? Bad : BoneMuted);
        }
    }

    void SetPips(HBoxContainer box, int n, int cap)
    {
        while (box.GetChildCount() < cap) box.AddChild(new Panel { CustomMinimumSize = new Vector2(11, 11), MouseFilter = MouseFilterEnum.Ignore, SizeFlagsVertical = SizeFlags.ShrinkCenter });
        while (box.GetChildCount() > cap) { var c = box.GetChild(box.GetChildCount() - 1); box.RemoveChild(c); c.QueueFree(); }
        for (int i = 0; i < cap; i++)
        {
            var pip = (Panel)box.GetChild(i);
            pip.AddThemeStyleboxOverride("panel", i < n ? Box(n >= cap ? Brass : Teal, default, 0, 3, 0) : Box(new Color(0, 0, 0, 0.3f), BoneMuted, 1, 3, 0));
        }
    }

    void PaintTile(RoomTile t)
    {
        bool sel = t.Def.Id == selRoom;
        var s = sel ? Ring(Brass, 4, 8, 0) : t.Hover ? Ring(Bone, 2, 8, 0) : Ring(Line, 1, 8, 0);
        if (sel) { s.ShadowColor = new Color(Brass, 0.35f); s.ShadowSize = 6; }
        t.Frame.AddThemeStyleboxOverride("panel", s);
        t.FocusRing.Visible = t.Focus;
        t.Name.AddThemeColorOverride("font_color", sel ? Brass : Bone);
    }

    void BuildSprites(RoomTile t)
    {
        foreach (var b in t.Sprites) b.Rect.QueueFree();
        t.Sprites.Clear();
        int i = 0;
        foreach (var c in hold.In(t.Def.Id))
        {
            var rect = new TextureRect
            {
                Texture = Tex(c.Sprite), ExpandMode = TextureRect.ExpandModeEnum.IgnoreSize,
                StretchMode = TextureRect.StretchModeEnum.Scale, MouseFilter = MouseFilterEnum.Ignore,
                Modulate = c.Id == selPerson ? new Color(1.15f, 1.1f, 0.95f) : Colors.White,
            };
            t.Layer.AddChild(rect);
            t.Sprites.Add(new Bob { Rect = rect, Crew = c.Id, Phase = i * 1.37f + t.Def.Id.Length * 0.41f, Speed = 2.1f + (i % 3) * 0.35f });
            i++;
        }
        t.Empty.Visible = t.Sprites.Count == 0;
        LayoutSprites(t);
    }

    void LayoutSprites(RoomTile t)
    {
        float W = t.Btn.Size.X, H = t.Btn.Size.Y - 64;
        int n = t.Sprites.Count;
        if (n == 0 || W <= 0 || H <= 0) return;
        float usable = W - 12;
        float aspect = t.Sprites.Average(b => (float)b.Rect.Texture.GetWidth() / Mathf.Max(1f, b.Rect.Texture.GetHeight()));
        // shrink crowded rooms so neighbours overlap by at most ~45% and each figure stays readable
        float fitW = usable / (1 + 0.55f * (n - 1));
        float h = Mathf.Min(Mathf.Min(H - 6, 118), fitW / aspect);
        var widths = t.Sprites.Select(b => { var tx = b.Rect.Texture; return h * tx.GetWidth() / Mathf.Max(1f, tx.GetHeight()); }).ToList();
        float avg = widths.Average();
        float step = n == 1 ? 0 : Mathf.Min(avg * 0.9f, (usable - avg) / (n - 1));
        float span = step * (n - 1) + avg;
        float x0 = (W - span) / 2;
        for (int i = 0; i < n; i++)
        {
            var b = t.Sprites[i];
            float lift = (i % 2 == 1) ? 6 : 0;    // staggered rows: alternate figures stand a little further back
            float hh = h - lift;
            float w = widths[i] * hh / h;
            b.Rect.Size = new Vector2(w, hh);
            b.Rect.PivotOffset = new Vector2(w / 2, hh);
            b.BaseY = H - hh - 2 - lift;
            b.Rect.Position = new Vector2(x0 + step * i + (avg - w) / 2, b.BaseY);
            b.Rect.ZIndex = 0;
            t.Layer.MoveChild(b.Rect, -1);
        }
        // front figures (even index) drawn last so the staggered back row sits behind
        foreach (var b in t.Sprites.Where((_, k) => k % 2 == 0)) t.Layer.MoveChild(b.Rect, -1);
    }
}
