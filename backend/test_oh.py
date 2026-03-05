import sys
import traceback
from engine.config_loader import ConfigLoader
from engine.compiler import _get_compute, compile_barcode

def run_test():
    try:
        loader = ConfigLoader()
        config = loader.get("OH")
        data = {
            "DAQ": "123456",
            "DCS": "DOE",
            "DAC": "JOHN",
            "DBB": "01011990",
            "DBA": "01012028",
            "DBD": "01012024",
            "DAU": "070 in",
            "DAW": "150"
        }
        
        print("Testing compute...")
        compute_fn = _get_compute(config)
        if compute_fn:
            computed = compute_fn(data)
            print("Computed fields:")
            for k in ["DAX", "DCE", "DCF", "DCK"]:
                print(f"  {k}: {computed.get(k)}")
        
        print("\nTesting compile_barcode...")
        result = compile_barcode("OH", data, config)
        print("Success! SVG generated.")
    except Exception as e:
        traceback.print_exc()

if __name__ == "__main__":
    run_test()
