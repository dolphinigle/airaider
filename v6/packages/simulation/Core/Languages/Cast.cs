namespace Misfits.Core;

/// <summary>A place on the cast sheet, by its name in content: the people A and B, the factions f and g.</summary>
public readonly record struct Role<T>(string Name) : IRole where T : notnull
{
    Type IRole.Of => typeof(T);
    public override string ToString() => Name;
}

public interface IRole
{
    string Name { get; }
    internal Type Of { get; }
}

/// <summary>Who stands where when a condition or an effect speaks of somebody, and the fact that was just told, if there is one.</summary>
public sealed class Cast
{
    public static readonly Cast Nobody = new([], null);
    private readonly (string Role, object Who)[] _all;

    private Cast((string Role, object Who)[] all, Fact? told)
    {
        _all = all;
        Told = told;
    }

    public Fact? Told { get; }

    public static Cast Of(Fact told) => new([], told);

    public Cast With<T>(Role<T> role, T who) where T : notnull => With((IRole)role, who);

    /// <summary>Who stands there. A condition may ask only for those it names, and they are always filled when it is asked.</summary>
    public T Who<T>(Role<T> role) where T : notnull => (T)(Find(role) ?? throw new InvalidOperationException($"{role.Name} is not on the cast sheet."));

    /// <summary>Who stands there, or nobody.</summary>
    public T? Maybe<T>(Role<T> role) where T : struct => (T?)Find(role);

    internal object? Find(IRole role)
    {
        foreach ((string name, object who) in _all)
            if (name == role.Name) return who;
        return null;
    }

    internal bool Holds(object who) => _all.Any(one => one.Who.Equals(who));
    internal Cast With(IRole role, object who) => new([.. _all.Where(one => one.Role != role.Name), (role.Name, who)], Told);
}
