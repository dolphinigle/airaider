"""E-0707: the last checks of E-0564, run as they are on the new rows (the rows and folder of unit_table are swapped for ours).
  python3 last.py check         -> final_check.py over all 18 tables, old and new rows together (raw/merged)
  python3 last.py read TABLE    -> final_read.py on the table's new rows -> tables/TABLE/final-notes.json
  python3 last.py fix TABLE     -> final_fix.py: only the wrong words change"""
import glob, json, os, runpy, shutil, sys
c, T = sys.argv[1], (sys.argv + ['elf-man'])[2]; sys.argv = ['combat.py', 'x', T]; import combat as C; U = C.U
if c == 'check':
    M = C.ME + '/raw/merged/tables'; shutil.rmtree(C.ME + '/raw/merged', ignore_errors=True)
    for t in C.TABLES:
        os.makedirs(f'{M}/{t}/rows')
        for f in glob.glob(f'{C.E}/tables/{t}/rows/*.json') + glob.glob(f'{C.ME}/tables/{t}/rows/*.json'): shutil.copy(f, f'{M}/{t}/rows/')
    U.HERE = C.ME + '/raw/merged'; runpy.run_path(C.E + '/final_check.py', run_name='__main__')
else:
    U.D = C.D; U.rows = lambda kind=None: C.new(T); U.save = C.save; sys.argv = [c, T]; runpy.run_path(C.E + f'/final_{c}.py', run_name='__main__')
