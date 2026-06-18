"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useState } from "react";

export default function HomePage() {
  const router = useRouter();
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  // Mock DL form inputs matching the image
  const [mockForm, setMockForm] = useState({
    dlNumber: "C7289427",
    firstName: "Joe",
    lastName: "Meza",
    middleName: "William",
    address: "516 Anson Ct",
    city: "Rohnert Park",
    zipCode: "875420000",
    dlClass: "C",
    sex: "M",
    donor: "No",
    birthDate: "01151970",
    issueDate: "08262021",
    expiryDate: "01152026",
    dd: "08/25/202165508/AAFD/26",
    icn: "21237D12345670401"
  });

  const pricingPackages = [
    { name: "XXS", price: "$3", qty: "1 pc", perPc: "$3/pc" },
    { name: "XS", price: "$12", qty: "5 pcs", perPc: "$2.4/pc" },
    { name: "S", price: "$19", qty: "10 pcs", perPc: "$1.9/pc" },
    { name: "M", price: "$39", qty: "20 pcs", perPc: "$1.95/pc" },
    { name: "L", price: "$79", qty: "50 pcs", perPc: "$1.58/pc" },
    { name: "XL", price: "$99", qty: "100 pcs", perPc: "$0.99/pc" },
    { name: "XXL", price: "$169", qty: "200 pcs", perPc: "$0.84/pc" },
    { name: "XXXL", price: "$299", qty: "500 pcs", perPc: "$0.60/pc" },
  ];

  const faqs = [
    {
      q: "How to create barcode?",
      a: "Simply select your state, fill in the AAMVA field form, preview the data structure, and click Compile. You can download vector (SVG) or raster (PNG) files ready for immediate integration."
    },
    {
      q: "How to purchase barcodes packages?",
      a: "Top up your balance on the Balance page using our simple deposit flows. Each generation deducts $1.00 from your account balance, or choose a package rate for volume compilation."
    },
    {
      q: "How to check the generated barcode?",
      a: "You can check your generated barcode using any hardware scanner or standard driver's license parser apps on your mobile phone. We guarantee a 100% success rate matching official AAMVA guidelines."
    },
    {
      q: "Referral program guide",
      a: "Generate your unique link in the dashboard and invite your friends. You will earn a 20% commission from each of their package purchases, credited directly to your balance."
    },
    {
      q: "API usage tutorial",
      a: "Developers can automate generation using our REST API. Simply send your JWT auth token along with the state code and field values to receive a high-resolution barcode response."
    }
  ];

  return (
    <main className="min-h-screen bg-slate-950 text-white font-sans overflow-x-hidden selection:bg-indigo-500 selection:text-white">

      {/* Background decorations */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[600px] pointer-events-none overflow-hidden z-0 opacity-30">
        <div className="absolute -top-[20%] left-[20%] w-[500px] h-[500px] rounded-full bg-indigo-600 blur-[120px]" />
        <div className="absolute -top-[10%] right-[20%] w-[400px] h-[400px] rounded-full bg-cyan-600 blur-[100px]" />
      </div>

      {/* Hero Section */}
      <section className="relative z-10 max-w-6xl mx-auto px-6 pt-20 pb-16 text-center space-y-8">
        <div className="space-y-4">
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight bg-gradient-to-b from-white to-slate-400 bg-clip-text text-transparent">
            PDF417.ME
          </h1>
          <p className="text-xl md:text-2xl text-slate-300 font-medium max-w-3xl mx-auto">
            Simple and powerful service for creating 100% valid PDF417 barcodes for a US Driver's License.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-4 pt-4">
          <a
            href="https://t.me/pdf417pro"
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl transition shadow-lg shadow-blue-500/25 flex items-center gap-2 text-sm"
          >
            Join Telegram
          </a>
          <button
            onClick={() => router.push("/states")}
            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl transition shadow-lg shadow-indigo-500/25 text-sm"
          >
            Get Started
          </button>
          <a
            href="#features"
            className="px-6 py-3 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 rounded-xl transition text-sm"
          >
            Our Features
          </a>
          <a
            href="#faq"
            className="px-6 py-3 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 rounded-xl transition text-sm"
          >
            How does it work?
          </a>
        </div>
      </section>

      {/* Validity Grid */}
      <section id="features" className="relative z-10 max-w-6xl mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-slate-900/50 border border-slate-800/80 rounded-2xl p-8 hover:border-slate-700 transition space-y-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-650/40 border border-indigo-500/30 flex items-center justify-center text-indigo-400 font-bold text-lg">
            ✓
          </div>
          <h3 className="text-xl font-bold text-white">Validity 100%</h3>
          <p className="text-slate-400 text-sm leading-relaxed">
            We create barcodes in accordance with official AAMVA documentation, so they are exactly the same as the original documents barcodes.
          </p>
        </div>

        <div className="bg-slate-900/50 border border-slate-800/80 rounded-2xl p-8 hover:border-slate-700 transition space-y-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-650/40 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-bold text-lg text-emerald-500">
            $
          </div>
          <h3 className="text-xl font-bold text-white">Best price</h3>
          <p className="text-slate-400 text-sm leading-relaxed">
            We offer the best price on the market. On average, one barcode costs 2 times cheaper than competitors. Take a look at our <Link href="/pricing" className="text-indigo-400 underline hover:text-indigo-300">prices</Link> and you will be surprised!
          </p>
        </div>

        <div className="bg-slate-900/50 border border-slate-800/80 rounded-2xl p-8 hover:border-slate-700 transition space-y-4">
          <div className="w-12 h-12 rounded-xl bg-cyan-650/40 border border-cyan-500/30 flex items-center justify-center text-cyan-400 font-bold text-lg">
            ☺
          </div>
          <h3 className="text-xl font-bold text-white">Easy to use</h3>
          <p className="text-slate-400 text-sm leading-relaxed">
            We have been developing our product with a focus on usability and speed of use. User-friendly and responsive UI, random data generators and much more.
          </p>
        </div>
      </section>

      {/* Feature Showcase: Check barcode */}
      <section className="relative z-10 max-w-6xl mx-auto px-6 py-16 border-t border-slate-900">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">
              Check barcode with any scanner
            </h2>
            <p className="text-slate-400 leading-relaxed text-base">
              If the barcode is invalid, we guarantee a refund. Take a look at the verify manual and see how we comply with all major layout standards.
            </p>
            <div className="pt-2">
              <button
                onClick={() => router.push("/states")}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-lg transition"
              >
                Launch Compiler
              </button>
            </div>
          </div>
          <div className="bg-slate-900/60 border border-slate-800 p-6 rounded-2xl flex flex-col items-center justify-center text-center space-y-4">
            <div className="w-full h-12 bg-slate-950 rounded border border-slate-800 flex items-center justify-center font-mono text-xs text-emerald-400">
              ||||| | || ||||| || ||| |||||| |||||||| |||| PDF417 ENCODING SUCCESSFUL |||||
            </div>
            <div className="grid grid-cols-3 gap-2 w-full text-[10px] text-slate-500 font-mono">
              <div className="p-2 border border-slate-850 bg-slate-950 rounded">AAMVA D20 OK</div>
              <div className="p-2 border border-slate-850 bg-slate-950 rounded">IIN MATCH OK</div>
              <div className="p-2 border border-slate-850 bg-slate-950 rounded">SUBFILE OK</div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Mock Data Generator Section */}
      <section className="relative z-10 max-w-6xl mx-auto px-6 py-16 border-t border-slate-900">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8 space-y-6 shadow-xl">
            <h3 className="text-lg font-bold text-white border-b border-slate-800 pb-3 flex justify-between items-center">
              <span>AAMVA Data Form</span>
              <span className="text-[10px] font-mono text-slate-500 uppercase">Live Editor Preview</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="block text-slate-400 font-semibold mb-1">DL Number</label>
                <input
                  type="text"
                  value={mockForm.dlNumber}
                  onChange={(e) => setMockForm({ ...mockForm, dlNumber: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white font-mono"
                />
              </div>
              <div>
                <label className="block text-slate-400 font-semibold mb-1">First name</label>
                <input
                  type="text"
                  value={mockForm.firstName}
                  onChange={(e) => setMockForm({ ...mockForm, firstName: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white font-mono"
                />
              </div>
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Last name</label>
                <input
                  type="text"
                  value={mockForm.lastName}
                  onChange={(e) => setMockForm({ ...mockForm, lastName: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Middle name</label>
                <input
                  type="text"
                  value={mockForm.middleName}
                  onChange={(e) => setMockForm({ ...mockForm, middleName: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white font-mono"
                />
              </div>
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Address</label>
                <input
                  type="text"
                  value={mockForm.address}
                  onChange={(e) => setMockForm({ ...mockForm, address: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white font-mono"
                />
              </div>
              <div>
                <label className="block text-slate-400 font-semibold mb-1">City</label>
                <input
                  type="text"
                  value={mockForm.city}
                  onChange={(e) => setMockForm({ ...mockForm, city: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Zip code</label>
                <input
                  type="text"
                  value={mockForm.zipCode}
                  onChange={(e) => setMockForm({ ...mockForm, zipCode: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white font-mono"
                />
              </div>
              <div>
                <label className="block text-slate-400 font-semibold mb-1">DL Class</label>
                <input
                  type="text"
                  value={mockForm.dlClass}
                  onChange={(e) => setMockForm({ ...mockForm, dlClass: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white font-mono"
                />
              </div>
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Sex</label>
                <select
                  value={mockForm.sex}
                  onChange={(e) => setMockForm({ ...mockForm, sex: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white font-mono"
                >
                  <option value="M">M</option>
                  <option value="F">F</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Birth date</label>
                <input
                  type="text"
                  value={mockForm.birthDate}
                  onChange={(e) => setMockForm({ ...mockForm, birthDate: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white font-mono"
                />
              </div>
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Issue date</label>
                <input
                  type="text"
                  value={mockForm.issueDate}
                  onChange={(e) => setMockForm({ ...mockForm, issueDate: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white font-mono"
                />
              </div>
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Expiry date</label>
                <input
                  type="text"
                  value={mockForm.expiryDate}
                  onChange={(e) => setMockForm({ ...mockForm, expiryDate: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white font-mono"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-slate-400 font-semibold mb-1">DD (Document Discriminator)</label>
                <input
                  type="text"
                  value={mockForm.dd}
                  onChange={(e) => setMockForm({ ...mockForm, dd: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white font-mono"
                />
              </div>
              <div>
                <label className="block text-slate-400 font-semibold mb-1">ICN</label>
                <input
                  type="text"
                  value={mockForm.icn}
                  onChange={(e) => setMockForm({ ...mockForm, icn: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white font-mono"
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <h2 className="text-3xl font-extrabold tracking-tight">Data generators</h2>
            <p className="text-slate-400 leading-relaxed text-sm">
              Use our built-in data generators to make your work easier. Correct <strong>Document Discriminator</strong> and <strong>Inventory Control Number</strong> will be calculated instantly!
            </p>
            <div className="pt-2">
              <button
                onClick={() => router.push("/states")}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-lg transition"
              >
                Explore Supported States
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Developer API Section */}
      <section className="relative z-10 max-w-6xl mx-auto px-6 py-16 border-t border-slate-900">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5 space-y-6">
            <h2 className="text-3xl font-extrabold tracking-tight">API for developers and not only</h2>
            <p className="text-slate-400 leading-relaxed text-sm">
              Use the <Link href="/pricing" className="text-indigo-400 underline hover:text-indigo-300">API</Link> to automate your work or develop your own products. Copy and run the code on the right and the barcode will be ready!
            </p>
          </div>
          <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
            <div className="bg-slate-950 px-4 py-2 border-b border-slate-850 flex items-center justify-between text-xs text-slate-500">
              <span>api_client.py</span>
              <span className="text-[10px] text-indigo-400">Python 3</span>
            </div>
            <pre className="p-6 text-xs font-mono text-indigo-200 overflow-x-auto leading-relaxed bg-slate-950/40">
              {`import requests

# Set header for authentication
headers = { 'AUTH-TOKEN': '6c1aBffDf-ce4e-4c73-8f97-31484ce8551e' }

# Get fields template for Illinois
response = requests.get('https://pdf417.pro/api/states/IL', headers=headers)
print(response.json())

# Generate barcode
data = {
    "state": "IL",
    "fields": {
        "DAC": "Joe",
        "DCS": "Meza",
        "DAQ": "C7289427",
        "DAG": "516 Anson Ct"
    }
}
res = requests.post('https://pdf417.pro/api/compile', json=data, headers=headers)
with open('barcode.png', 'wb') as f:
    f.write(res.content)`}
            </pre>
          </div>
        </div>
      </section>

      {/* Referral Program Section */}
      <section className="relative z-10 max-w-4xl mx-auto px-6 py-16 text-center border-t border-slate-900 space-y-6">
        <h2 className="text-3xl font-extrabold tracking-tight">Referral program</h2>
        <p className="text-slate-300 text-sm max-w-2xl mx-auto leading-relaxed">
          Invite your friends via a personal link and get a percentage from each of their purchases!
          Read more about the referral program details in your profile settings dashboard.
        </p>
        <div>
          <button
            onClick={() => router.push("/auth")}
            className="px-5 py-2.5 bg-indigo-650/40 border border-indigo-500/30 text-indigo-300 hover:bg-indigo-600/30 text-xs font-semibold rounded-lg transition"
          >
            Create Invite Link
          </button>
        </div>
      </section>

      {/* Pricing packages Grid */}
      <section className="relative z-10 max-w-6xl mx-auto px-6 py-16 border-t border-slate-900 space-y-12">
        <div className="text-center space-y-3">
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">Flexible barcodes purchase system</h2>
          <p className="text-slate-400 text-sm max-w-xl mx-auto">
            Buy the quantity you need. The larger the quantity, the lower the price per barcode!
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {pricingPackages.map((pkg) => (
            <div key={pkg.name} className="bg-slate-900/50 border border-slate-800 rounded-xl p-5 hover:border-slate-700 transition flex flex-col items-center justify-between text-center space-y-4">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{pkg.name}</span>
              <div className="space-y-1">
                <span className="text-3xl font-black text-white">{pkg.price}</span>
                <span className="text-slate-400 text-xs block">for {pkg.qty}</span>
              </div>
              <span className="text-[10px] text-slate-500 font-mono">{pkg.perPc}</span>
              <button
                onClick={() => router.push("/balance")}
                className="w-full py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded transition"
              >
                Buy
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ Accordion */}
      <section id="faq" className="relative z-10 max-w-4xl mx-auto px-6 py-16 border-t border-slate-900 space-y-10">
        <h2 className="text-3xl font-extrabold tracking-tight text-center">F.A.Q.</h2>
        <div className="space-y-3">
          {faqs.map((faq, index) => (
            <div key={index} className="bg-slate-900/40 border border-slate-800 rounded-xl overflow-hidden transition">
              <button
                onClick={() => setActiveFaq(activeFaq === index ? null : index)}
                className="w-full px-6 py-4 text-left font-bold text-sm flex justify-between items-center hover:bg-slate-900 transition"
              >
                <span>{faq.q}</span>
                <span className="text-slate-500 text-xs font-mono">{activeFaq === index ? "−" : "+"}</span>
              </button>
              {activeFaq === index && (
                <div className="px-6 pb-4 pt-1 text-slate-400 text-xs leading-relaxed border-t border-slate-850/50 bg-slate-950/20">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Footer About us */}
      <footer className="relative z-10 border-t border-slate-900 bg-slate-950 py-16 px-6">
        <div className="max-w-5xl mx-auto text-center space-y-6">
          <h3 className="text-lg font-bold text-white">About us</h3>
          <p className="text-slate-500 text-xs max-w-3xl mx-auto leading-relaxed">
            The goal of PDF417.ME team is to create the best service for creating valid barcodes for US driver's licenses.
            We are open to your suggestions and advice. Join our Telegram channel to keep up to date with all the news.
            You can also contact us in any way convenient for you.
          </p>
          <div className="flex justify-center gap-3 text-xs font-semibold pt-4">
            <a
              href="https://t.me/pdf417pro_news"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 border border-blue-500/25 rounded-lg transition"
            >
              News
            </a>
            <a
              href="https://t.me/pdf417pro_support"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 rounded-lg transition"
            >
              Support
            </a>
          </div>
        </div>
      </footer>

    </main>
  );
}
