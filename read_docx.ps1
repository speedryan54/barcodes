Add-Type -AssemblyName System.IO.Compression.FileSystem
$path = 'C:\Users\Admin\Documents\barcodes\Assignment 6.docx'
$zip = [System.IO.Compression.ZipFile]::OpenRead($path)
$entry = $zip.Entries | Where-Object { $_.FullName -eq 'word/document.xml' }
$stream = $entry.Open()
$reader = New-Object System.IO.StreamReader($stream)
$xml = $reader.ReadToEnd()
$reader.Close()
$zip.Dispose()
$text = $xml -replace '<[^>]+>', ' '
$text = [System.Net.WebUtility]::HtmlDecode($text)
($text -split '\s+' | Where-Object { $_ -ne '' }) -join ' '
