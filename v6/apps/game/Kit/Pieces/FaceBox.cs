using Misfits.Core;
using Misfits.Game.People;
using Misfits.Units;

namespace Misfits.Game.Kit.Pieces;

/// <summary>Somebody's painted face. The right mouse button opens their page, wherever it stands (point 4369).</summary>
public sealed partial class FaceBox : PictureBox
{
    private Id<Unit>? _who;

    public FaceBox(KitTools kit, Id<Unit> who, Key<Look> look) : this(kit, who, KeyOf(look)) { }

    /// <summary>Of nobody yet, for a row that is filled later.</summary>
    public FaceBox(KitTools kit) : this(kit, (Id<Unit>?)null, "icons/" + Signs.Is + "merc") { }

    private FaceBox(KitTools kit, Id<Unit>? who, string key) : base(kit, key, fills: true)
    {
        _who = who;
        this.Opens(kit, () => { if (_who is { } one) kit.Meets(one); });
    }

    /// <summary>Somebody else in the same place.</summary>
    public void Show(Id<Unit> who, Key<Look> look) => (_who, Key) = (who, KeyOf(look));

    private static string KeyOf(Key<Look> look) => $"people/{look}/face-1";
}
