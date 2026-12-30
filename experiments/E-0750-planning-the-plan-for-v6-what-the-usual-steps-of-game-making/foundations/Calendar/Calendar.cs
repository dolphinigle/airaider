using Misfits.Core;
namespace Misfits.Calendar;

public enum Season { Spring, Summer, Autumn, Winter }
public sealed record Date(int Week) { public Season Season => (Season)((Week - 1) / 4 % 4); }

/// <summary>Which week it is. Low down, since nearly everybody asks.</summary>
public sealed class CalendarModule : Module
{
    internal static readonly Pen<Date> Pen = new("calendar", 1, new(1));
    public static readonly Part<Date> Now = Pen.Part;
    public override void Add(Registry to) => to.Part(Now);
    public static void Turn(Change x) => x.Set(Pen, new(x.Now.Of(Now).Week + 1));
}
