import xml.etree.ElementTree as ET
import glob
import os

for f in glob.glob('C:/Users/Admin/Documents/barcodes/backend/Samples/TX/*.xml'):
    tree = ET.parse(f)
    root = tree.getroot()
    dl_fields = []
    zt_fields = {}
    for sf in root.findall('subfile'):
        des = sf.get('designator')
        for el in sf.findall('element'):
            if des == 'DL':
                dl_fields.append(el.get('id'))
            elif des == 'ZT':
                zt_fields[el.get('id')] = el.text
    print(f"{os.path.basename(f)}:")
    print("  DL Count:", len(dl_fields))
    print("  DL Fields:", ",".join(dl_fields))
    print("  ZT Fields:", zt_fields)
