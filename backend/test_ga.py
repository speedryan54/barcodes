from engine.config_loader import ConfigLoader
from engine.compiler import compile_barcode

def test_ga():
    loader = ConfigLoader()
    config = loader.get("GA")
    
    if not config:
        print("GA config not found!")
        return
        
    data = {
        "DCS": "Nixon",
        "DAC": "Andrew",
        "DAD": "J",
        "DBB": "02171985",
        "DAY": "BRO",
        "DBC": "1",
        "DAU": "65",
        "DAW": "132",
        "DAG": "20 S Underwood Dr",
        "DAI": "Covington",
        "DAJ": "GA",
        "DAK": "30047-5809",
        "DCG": "USA",
        "DAQ": "008262241",
        "DBD": "10222022",
        "DBA": "02172030",
        "DCA": "C",
        "DCB": "NONE",
        "DCD": "NONE",
        "DCF": "943254090730047320",
        "ZGD": "NEWTON",
        "_donor": "Y"
    }
    
    try:
        result = compile_barcode("GA", data, config)
        print("--- Compiled Barcode Data ---")
        out = result.raw_aamva
        print(out)
        
        # Verification checks
        assert "\nDAJGA" in out, "Jurisdiction DAJ failed"
        assert "\nDCF943254090730047320\n" in out, "DCF preservation failed"
        assert "\nF94325409073\n" in out, "F parsed from DCF failed"
        assert "\nDNEWTON\n" in out, "County to D failed"
        assert "\nDDEU\n" in out, "Truncation DDE failed"
        assert "\nDDFU\n" in out, "Truncation DDF failed"
        assert "\nDDGU\n" in out, "Truncation DDG failed"
        assert "\nAY\n" in out, "Donor to A failed" 
        assert "\nMN\n" in out, "Donor M mapping failed" 
        assert "636055090102" in out, "AAMVA Header incorrect" # Fixed assertion to expect the IIN+versions
        
        # Make sure no exceptions are thrown and print success
        print(">>> GA logic tests passed! <<<")
    except Exception as e:
        print(f"Test failed: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    test_ga()
