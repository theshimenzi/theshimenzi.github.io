<?php
// Řekneme prohlížeči, že posíláme čistá data, ne HTML
header('Content-Type: application/json; charset=utf-8');

$expoziceData = [];

// Absolutní cesta k CSV
$csvFile = __DIR__ . '/expozice.csv';

// Otevřeme CSV a načteme data
if (file_exists($csvFile) && ($handle = fopen($csvFile, "r")) !== FALSE) {
    fgetcsv($handle, 1000, ","); // přeskočíme první řádek (hlavičku)
    
    while (($data = fgetcsv($handle, 1000, ",")) !== FALSE) {
        if (count($data) >= 4) {
            $expoziceData[] = [
                'nazev' => trim($data[0], '"'),
                'popis' => trim($data[1], '"'),
                'kategorie' => trim($data[2], '"'),
                'obrazek' => trim($data[3], '"')
            ];
        }
    }
    fclose($handle);
}

// Převedeme pole na JSON a vypíšeme ho
echo json_encode($expoziceData);
?>
