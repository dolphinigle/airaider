#!/usr/bin/env python3
"""The newspaper's own engravings (docs/design/woodcuts.md section 4):

    content/records/engravings.json          each with its kind: large (no line), advert, news
    content/text/en/records/engravings.json  the line under it

Their pictures lie in the assets under the same names.
"""
import json

from rows import key, stop, write_rows, write_words

LIST = '/mnt/work/airaider/assets/v6/newspaper/newspaper.json'


def convert():
    listed = json.load(open(LIST))
    for row in listed:
        if row['picture'] != f'{row["id"]}.webp' or bool(row.get('line')) == (row['kind'] == 'large'):
            stop(f'engraving {row["id"]}: another picture than its name, or a line where there is none')
    write_rows('records/engravings.json', [{'key': key(row['id']), 'kind': row['kind']} for row in listed], 709)
    write_words('records/engravings.json', {key(row['id']): {'line': row['line']} for row in listed if row.get('line')})


if __name__ == '__main__':
    convert()
