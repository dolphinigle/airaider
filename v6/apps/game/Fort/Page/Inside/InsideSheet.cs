using Godot;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Kit;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Inside;

/// <summary>A part of a building's sheet: it gets the whole page again after every command.</summary>
internal abstract partial class InsideSheet : Control
{
    /// <summary>Lays it anew for another size, or for what has changed.</summary>
    public abstract void Show(InsideView view);

    /// <returns>Whether Escape had something to put back.</returns>
    public virtual bool StepBack() => false;

    /// <summary>The first sheet of a building, by what it does.</summary>
    public static InsideSheet For(InsideView view, KitTools kit, Playing playing, Action<Goes> goes) => view switch
    {
        { Tiles: not null } => new TilesSheet(kit, playing),
        { Need: not null } => new NeedSheet(kit, playing),
        { Stores: not null } => new StoresSheet(kit, playing, goes),
        { Relics: not null } => new ReliquarySheet(kit, goes),
        { Pens: not null } => new PrisonSheet(kit, goes),
        { Beds: not null } => new BedsSheet(kit),
        { Control: not null } => new ControlSheet(kit, playing),
        { Holiday: not null } => new HolidaySheet(kit),
        { Classroom: not null } => new ClassroomSheet(kit, playing),
        { Lessons: not null } => new LessonsSheet(kit, playing),
        { WarRoom: not null } => new WarRoomSheet(kit, playing),
        { Arsenal: not null } => new ArsenalSheet(kit),
        { Contracts: not null } => new ContractsSheet(kit, playing, goes),
        { Search: not null } => new SearchSheet(kit, playing, goes),
        _ => new PlainSheet(kit, playing),
    };

    protected static void Lie(Control part, Rect2 where) => (part.Position, part.Size) = (where.Position, where.Size);
}
