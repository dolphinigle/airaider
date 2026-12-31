using Misfits.Core;

namespace Misfits.Game.Fort.Page;

/// <summary>Everything the fort's page shows (Views.md, "The fort"). Until the modules are there it is made by hand (HandMadeFort).</summary>
public sealed record FortPageView(FortView Fort, TopBarView Bar, Seq<MenuView> Menus, GoodsBarView Goods, TrayView Tray, MusicView? Music);

/// <param name="RaidIn">Weeks until the next raid; null while none is known.</param>
/// <param name="Thralls">Null before the first captive: the bar shows only what the company has.</param>
public sealed record TopBarView(int Week, Season Season, int? RaidIn, int Tier, Amount Gold, PrestigeView Prestige, Amount Morale, Amount MoraleChange, int Working, int Manpower, ThrallsView? Thralls, int Injured, int Leaving);

/// <param name="Free">What isn't used by a building.</param>
/// <param name="Grace">Weeks that are left before too little of it hurts.</param>
/// <param name="ToNext">How far the way to the next reward is gone, in hundredths; and how far it will be after this week.</param>
public sealed record PrestigeView(Amount Free, Amount Change, int Grace, int ToNext, int AfterWeek);

public sealed record ThrallsView(Amount Terror, Amount TerrorChange, int Captives, int Places, int Control, int Defiance);

/// <summary>A place the player can go to from here.</summary>
public enum Goes
{
    Build, Goods, Quests, People, Goals, Newspaper, Captives, MailRoom, Teaching, Fortune, Market, Inventory, Relics, Embassy, WarRoom, Journal,
    Calendar, Raid, Prestige, WeekReport, Jobs, Morale, Terror, Injured, Leaving, Menu, EndWeek,
    Rooms, DataView, JobsLayer, Toggles, Decorate,
}

/// <param name="Waiting">How many wait there. 0: no number.</param>
/// <param name="Opens">What opens it, as long as it is locked.</param>
public sealed record MenuView(Goes To, int Waiting = 0, Line? Opens = null);

public sealed record GoodsBarView(Seq<MakerView> Makers);

/// <summary>A building and the goods it makes.</summary>
public sealed record MakerView(string Building, Line Name, Seq<GoodView> Goods);

/// <param name="Needed">What a week needs of it.</param>
public sealed record GoodView(string Good, Line Name, int Stock, int Change, int Needed)
{
    public bool IsOut => Stock <= 0;
    public bool IsShort => !IsOut && Stock < Needed;
}

/// <param name="Sort">The skill they are sorted by, whose level stands on each card.</param>
/// <param name="Of">How many people there are in all.</param>
public sealed record TrayView(string Sort, Line SortName, int Of, Seq<CardView> Cards);

/// <param name="Look">Whose face: "orc-man/cooking-2".</param>
/// <param name="HalfStars">Its rarity: 2 is one star, 3 one and a half ... 10 five.</param>
/// <param name="Works">The building it works in. Null: nowhere.</param>
/// <param name="Best">What they are best at, for the filters.</param>
public sealed record CardView(string Name, string Look, int HalfStars, int Level, int Skill, Knack Best, string? Works = null, bool IsThrall = false, bool IsHurt = false, bool IsIdle = false);

public enum Knack { Melee, Ranged, Magic, Crafts }

public sealed record MusicView(string Title, string Artist);
