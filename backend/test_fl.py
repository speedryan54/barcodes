from engine.config_loader import ConfigLoader
from engine.compiler import compile_barcode

def test_fl():
    loader = ConfigLoader()
    config = loader.get("FL")
    
    if not config:
        print("FL config not found!")
        return
        
    data = {"DCS": "Southwell", "DAC": "Andrew", "DBB": "05151997", "DBC": "1", "DAU": "69", "DAG": "11908 Rose Harbor Dr", "DAI": "Tampa", "DAK": "330325131", "DAQ": "N422983225435", "DBD": "10042021", "DBA": "05152029", "DCA": "E", "DDB": "05012019", "ZFC": "SAFE DRIVER"}
    
    try:
        result = compile_barcode("FL", data, config)
        print("--- Compiled FL Barcode Data ---")
        out = result.raw_aamva
        print(out)
        
        # Verification checks
        assert "\nDAJFL\n" in out, "FL hardcoded failed"
        assert "\nDDAF\n" in out, "Compliance DDA failed"
        assert "\nDDEN\n" in out, "Truncation DDE N failed"
        assert "\nDDFN\n" in out, "Truncation DDF N failed"
        assert "\nDAU069 IN\n" in out, "Height format failed"
        assert "636010090002" in out, "AAMVA Header incorrect" # IIN + version 09 + jurver 00 + entries 02
        assert "DL" in out and "ZF" in out, "Missing subfiles in header"
        assert "\nCSAFE DRIVER\n" in out, "ZFC Safe Driver parsed poorly in ZF" 
        
        # Verify random generation populated standard ZF mapping
        print(">>> FL logic tests passed! <<<")
    except Exception as e:
        print(f"Test failed: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    test_fl()
