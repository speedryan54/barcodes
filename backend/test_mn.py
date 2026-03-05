from engine.config_loader import ConfigLoader
from engine.compiler import compile_barcode

def test_mn():
    loader = ConfigLoader()
    config = loader.get("MN")
    
    if not config:
        print("MN config not found!")
        return
        
    # Matches MN 1.xml payload variables
    data = {
        "DCS": "Hull", "DAC": "Dewey", "DBB": "19920818", "DBC": "1", "DAU": "69", "DAW": "169", "DAY": "BRO",
        "DAG": "5013 162ND St W", "DAI": "Lakeville", "DAK": "550442325", "DAQ": "N800232449179", 
        "DBD": "20230212", "DBA": "20270818", "DCA": "D"
    }
    
    try:
        result = compile_barcode("MN", data, config)
        print("--- Compiled MN Barcode Data ---")
        out = result.raw_aamva
        print(out)
        
        # Verification checks based on AAMVA V09 MN structure
        assert "\nDAJMN\n" in out, "MN hardcoded state error"
        assert "\nDDAF\n" in out, "REAL ID statically failed"
        assert "\nDDEN\n" in out and "\nDDFN\n" in out, "Truncation strings failed"
        assert "\nDAU069 in\n" in out, "Height formatted string failed"
        assert "\nDAW169\n" in out, "Weight raw string failed"
        assert "636038090002" in out, "AAMVA Header block mapping failed" 
        assert "DL" in out and "ZM" in out, "Subfile parsing failed"
        assert "\nAN\n" in out and "\nBN\n" in out, "ZM Subfile flag defaults failed"
        
        # Custom Algorithm tests for DCF and DCK missing
        assert "DCF0000000" in out and len(out.split("DCF")[1].split("\n")[0]) == 14, "DCF zero paddle random string generation completely failed"
        assert "DCKN800232449179" in out and "01\n" in out.split("DCK")[1], "DCK algorithmic generation completely failed"
        
        print(">>> MN logic tests passed! <<<")
    except Exception as e:
        print(f"Test failed: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    test_mn()
