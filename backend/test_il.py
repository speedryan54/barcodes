from engine.config_loader import ConfigLoader
from engine.compiler import compile_barcode

def test_il():
    loader = ConfigLoader()
    config = loader.get("IL")
    
    if not config:
        print("IL config not found!")
        return
        
    # Matches IL 1.xml roughly
    data = {
        "DCS": "Staton", "DAC": "Latasha", "DBB": "19890103", "DBC": "2", "DAU": "67", "DAY": "BRO",
        "DAG": "305D Woodcreek Dr", "DAI": "Bolingbrook", "DAK": "60440", "DAQ": "S17456006813", 
        "DBD": "20241226", "DBA": "20280103", "DCA": "D", "_real_id": "Y", "_donor": "Y"
    }
    
    try:
        result = compile_barcode("IL", data, config)
        print("--- Compiled IL Barcode Data ---")
        out = result.raw_aamva
        print(out)
        
        # Verification checks
        assert "\nDAJIL\n" in out, "IL hardcoded failed"
        assert "\nDDAF\n" in out, "Compliance DDA REAL ID failed"
        assert "\nDDEN\n" in out, "Truncation DDE N failed"
        assert "\nDAU067 in\n" in out, "Height format failed"
        assert "\nDAK604400000\n" in out, "ZIP padding failed"
        assert "636035080002" in out, "AAMVA Header incorrect" # IIN 636035 + version 08 + jurver 00 + entries 02
        assert "DL" in out and "ZI" in out, "Missing subfiles in header"
        assert "\nAORG\n" in out, "ZI Donor 'ORG' parsed poorly in ZI"
        
        # Verify custom lengths inside the payload block
        assert "S17456006813IL" in out and out.split("S17456006813IL")[1][:4].isalnum() and out.split("S17456006813IL")[1][4:6] == "01", "DCK Custom suffix failed"
        
        print(">>> IL logic tests passed! <<<")
    except Exception as e:
        print(f"Test failed: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    test_il()
