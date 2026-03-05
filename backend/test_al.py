from engine.config_loader import ConfigLoader
from engine.compiler import compile_barcode

def test_al():
    loader = ConfigLoader()
    config = loader.get("AL")
    
    if not config:
        print("AL config not found!")
        return
        
    # Matches AL 2.xml roughly, excluding DCF/DCK to test auto-gen logic
    data = {
        "DCS": "Worley", "DAC": "Kristin", "DBB": "19890819", "DBC": "2", "DAU": "66", "DAY": "BRO",
        "DAG": "809 Cedar St", "DAI": "Greenville", "DAK": "360372335", "DAQ": "23161860", 
        "DBD": "20251018", "DBA": "20291018", "DCA": "D", "DCE": "3", "DAZ": "BLK", "_real_id": "Y"
    }
    
    try:
        result = compile_barcode("AL", data, config)
        print("--- Compiled AL Barcode Data ---")
        out = result.raw_aamva
        print(out)
        
        # Verification checks based on AAMVA format and XML logic mapping
        assert "\nDAJAL\n" in out, "AL hardcoded state code failed"
        assert "\nDDAF\n" in out, "Compliance DDA REAL ID failed"
        assert "\nDDEU\n" in out, "Truncation DDE U failed"
        assert "\nDDFU\n" in out, "Truncation DDF U failed"
        assert "\nDAU066 in\n" in out, "Height format failed"
        assert "\nDCE3\n" in out, "Weight Range parsing failed"
        assert "636033040302" in out, "AAMVA Header incorrect. Should be 636033 04 03 02" 
        assert "DL" in out and "ZA" in out, "Missing subfiles in header block"
        assert "\nAY\n" in out and "\nBN\n" in out and "\nDY\n" in out, "ZA Subfile boolean flags failed"
        
        # Verify custom missing payloads algorithm
        assert "DCFNONE\n" in out, "DCF NONE payload missing"
        assert "DCK23161860" in out and out.split("DCK23161860")[1][:10].isnumeric() and out.split("DCK23161860")[1][10:12] == "01", "DCK Custom deterministic structure missing or failed to append .01"
        
        print(">>> AL logic tests passed! <<<")
    except Exception as e:
        print(f"Test failed: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    test_al()
