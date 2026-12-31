using System.Net;
using System.Net.Sockets;

namespace Misfits.Home;

/// <summary>Who may ask: this PC and the home network, nobody else.</summary>
public static class HomeNetwork
{
    private static readonly IPNetwork[] Ours =
        [IPNetwork.Parse("127.0.0.0/8"), IPNetwork.Parse("10.0.0.0/8"), IPNetwork.Parse("172.16.0.0/12"), IPNetwork.Parse("192.168.0.0/16")];

    public static bool Has(IPAddress? who)
    {
        if (who is { IsIPv4MappedToIPv6: true }) who = who.MapToIPv4();
        return who is { AddressFamily: AddressFamily.InterNetwork } && Ours.Any(network => network.Contains(who));
    }
}
