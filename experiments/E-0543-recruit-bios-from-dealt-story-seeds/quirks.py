import subprocess,os,json,re
def c(u):
    s="You write for a fantasy mercenary game that ships on Steam. Players read a short bio of each mercenary, and some bios mention a quirk. Plain everyday words; real things real people do; nothing cute, poetic or forced."
    p=subprocess.run([os.path.expanduser('~/.local/bin/claude'),'-p','--model','sonnet','--system-prompt',s,'--output-format','json','--tools',''],input=u,capture_output=True,text=True,env=dict(os.environ,MAX_THINKING_TOKENS='0'),cwd='/tmp')
    return [x.strip(' -.') for x in json.loads(p.stdout)['result'].split('\n') if 6<len(x)<120]
small=c("Write 200 small quirks, two to six words each, lower case, as \"prone to yawns\", \"hums while working\", \"hates wet socks\". Little habits, likes, dislikes, ways of moving, eating, sleeping, talking, sitting, working. All different. One a line, nothing else.")
big=c("Write 80 bigger quirks, eight to eighteen words each, lower case, starting with a verb, as \"thinks anyone could swing a greatsword like they do, when they are simply that gifted\" or \"gives money to anyone who asks, then wonders where it went\". Each is a wrong idea, a blind spot or a way of treating people that the rest of the company has noticed. All different. One a line, nothing else.")
json.dump({'small':small,'big':big},open('quirks.json','w'),indent=1); print(len(small),small[::8]); print(len(big),big[::6])
