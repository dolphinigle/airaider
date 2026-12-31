using System.Net;
using Misfits.Home;

switch (args)
{
    case ["put", var folder, var version, var made]:
        new Store(folder).Put(version, made);
        Console.WriteLine($"{version} is up.");
        return 0;
    case ["serve", var folder, var port]:
        await Server.On(new Store(folder), IPAddress.Any, int.Parse(port)).RunAsync();
        return 0;
    default:
        Console.Error.WriteLine("put <store> <version> <folder with windows and linux>   or   serve <store> <port>");
        return 2;
}
