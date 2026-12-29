python3 qualities.py voices | tail -2; python3 qualities.py send
for i in $(seq 40); do sleep 10; o=$(python3 qualities.py get); echo "$o" | grep -q 'SUCCEEDED\|FAILED\|CANCEL\|EXPIRED' && break; done; echo "$o" | tail -4; ls raw/qualities/clips | wc -l; python3 measure.py | tail -32 | sed 's/np.float64//g'
