"""Cuts only the named roofs: python3 cutsome.py t5-c-5 ... (cuttier.py <t> roofs does a whole tier)"""
import sys, json, pieces3 as Q
if __name__ == '__main__':
    K = Q.crowns(sys.argv[1:]); f = Q.H+'/raw/kit/kit3.json'; J = json.load(open(f)); J.update(K); json.dump(J, open(f, 'w')); print(len(K), 'pieces', sorted(K))
