import xml.etree.ElementTree as ET
import glob

print(f"{'File':<15} {'DAQ':<15} {'DCF':<25} {'DCK':<15} {'ZTA':<5}")
for f in glob.glob('C:/Users/Admin/Documents/barcodes/backend/Samples/TX/*.xml'):
    tree = ET.parse(f)
    root = tree.getroot()
    daq, dcf, dck, zta = '', '', '', ''
    for sf in root.findall('subfile'):
        des = sf.get('designator')
        for el in sf.findall('element'):
            fid = el.get('id')
            if des == 'DL':
                if fid == 'DAQ': daq = el.text
                if fid == 'DCF': dcf = el.text
                if fid == 'DCK': dck = el.text
            elif des == 'ZT':
                if fid == 'A': zta = el.text
    print(f"{f.split('/')[-1]:<15} {daq:<15} {dcf:<25} {dck:<15} {zta:<5}")
